import gsap from 'gsap';
import type Lenis from 'lenis';

/*
  The projects window. Ten screens ring a vertical axis, two per project (a video face and a
  still), alternating so the front face's neighbours are always other projects. One project
  is "active": its details show under the ring, its row lights in the list, Laura's bubble
  says its line, and the aurora takes its color.

  Pinned (at least 1200 x 760, where the ring and the details both fit): the section is several screens tall and the window sticks;
  the scroll turns the ring one project per step, holding still on each project for most of
  its step. Buttons scroll the page to a project. Free (everywhere else): arrows, numbers,
  a drag or the arrow keys turn the ring; it settles on the nearest face.
  The front video face plays once the ring has settled on it.
*/

type Say = { slug: string; color: string; say: string; short: string };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function mountProjects(
  section: HTMLElement,
  opts: { reduced: boolean; lenis: Lenis | null; offset: () => number; onActive?: (k: number, color: string) => void }
) {
  const stage = section.querySelector<HTMLElement>('[data-ring]')!;
  const ring = section.querySelector<HTMLElement>('[data-ring-turn]')!;
  const faces = [...section.querySelectorAll<HTMLElement>('.ring-face')];
  const panels = [...section.querySelectorAll<HTMLElement>('[data-pd]')];
  const goButtons = [...section.querySelectorAll<HTMLButtonElement>('[data-go]')];
  const says: Say[] = JSON.parse(section.querySelector('[data-projects-say]')?.textContent || '[]');
  const N = panels.length;
  const F = faces.length;
  const STEP = 360 / F;
  const pinMq = matchMedia('(min-width: 1200px) and (min-height: 760px)');
  const canWebm = document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';

  const st = { angle: 0, R: 600, fw: 360 };
  let active = -1;
  let pinned = pinMq.matches;
  let settledAt = 0;
  let playing: HTMLVideoElement | null = null;
  let onScreen = false;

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
    stage.style.setProperty('--fw', `${fw}px`);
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
    goButtons.forEach((b) => {
      if (b.closest('.ring-face')) return;
      b.setAttribute('aria-current', String(Number(b.dataset.go) === k));
    });
    const s = says[k];
    if (s) {
      stage.dataset.say = s.say;
      stage.dataset.sayShort = s.short;
    }
    opts.onActive?.(k, s?.color ?? '#5effc8');
    settledAt = performance.now();
    stopVideo();
  };

  // ---------- video on the front face ----------

  const stopVideo = () => {
    if (playing && !playing.paused) playing.pause();
    playing = null;
  };
  const playFront = () => {
    if (opts.reduced || !onScreen) return;
    const face = faces.find((f) => f.hasAttribute('data-front'));
    const v = face?.querySelector('video') ?? null;
    if (v === playing) return;
    stopVideo();
    if (!v) return;
    if (!v.src) v.src = canWebm && v.dataset.webm ? v.dataset.webm : v.dataset.src!;
    playing = v;
    v.play().catch(() => {});
  };

  // ---------- pinned: the scroll turns the ring ----------

  const progress = () => {
    const r = section.getBoundingClientRect();
    const span = Math.max(1, r.height - innerHeight);
    return clamp(-r.top / span);
  };
  const fromScroll = () => {
    const t = progress() * (N - 1);
    const k = Math.floor(t);
    const u = t - k;
    // most of each step holds still on its project; the turn happens in the middle
    const eased = opts.reduced ? Math.round(t) : Math.min(N - 1, k + smooth(0.22, 0.78, u));
    st.angle = -eased * STEP;
    apply();
    setActive(Math.round(eased));
    return Math.abs(eased - Math.round(eased)) < 0.01;
  };
  const scrollToProject = (k: number) => {
    const r = section.getBoundingClientRect();
    const top = r.top + scrollY;
    const span = Math.max(1, r.height - innerHeight);
    const y = top + (span * clamp(k, 0, N - 1)) / (N - 1);
    if (opts.lenis) opts.lenis.scrollTo(y, { duration: 1.1 });
    else scrollTo({ top: y, behavior: opts.reduced ? 'auto' : 'smooth' });
  };

  // ---------- free: buttons, drag and keys turn the ring ----------

  const frontProject = () => {
    const f = Math.round(-st.angle / STEP);
    return ((f % F) + F) % F % N;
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
        settledAt = performance.now() - 1000;
      },
    });
    setActive(kk);
  };

  const go = (k: number) => (pinned ? scrollToProject(k) : goTo(k));
  // a drag that ends over a side face must not count as a click on it
  let dragEnd = 0;
  for (const b of goButtons)
    b.addEventListener('click', () => {
      if (performance.now() - dragEnd < 300) return;
      go(Number(b.dataset.go));
    });
  section.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) =>
    b.addEventListener('click', () => {
      const d = Number(b.dataset.step);
      if (pinned) scrollToProject(Math.max(0, Math.min(N - 1, active + d)));
      else goTo(frontProject() + d);
    })
  );
  stage.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const d = e.key === 'ArrowRight' ? 1 : -1;
    if (pinned) scrollToProject(Math.max(0, Math.min(N - 1, active + d)));
    else goTo(frontProject() + d);
  });

  let drag: { x: number; a: number; lx: number; lt: number; v: number; moved: boolean; id: number } | null = null;
  stage.addEventListener('pointerdown', (e) => {
    if (pinned || e.button !== 0) return;
    gsap.killTweensOf(st);
    drag = { x: e.clientX, a: st.angle, lx: e.clientX, lt: performance.now(), v: 0, moved: false, id: e.pointerId };
  });
  stage.addEventListener('pointermove', (e) => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-drag');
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
  });
  const release = () => {
    const d = drag;
    drag = null;
    stage.classList.remove('is-drag');
    if (!d?.moved) return;
    dragEnd = performance.now();
    // a flick carries on a little, then settles on the nearest face
    const projected = st.angle + Math.max(-STEP * 2.2, Math.min(STEP * 2.2, d.v * 0.22));
    const f = Math.round(-projected / STEP);
    goTo(((f % F) + F) % F % N);
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  // ---------- run ----------

  const io = new IntersectionObserver(([en]) => {
    onScreen = en.isIntersecting;
    if (!onScreen) stopVideo();
  });
  io.observe(stage);

  const setMode = () => {
    pinned = pinMq.matches;
    section.classList.toggle('is-pin', pinned);
    gsap.killTweensOf(st);
    layout();
    if (pinned) fromScroll();
    else {
      st.angle = -Math.max(0, active) * STEP;
      apply();
    }
  };
  pinMq.addEventListener('change', setMode);
  const ro = new ResizeObserver(() => layout());
  ro.observe(stage);

  setMode();
  setActive(0);

  /** call every frame: in pinned mode the scroll turns the ring; in both, a settled front face plays */
  const update = () => {
    let settled = true;
    if (pinned) settled = fromScroll();
    if (settled && performance.now() - settledAt > 260) playFront();
  };

  return {
    update,
    destroy() {
      io.disconnect();
      ro.disconnect();
      pinMq.removeEventListener('change', setMode);
      stopVideo();
    },
  };
}
