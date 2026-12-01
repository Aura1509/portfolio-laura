import gsap from 'gsap';

/*
  The projects window. Ten screens ring a vertical axis, two per project (a video face and a
  still), alternating so the front face's neighbours are always other projects. One project
  is "active": its details show under the ring, its row lights in the list, Laura says its
  line (the spot's data-say), and the aurora takes its color.

  The ring turns with the arrows, the numbers, the list, a drag (a face width turns one face,
  a flick carries on) or the arrow keys, and settles on the nearest face of that project.
  The front video plays muted once the ring rests on it; its bar pauses it, goes back five
  seconds or seeks. Once the visitor pauses a video it stays paused until they press play.
*/

type Say = { slug: string; color: string; say: string; short: string };

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function mountProjects(section: HTMLElement, opts: { reduced: boolean; onActive?: (k: number, color: string) => void }) {
  const stage = section.querySelector<HTMLElement>('[data-ring]')!;
  const ring = section.querySelector<HTMLElement>('[data-ring-turn]')!;
  const spot = section.querySelector<HTMLElement>('[data-proj-spot]');
  const faces = [...section.querySelectorAll<HTMLElement>('.ring-face')];
  const panels = [...section.querySelectorAll<HTMLElement>('[data-pd]')];
  const goButtons = [...section.querySelectorAll<HTMLButtonElement>('[data-go]')];
  const says: Say[] = JSON.parse(section.querySelector('[data-projects-say]')?.textContent || '[]');
  const N = panels.length;
  const F = faces.length;
  const STEP = 360 / F;
  const canWebm = document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';
  const canHover = matchMedia('(hover: hover)').matches;

  const st = { angle: 0, R: 600, fw: 360 };
  let active = -1;
  let settledAt = 0;
  let turning = false;
  let playing: HTMLVideoElement | null = null;
  let lastPlayed: HTMLVideoElement | null = null;
  let onScreen = false;
  const userPaused = new WeakSet<HTMLVideoElement>();
  // the ring's screens and the project shots wait until the visitor heads for the projects
  let near = false;
  const reveal = (root: ParentNode) =>
    root.querySelectorAll<HTMLElement>('[data-lazy]').forEach((el) => {
      if (el instanceof HTMLVideoElement) el.poster = el.dataset.lazy!;
      else if (el instanceof HTMLImageElement) el.src = el.dataset.lazy!;
      el.removeAttribute('data-lazy');
    });

  // ---------- geometry ----------

  const layout = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    // the face fills about two thirds of the stage height, at the screens' own shape plus its title bar
    let fh = Math.round(h * 0.7);
    let fw = Math.round((fh - 24) * 1.6);
    // phones give the front face more of the width; the neighbours still peek in at the sides
    const maxW = Math.min(w * (w < 600 ? 0.7 : 0.56), 560);
    if (fw > maxW) {
      fw = Math.round(maxW);
      fh = Math.round(fw / 1.6 + 24);
    }
    st.fw = fw;
    st.R = (F * (fw + 34)) / (2 * Math.PI);
    ring.style.setProperty('--fw', `${fw}px`);
    ring.style.setProperty('--fh', `${fh}px`);
    faces.forEach((f, i) => (f.style.transform = `rotateY(${i * STEP}deg) translateZ(${st.R.toFixed(1)}px)`));
    apply();
  };

  const apply = () => {
    const { angle, R } = st;
    // a slight look from above; the lift keeps the front face centred in the stage
    const lift = R * Math.sin((4 * Math.PI) / 180);
    ring.style.transform = `translateY(${(-lift).toFixed(1)}px) translateZ(${(-R).toFixed(1)}px) rotateX(-4deg) rotateY(${angle.toFixed(3)}deg)`;
    let front = 0;
    let best = 999;
    faces.forEach((f, i) => {
      const rel = ((((i * STEP + angle) % 360) + 540) % 360) - 180;
      const a = Math.abs(rel);
      if (a < best) {
        best = a;
        front = i;
      }
      f.style.visibility = a > 118 ? 'hidden' : '';
      f.style.setProperty('--shade', Math.min(0.7, (a / 90) * 0.7).toFixed(3));
    });
    faces.forEach((f, i) => {
      const on = i === front;
      f.toggleAttribute('data-front', on);
      if (on) f.removeAttribute('aria-hidden');
      else f.setAttribute('aria-hidden', 'true');
      f.querySelector('[data-vbar]')?.toggleAttribute('inert', !on);
    });
    return front;
  };

  // ---------- the active project ----------

  const setActive = (k: number) => {
    if (k === active) return;
    active = k;
    panels.forEach((p, i) => {
      const on = i === k;
      p.classList.toggle('is-on', on);
      p.toggleAttribute('inert', !on);
      if (on) p.removeAttribute('aria-hidden');
      else p.setAttribute('aria-hidden', 'true');
    });
    if (near) reveal(panels[k]);
    goButtons.forEach((b) => {
      if (b.closest('.ring-face')) return;
      b.setAttribute('aria-current', String(Number(b.dataset.go) === k));
    });
    // Laura talks about the project in front: the rider retypes her bubble when the line changes
    const s = says[k];
    if (s && spot) {
      spot.dataset.say = s.say;
      spot.dataset.sayShort = s.short;
    }
    opts.onActive?.(k, s?.color ?? '#5effc8');
    stopVideo();
    for (const f of faces) f.classList.remove('is-awake', 'is-held');
  };

  // ---------- video on the front face, with its bar ----------

  const load = (v: HTMLVideoElement) => {
    if (!v.src) v.src = canWebm && v.dataset.webm ? v.dataset.webm : v.dataset.src!;
  };
  const stopVideo = () => {
    if (playing && !playing.paused) playing.pause();
    playing = null;
  };
  const playFront = () => {
    if (opts.reduced || !onScreen || turning) return;
    const face = faces.find((f) => f.hasAttribute('data-front'));
    const v = face?.querySelector('video') ?? null;
    if (v === playing) return;
    stopVideo();
    if (!v || userPaused.has(v)) return;
    load(v);
    // a project coming to the front starts its video from the beginning, its opening screen first
    if (v !== lastPlayed && v.readyState >= 1) v.currentTime = 0;
    lastPlayed = v;
    playing = v;
    v.play().catch(() => {});
  };
  for (const face of faces) {
    const v = face.querySelector('video');
    const bar = face.querySelector<HTMLElement>('[data-vbar]');
    if (!v || !bar) continue;
    const btn = bar.querySelector<HTMLButtonElement>('[data-vplay]')!;
    const back = bar.querySelector<HTMLButtonElement>('[data-vback]')!;
    const seek = bar.querySelector<HTMLInputElement>('[data-vseek]')!;
    const time = bar.querySelector<HTMLElement>('[data-vtime]')!;
    let scrubbing = false;
    const setIcon = () => {
      const on = !v.paused;
      btn.querySelector('[data-icon-play]')?.toggleAttribute('hidden', on);
      btn.querySelector('[data-icon-pause]')?.toggleAttribute('hidden', !on);
      btn.setAttribute('aria-label', (on ? btn.dataset.labelPause : btn.dataset.labelPlay) ?? '');
      // a paused video keeps its bar in view, with the play button ready
      face.classList.toggle('is-paused', v.paused && !!v.src);
    };
    // the bar wakes while the mouse moves over the video (or a finger taps it) and sleeps two
    // seconds after the last move, or soon after the mouse leaves; on the bar itself it holds
    let sleep = 0;
    const wake = (ms = 2000) => {
      face.classList.add('is-awake');
      clearTimeout(sleep);
      sleep = window.setTimeout(() => face.classList.remove('is-awake'), ms);
    };
    face.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') wake();
    });
    face.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') wake(500);
    });
    bar.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') face.classList.add('is-held');
    });
    bar.addEventListener('pointerleave', () => {
      face.classList.remove('is-held');
      wake(1200);
    });
    v.addEventListener('play', setIcon);
    v.addEventListener('pause', setIcon);
    setIcon();
    v.addEventListener('timeupdate', () => {
      if (!v.duration) return;
      if (!scrubbing) seek.value = String(Math.round((v.currentTime / v.duration) * 1000));
      seek.style.setProperty('--p', `${(v.currentTime / v.duration) * 100}%`);
      time.textContent = fmtTime(v.currentTime);
    });
    // a mouse click lets go of the focus, so the bar can hide again (keyboard focus stays)
    const letGo = (e: MouseEvent) => {
      if (e.detail > 0) (e.currentTarget as HTMLElement).blur();
    };
    btn.addEventListener('click', letGo);
    back.addEventListener('click', letGo);
    seek.addEventListener('pointerup', () => requestAnimationFrame(() => seek.blur()));
    btn.addEventListener('click', () => {
      load(v);
      if (v.paused) {
        userPaused.delete(v);
        playing = v;
        v.play().catch(() => {});
      } else {
        userPaused.add(v);
        v.pause();
      }
    });
    back.addEventListener('click', () => {
      load(v);
      const go = () => (v.currentTime = Math.max(0, v.currentTime - 5));
      if (v.readyState >= 1) go();
      else v.addEventListener('loadedmetadata', go, { once: true });
    });
    seek.addEventListener('input', () => {
      scrubbing = true;
      load(v);
      const go = () => {
        v.currentTime = (Number(seek.value) / 1000) * (v.duration || 0);
        seek.style.setProperty('--p', `${Number(seek.value) / 10}%`);
        time.textContent = fmtTime(v.currentTime);
      };
      if (v.readyState >= 1) go();
      else v.addEventListener('loadedmetadata', go, { once: true });
    });
    seek.addEventListener('change', () => (scrubbing = false));
    // a click on the picture pauses or plays it; on a touch screen the first tap only shows the bar
    v.addEventListener('click', () => {
      if (performance.now() - dragEnd < 300) return;
      if (!canHover && !face.classList.contains('is-awake')) {
        wake();
        return;
      }
      wake();
      btn.click();
    });
  }

  // ---------- turning: buttons, drag and keys ----------

  const frontProject = () => {
    const f = Math.round(-st.angle / STEP);
    return (((f % F) + F) % F) % N;
  };
  const goTo = (k: number, dur = 0.85) => {
    const kk = ((k % N) + N) % N;
    // the nearest face of that project around the ring (each project has two)
    let target = st.angle;
    let best = Infinity;
    for (const face of [kk, kk + N]) {
      const base = -face * STEP;
      const cand = base + Math.round((st.angle - base) / 360) * 360;
      if (Math.abs(cand - st.angle) < best) {
        best = Math.abs(cand - st.angle);
        target = cand;
      }
    }
    turning = true;
    gsap.to(st, {
      angle: target,
      duration: opts.reduced ? 0 : dur,
      ease: 'expo.out',
      overwrite: true,
      onUpdate: () => {
        apply();
      },
      onComplete: () => {
        apply();
        turning = false;
        settledAt = performance.now();
      },
    });
    setActive(kk);
  };

  // a drag that ends over a side face must not count as a click on it
  let dragEnd = 0;
  for (const b of goButtons)
    b.addEventListener('click', () => {
      if (performance.now() - dragEnd < 300) return;
      goTo(Number(b.dataset.go));
    });
  section.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) => b.addEventListener('click', () => goTo(frontProject() + Number(b.dataset.step))));
  stage.addEventListener('keydown', (e) => {
    if ((e.target as Element).closest('[data-vbar]')) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    goTo(frontProject() + (e.key === 'ArrowRight' ? 1 : -1));
  });

  let drag: { x: number; a: number; lx: number; lt: number; v: number; moved: boolean; id: number } | null = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || (e.target as Element).closest('[data-vbar]')) return;
    gsap.killTweensOf(st);
    drag = { x: e.clientX, a: st.angle, lx: e.clientX, lt: performance.now(), v: 0, moved: false, id: e.pointerId };
  });
  stage.addEventListener('pointermove', (e) => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      turning = true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-drag');
      stopVideo();
    }
    if (!d.moved) return;
    // a drag the width of a face turns the ring by one face
    const perPx = STEP / st.fw;
    st.angle = d.a + dx * perPx;
    const now = performance.now();
    d.v = d.v * 0.6 + (((e.clientX - d.lx) * perPx) / Math.max(1, now - d.lt)) * 1000 * 0.4;
    d.lx = e.clientX;
    d.lt = now;
    apply();
    setActive(frontProject());
  });
  const release = () => {
    const d = drag;
    drag = null;
    stage.classList.remove('is-drag');
    if (!d?.moved) {
      if (d) turning = false;
      return;
    }
    dragEnd = performance.now();
    // a flick carries on a little, then settles on the nearest face
    const projected = st.angle + Math.max(-STEP * 2.2, Math.min(STEP * 2.2, d.v * 0.22));
    const f = Math.round(-projected / STEP);
    goTo((((f % F) + F) % F) % N);
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('dragstart', (e) => e.preventDefault());

  // ---------- run ----------

  const io = new IntersectionObserver(
    ([en]) => {
      onScreen = en.isIntersecting;
      if (!onScreen) stopVideo();
    },
    { threshold: 0.35 }
  );
  io.observe(stage);
  const ro = new ResizeObserver(() => layout());
  ro.observe(stage);
  const approach = () => {
    if (near) return;
    near = true;
    reveal(stage);
    if (active >= 0) reveal(panels[active]);
    removeEventListener('scroll', approach);
    nearIo.disconnect();
  };
  const nearIo = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) approach();
  });
  nearIo.observe(section);
  addEventListener('scroll', approach, { passive: true });

  layout();
  setActive(0);

  /** call every frame: a front video plays once the ring has rested on it */
  const update = () => {
    if (!turning && performance.now() - settledAt > 260) playFront();
  };

  return {
    update,
    destroy() {
      io.disconnect();
      ro.disconnect();
      nearIo.disconnect();
      removeEventListener('scroll', approach);
      stopVideo();
    },
  };
}
