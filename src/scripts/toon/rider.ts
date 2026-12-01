import { createMini, loadMini, miniSize, MINI_TOP, type MiniInput } from './mini';
import { MINI as MR } from './miniRig';
import { handoff } from './handoff';

/*
  Chibi Laura riding the trail (mountLauraRider). The home feeds the trail tip every scroll
  frame; she runs her own animation loop on top of the latest feed. She never covers text,
  tags, buttons or media, and neither does her bubble.

  From 1024 px she lives in a lane (--gutter + --lane on :root, the free column beside the
  windows), the left one or, where the thread crosses over, its mirror on the right: after the
  hero melts she walks down to the tip and follows it on screen (a spring with a speed limit,
  so a fast scroll never leaves her behind), stepping while the page moves, looking at the
  pointer when it stops. When a [data-spot] spans the middle of the screen she points at it
  with the arm toward the page and says its data-say in a bubble above her head, wrapped to
  the lane's width. Hovering her makes her smile (both eyes) and hop; a click also gets a
  short line from her. She never raises the hanging arm to wave: on the chibi it folds oddly.

  Below 1024 px there is no lane: for the spot on screen she looks for a free place beside it
  (measured from the real text lines, buttons and media on screen), walks in from the right
  edge and says a short version of data-say if there is room for the bubble too; with no free
  place she waits off screen.
*/

export type TipState = { x: number; y: number; dirX: number; dirY: number; visible: boolean; velocity: number; screenY: number };
export type LauraRider = { feed: (s: TipState) => void; destroy: () => void };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
};
const smooth = (t: number) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
type Box = { l: number; t: number; r: number; b: number };
const hit = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

const CSS = `
.lr-layer { position: absolute; inset: 0; overflow: clip; pointer-events: none; z-index: 30; }
.lr { position: absolute; left: 0; top: 0; transform-origin: 0 0; will-change: transform, opacity; opacity: 0; }
.lr canvas { display: block; }
.lr-say { position: absolute; left: 0; top: 0; max-width: 260px; padding: 10px 13px; box-sizing: border-box;
  background: var(--bubble-bg, #17181c); color: var(--bubble-ink, #eeece7); border: 1px solid var(--bubble-line, #2e3038);
  border-radius: 10px; font-size: 14px; line-height: 1.45; text-wrap: pretty; overflow-wrap: break-word;
  opacity: 0; scale: .96; transform-origin: var(--tx, 50%) 100%;
  transition: opacity 180ms cubic-bezier(.23,1,.32,1), scale 180ms cubic-bezier(.23,1,.32,1); }
.lr-say.is-on { opacity: 1; scale: 1; }
.lr-say::after { content: ''; position: absolute; left: var(--tx, 50%); bottom: -6px; width: 10px; height: 10px; margin-left: -5px;
  background: inherit; border-right: 1px solid var(--bubble-line, #2e3038); border-bottom: 1px solid var(--bubble-line, #2e3038); transform: rotate(45deg); }
.lr-say.is-side::after { left: auto; right: -6px; bottom: auto; top: var(--ty, 50%); margin: -5px 0 0; transform: rotate(-45deg); }
.lr-say.is-small { font-size: 13px; padding: 7px 10px; }
.lr-probe { position: absolute; left: var(--gutter, 0px); width: var(--lane, 0px); top: 0; height: 0; visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .lr-say { transition: none; } }
`;

/** a short line for phones: data-say-short, else the first clause of data-say */
function shortSay(el: HTMLElement) {
  const s = el.dataset.sayShort;
  if (s) return s;
  const t = (el.dataset.say || '').trim();
  if (t.length <= 36) return t;
  const cut = t.slice(0, 40);
  const at = Math.max(cut.lastIndexOf(': '), cut.lastIndexOf(', '), cut.lastIndexOf('. '));
  if (at > 12) return t.slice(0, at) + (t[at] === '.' ? '.' : '');
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

export function mountLauraRider(opts: { main: HTMLElement; lang: 'es' | 'en'; reduced: boolean }): LauraRider {
  const { main, reduced } = opts;
  if (!document.getElementById('lr-css')) {
    const st = document.createElement('style');
    st.id = 'lr-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const layer = document.createElement('div');
  layer.className = 'lr-layer';
  layer.setAttribute('aria-hidden', 'true');
  const box = document.createElement('div');
  box.className = 'lr';
  const canvas = document.createElement('canvas');
  box.appendChild(canvas);
  const say = document.createElement('div');
  say.className = 'lr-say';
  const probe = document.createElement('div');
  probe.className = 'lr-probe';
  // a hidden twin of the bubble, to measure a text before it is shown
  const meter = document.createElement('div');
  meter.className = 'lr-say is-small';
  meter.style.visibility = 'hidden';
  layer.append(box, say, meter);
  main.append(layer, probe);

  const tip: TipState & { stamp: number } = { x: 0, y: 0, dirX: 0, dirY: 1, visible: false, velocity: 0, screenY: 0, stamp: 0 };
  const wide = matchMedia('(min-width: 1024px)');
  const pointer = { x: -1, y: -1, t: -1e9 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.t = performance.now();
  };
  addEventListener('pointermove', onPointer, { passive: true });

  let raf = 0;
  let dead = false;
  let spots: HTMLElement[] = [];
  const findSpots = () => (spots = Array.from(main.querySelectorAll<HTMLElement>('[data-spot]')));
  findSpots();
  const mo = new MutationObserver((recs) => {
    if (recs.some((r) => r.target !== layer && !layer.contains(r.target))) findSpots();
  });
  mo.observe(main, { childList: true, subtree: true });

  /** what she must never cover, in viewport px: text lines, controls, media */
  const BOXES = 'a,button,[role=button],input,select,textarea,img,video,picture,iframe,svg,canvas,[data-avoid]';
  // the trail's own waypoint pins are not content: she may stand by them, never hides for them
  const PIN = '.stop__pin, [data-trail-pin]';
  /** the pins seen by the last obstacles() call: she keeps them visible when she can */
  let pins: Box[] = [];
  const obstacles = (vw: number, vh: number): Box[] => {
    const out: Box[] = [];
    pins = [];
    for (const el of main.querySelectorAll<HTMLElement>(PIN)) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh) pins.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    }
    const seen = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
    for (const el of main.querySelectorAll<HTMLElement>(BOXES)) {
      if (layer.contains(el) || el.closest(PIN)) continue;
      const r = el.getBoundingClientRect();
      if (!seen(r)) continue;
      if (r.width > vw * 0.95 && r.height > vh * 0.95) continue; // the world behind the page
      out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    }
    const range = document.createRange();
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue && n.nodeValue.trim() && !layer.contains(n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    let lastParent: Element | null = null;
    let parentSeen = false;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const p = n.parentElement;
      if (p !== lastParent) {
        lastParent = p;
        parentSeen = !!p && !p.closest(PIN) && seen(p.getBoundingClientRect());
      }
      if (!parentSeen) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (seen(r)) out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    }
    return out;
  };
  const free = (b: Box, obs: Box[], pad = 6) => {
    const g = { l: b.l - pad, t: b.t - pad, r: b.r + pad, b: b.b + pad };
    for (const o of obs) if (hit(g, o)) return false;
    return true;
  };

  loadMini()
    .then((imgs) => {
      if (dead) return;
      const mini = createMini(imgs);
      const inp: MiniInput = mini.input;
      const ctx = canvas.getContext('2d')!;
      let size = miniSize(96);
      let mode: 'wide' | 'phone' = 'wide';
      let lane = { l: 0, w: 0 };
      const dpr = () => Math.min(2, devicePixelRatio || 1);
      const setSize = () => {
        mode = wide.matches ? 'wide' : 'phone';
        lane = { l: probe.offsetLeft, w: probe.offsetWidth };
        const figW = mode === 'wide' ? (lane.w >= 100 ? clamp(lane.w * 0.42, 52, 96) : 96) : 44;
        size = miniSize(figW);
        canvas.width = Math.round(size.w * dpr());
        canvas.height = Math.round(size.h * dpr());
        canvas.style.width = size.w + 'px';
        canvas.style.height = size.h + 'px';
        say.style.width = mode === 'wide' && lane.w >= 100 ? `${Math.round(lane.w - 4)}px` : '';
        say.style.maxWidth = mode === 'wide' && lane.w >= 100 ? 'none' : '';
        say.classList.toggle('is-small', mode === 'phone' || lane.w < 160);
      };
      setSize();
      wide.addEventListener('change', setSize);
      const ro = new ResizeObserver(setSize);
      ro.observe(main);

      // the body's own box inside the canvas (no room for arms), in canvas px
      const body = () => ({
        l: MR.figure.x0 * size.k,
        r: MR.figure.x1 * size.k,
        t: (MR.figure.top + MINI_TOP) * size.k,
        b: size.feet.y,
      });

      let clock = 0;
      let last = performance.now();
      let tipX = 0;
      let tipY = 0;
      let vx = 0;
      let vy = 0;
      let ready = false;
      let focus: HTMLElement | null = null;
      let focusSince = 0;
      let sayFor: string | null = null;
      let typed = 0;
      let wasSmall = false;
      let waveUntil = 0;
      let hoverAt = -10;
      let heroCheck = -10;
      let heroOnPage = !!document.querySelector('[data-laura-hero]');
      let swingCheck = -10;
      let swingCx = 0;
      const cxS: { x: number | null; v: number } = { x: null, v: 0 };
      let blocked = false;
      let liftTo = 0;
      const liftS = { x: 0, v: 0 };
      let curClear = true;
      let vis = 1;
      // which lane the thread runs down right now (hysteresis keeps her from flickering mid-crossing)
      let right = false;
      // a click on her: a short line of her own for a few seconds
      let chatUntil = -1;
      let chatText = '';
      let chatIdx = 0;
      let lastSpotText = '';
      let meRect: { l: number; t: number; r: number; b: number } | null = null;
      let meOp = 0;
      const CHAT =
        opts.lang === 'en'
          ? ['Hi! Glad you stopped by.', 'I like building tools people use every day.', 'Want to see the code? It is on my GitHub.', 'Shall we talk? My email is under Contact.']
          : ['¡Hola! Qué bueno que pasaste por aquí.', 'Me gusta construir herramientas que la gente usa todos los días.', '¿Quieres ver el código? Está en mi GitHub.', '¿Hablamos? Mi correo está en Contacto.'];
      const isOver = (x: number, y: number) => !!meRect && meOp > 0.5 && x > meRect.l && x < meRect.r && y > meRect.t && y < meRect.b;
      const onTap = (e: MouseEvent) => {
        if ((e.target as Element).closest?.('a,button,input,select,textarea,video,label')) return;
        if (!isOver(e.clientX, e.clientY)) return;
        chatText = CHAT[chatIdx++ % CHAT.length];
        chatUntil = clock + 3.4;
        typed = 0;
        mini.happy();
      };
      addEventListener('click', onTap);
      cleanup.push(() => removeEventListener('click', onTap));

      const setText = (text: string | null) => {
        if (text !== sayFor) {
          sayFor = text;
          typed = 0;
          say.replaceChildren();
          delete say.dataset.n;
          if (!text) say.classList.remove('is-on');
        }
        if (!text) return;
        // the words come out quickly; the rest is laid out but clear, so the size holds
        const n = reduced ? text.length : Math.min(text.length, Math.floor(typed));
        if (say.dataset.n !== String(n)) {
          say.dataset.n = String(n);
          const a = document.createElement('span');
          a.textContent = text.slice(0, n);
          const b = document.createElement('span');
          b.style.opacity = '0';
          b.textContent = text.slice(n);
          say.replaceChildren(a, b);
        }
        say.classList.add('is-on');
      };

      // ---------------------------------------------------------------- phones
      type Spot = { el: HTMLElement; x: number; y: number; bubble: null | { l: number; t: number; w: number; side: boolean }; text: string };
      let place: Spot | null = null; // where she stands, main px (canvas top left), and her bubble
      let pos = { x: 0, y: 0 };
      let pv = { x: 0, y: 0 };
      let shown = false;
      let lastSearch = -1;
      let arrivedFor: Spot | null = null;
      let arrivedAt = 0;
      const measure = (text: string, w: number) => {
        meter.style.width = w + 'px';
        meter.textContent = text;
        return meter.offsetHeight;
      };
      const search = (vw: number, vh: number, mr: DOMRect): Spot | null => {
        // the spot on screen nearest the middle
        let best: HTMLElement | null = null;
        let bestD = 1e9;
        // spots, and the stop pins too: at a stop header she stands level with it where there is room
        for (const el of [...spots, ...main.querySelectorAll<HTMLElement>(PIN)]) {
          const r = el.getBoundingClientRect();
          if (!r.height || r.bottom < vh * 0.25 || r.top > vh * 0.8) continue;
          const d = Math.abs(clamp(vh * 0.5, r.top, r.bottom) - vh * 0.5) + Math.abs(r.top - vh * 0.45) * 0.2;
          if (d < bestD) {
            best = el;
            bestD = d;
          }
        }
        if (!best) return null;
        const r = best.getBoundingClientRect();
        const obs = obstacles(vw, vh);
        const bd = body();
        const bh = bd.b - bd.t;
        const top = 64 + 8;
        const yPref = r.top - bd.b + 4; // standing on its top edge
        const ys: number[] = [];
        const isPin = best.matches(PIN);
        const y0 = Math.max(top - bd.t, r.top - bd.b - (isPin ? 140 : 40));
        const y1 = Math.min(vh - 8 - bd.b, r.bottom - bd.b + (isPin ? 60 : 0));
        for (let y = y0; y <= y1; y += 6) ys.push(y);
        ys.sort((a, b) => Math.abs(a - yPref) - Math.abs(b - yPref));
        const text = shortSay(best);
        const x = vw - 4 - bd.r; // at the right edge, where she walks in from
        const bubbleAt = (me: Box): Spot['bubble'] => {
          for (const w of [170, 140, 112]) {
            const h = measure(text, w);
            // above her head, right aligned with her
            const al = clamp(me.r + 2 - w, 6, vw - w - 6);
            const ab = { l: al, t: me.t - h - 10, r: al + w, b: me.t - 2 };
            if (ab.t >= top && free(ab, obs, 4)) return { l: al, t: ab.t, w, side: false };
            // or beside her, toward the page, at head height
            const sl = me.l - w - 10;
            const st = clamp(me.t + bh * 0.12 - h * 0.25, top, vh - h - 6);
            const sb = { l: sl, t: st, r: sl + w + 6, b: st + h };
            if (sl >= 6 && free(sb, obs, 4)) return { l: sl, t: st, w, side: true };
          }
          return null;
        };
        for (const needBubble of text ? [true, false] : [false]) {
          for (const y of ys) {
            const me = { l: x + bd.l, t: y + bd.t, r: x + bd.r, b: y + bd.b };
            if (me.t < top || !free(me, obs)) continue;
            const bubble = needBubble ? bubbleAt(me) : null;
            if (needBubble && !bubble) continue;
            return {
              el: best,
              x: x - mr.left,
              y: y - mr.top,
              bubble: bubble && { ...bubble, l: bubble.l - mr.left, t: bubble.t - mr.top },
              text: bubble ? text : '',
            };
          }
        }
        return null;
      };

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        clock += dt;
        if (document.hidden) return;
        const mr = main.getBoundingClientRect();
        const vh = innerHeight;
        const vw = main.clientWidth;
        typed += dt * 70;

        if (mode === 'wide') {
          if (!tip.stamp) return;
          const fresh = now - tip.stamp < 140;
          const velocity = fresh ? tip.velocity : 0;
          if (!ready) {
            tipX = tip.x;
            tipY = tip.screenY;
            ready = true;
          }
          const K = 70;
          const D = 2 * Math.sqrt(K);
          vx = clamp(vx + (-K * (tipX - tip.x) - D * vx) * dt, -1400, 1400);
          vy = clamp(vy + (-K * (tipY - tip.screenY) - D * vy) * dt, -1600, 1600);
          tipX += vx * dt;
          tipY += vy * dt;
          if (Math.abs(tipY - tip.screenY) > vh * 0.9 || reduced) {
            tipX = tip.x;
            tipY = tip.screenY;
            vy = 0;
          }

          // the spot spanning the middle of the screen, held while it stays near it
          let best: HTMLElement | null = null;
          let bestD = 1e9;
          for (const el of spots) {
            const r = el.getBoundingClientRect();
            if (!r.height) continue;
            const band = el === focus ? 0.3 : 0.38;
            if (r.top > vh * (1 - band) || r.bottom < vh * band) continue;
            const d = Math.abs(r.top + r.height * 0.5 - vh * 0.5);
            if (d < bestD) {
              best = el;
              bestD = d;
            }
          }
          if (best !== focus) {
            focus = best;
            focusSince = clock;
          }
          // only one Laura: while a hero toon is on the page she waits for its hand-off, even before
          // the page has called leave() for the first time
          if (clock - heroCheck > 1) {
            heroCheck = clock;
            heroOnPage = !!document.querySelector('[data-laura-hero]');
          }
          const p = handoff.head ? handoff.p : heroOnPage ? 0 : 1;
          const p2 = ease((p - 0.72) / 0.28);
          const bd = body();
          const fig = bd.r - bd.l;
          const inLane = lane.w >= 100;
          // the thread runs down the left lane or the right one; she rides the lane it is in, just
          // outside the line, with room toward the page for the pointing arm
          if (inLane) {
            if (tipX > vw * 0.62) right = true;
            else if (tipX < vw * 0.38) right = false;
          } else right = false;
          const laneL = right ? vw - lane.l - lane.w : lane.l;
          const reach = (MR.shoulderR.x - MR.headCenter.x + 214) * size.k;
          let cx = right ? tipX + fig * 0.5 + 6 : tipX - fig * 0.5 - 6;
          let laneCx = cx;
          const lo = right ? laneL + reach + 4 : laneL + fig * 0.5 + 2;
          const hi = Math.max(lo, right ? laneL + lane.w - fig * 0.5 - 2 : laneL + lane.w - reach - 4);
          if (inLane) {
            laneCx = clamp(cx, lo, hi);
            // on wide screens she lives behind the windows with the thread, so she never covers
            // anything: in a lane she keeps room for her pointing arm; where the thread crosses
            // over to the other lane she follows it, walking behind the windows on the way
            // outward of the lane counts as in it: only a crossing toward the page takes her out
            const tipInLane = right ? tipX >= laneL - 4 : tipX <= laneL + lane.w + 4;
            swingCx = tipInLane ? laneCx : cx;
            liftTo = 0;
            blocked = false;
            curClear = true;
            if (cxS.x === null) cxS.x = swingCx;
            const Kc = 90;
            cxS.v = clamp(cxS.v + (-Kc * ((cxS.x as number) - swingCx) - 2 * Math.sqrt(Kc) * cxS.v) * dt, -1400, 1400);
            cxS.x = (cxS.x as number) + cxS.v * dt;
            if (reduced) cxS.x = swingCx;
            cx = cxS.x as number;
          } else cx = clamp(tipX + fig * 0.5 + 10, size.w * 0.5, vw - size.w * 0.5);
          const inLaneNow = !inLane || (right ? cx >= laneCx - 4 : cx <= laneCx + 4);
          let x = cx - size.feet.x;
          // stepping up onto a waypoint pin, on a spring
          if (inLane) {
            const Kl = 120;
            liftS.v += (-Kl * (liftS.x - liftTo) - 2 * Math.sqrt(Kl) * liftS.v) * dt;
            liftS.x += liftS.v * dt;
            if (reduced) liftS.x = liftTo;
          } else liftS.x = 0;
          let y = tipY - mr.top + 22 - size.feet.y + liftS.x;
          let s = 1;
          if (p < 1 && handoff.head && inLane) {
            // in the lane she never crosses the page: she rises into it where she will ride
            const u = smooth((p - 0.6) / 0.32);
            y += (1 - u) * 26;
            s = 0.86 + 0.14 * u;
            x += (size.feet.x * (1 - s));
            y += size.feet.y * (1 - s);
          } else if (p < 1 && handoff.head) {
            // she appears where the big head shrinks, the same size, then walks down to the line
            const hd = handoff.head;
            const sMatch = hd.size / size.headW;
            x = mix(hd.x - mr.left - size.head.x * sMatch, x, p2);
            y = mix(hd.y - mr.top - size.head.y * sMatch, y, p2);
            s = mix(sMatch, 1, p2);
          }
          // never over the page's text: hidden while her place is taken or her way crosses something
          vis += ((inLane && (blocked || !curClear) ? 0 : 1) - vis) * Math.min(1, dt * (reduced ? 60 : 16));
          const op = smooth((p - 0.6) / 0.24) * (tip.visible || p2 < 0.97 ? 1 : 0) * vis;
          box.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
          box.style.opacity = op.toFixed(3);
          if (p > 0.95 && !wasSmall) {
            wasSmall = true;
            mini.happy();
          }
          if (p < 0.3) wasSmall = false;

          const br = box.getBoundingClientRect();
          // her own body on screen: hovering it makes her smile and wave, a click gets a line
          meRect = { l: x + bd.l * s + mr.left, t: y + bd.t * s + mr.top, r: x + bd.r * s + mr.left, b: y + bd.b * s + mr.top };
          meOp = op;
          const over = now - pointer.t < 1000 && isOver(pointer.x, pointer.y);
          document.documentElement.classList.toggle('lr-hover', over);
          if (over && clock - hoverAt > 1.8 && op > 0.9) {
            hoverAt = clock;
            mini.happy();
          }
          const moving = Math.abs(velocity) > 60 && p2 > 0.4;
          const glide = Math.hypot(vx, inLane ? cxS.v : 0, vy) * (p2 > 0.4 ? 1 : 0);
          inp.walk = reduced ? 0 : moving || glide > 120 ? clamp(Math.max(Math.abs(velocity), glide) / 1400, 0.4, 1) : 0;
          inp.lean = reduced ? 0 : moving ? clamp(velocity / 2600, -1, 1) * 0.4 : 0;
          inp.wave = clock < waveUntil ? 1 : 0;

          const fr = focus?.getBoundingClientRect();
          // a new line on the spot (the visitor turned to another project) ends her own line at once
          const spotText = focus?.dataset.say || '';
          if (spotText !== lastSpotText) {
            if (lastSpotText && spotText) chatUntil = -1;
            lastSpotText = spotText;
          }
          const chatting = clock < chatUntil && op > 0.5;
          if (chatting || (focus && fr && inLaneNow && op > 0.5 && p2 > 0.98 && Math.abs(velocity) < 1100 && clock - focusSince > 0.15)) {
            if (chatting || !focus || !fr) {
              // talking to the visitor: no pointing, looking out of the page
              inp.point = 0;
              inp.lookX = 0;
              inp.lookY = -0.1;
            } else {
              const sh = fr.left + fr.width * 0.5 > br.left + br.width * 0.5 ? size.shoulderR : size.shoulderL;
              const shx = x + sh.x + mr.left;
              const shy = y + sh.y + mr.top;
              const tx = clamp(shx, fr.left + 14, fr.right - 14);
              const ty = clamp(shy, fr.top + 14, fr.bottom - 14);
              inp.angle = Math.atan2(ty - shy, tx - shx);
              inp.point = 1;
              inp.lookX = clamp(Math.cos(inp.angle) * 0.85, -1, 1);
              inp.lookY = clamp(Math.sin(inp.angle) * 0.6, -1, 1);
            }
            // the bubble above her head, inside her lane, under the header
            const text = chatting ? chatText : focus?.dataset.say || '';
            setText(text || null);
            const w = say.offsetWidth;
            const h = say.offsetHeight;
            const headTop = y + bd.t;
            const left = inLane ? laneL + 2 : clamp(x + size.head.x - w * 0.5, 12, vw - w - 12);
            const top = headTop - h - 12;
            if (top + mr.top < 72) say.classList.remove('is-on');
            say.classList.remove('is-side');
            say.style.setProperty('--tx', clamp(x + size.head.x - left, 16, w - 16).toFixed(0) + 'px');
            say.style.translate = `${left.toFixed(1)}px ${top.toFixed(1)}px`;
          } else {
            inp.point = 0;
            setText(null);
            if (moving) {
              inp.lookX = 0;
              inp.lookY = Math.sign(velocity) * 0.4;
            } else if (now - pointer.t < 4000) {
              inp.lookX = Math.tanh((pointer.x - (br.left + br.width * 0.5)) / (innerWidth * 0.28));
              inp.lookY = Math.tanh((pointer.y - (br.top + br.height * 0.3)) / (vh * 0.38));
            } else {
              inp.lookX = Math.sin(clock * 0.45) * 0.5;
              inp.lookY = Math.sin(clock * 0.31) * 0.2;
            }
          }
        } else {
          // phones: keep her place while it stays free and on screen, else look again (a few times a second)
          if (clock - lastSearch > 0.1) {
            lastSearch = clock;
            let keep = false;
            if (place) {
              const bd = body();
              const sx = place.x + mr.left;
              const sy = place.y + mr.top;
              const me = { l: sx + bd.l, t: sy + bd.t, r: sx + bd.r, b: sy + bd.b };
              const onScreen = me.t > 64 && me.b < vh - 4;
              const r = place.el.getBoundingClientRect();
              const near = r.bottom > vh * 0.2 && r.top < vh * 0.85;
              const obs = obstacles(vw, vh);
              keep = onScreen && near && free(me, obs);
              // the spot's line changed (another project in front): look again, so the bubble is
              // measured and placed for the new words
              if (keep && place.text && shortSay(place.el) !== place.text) keep = false;
              // the bubble too: text that slides in later must never end up under it
              if (keep && place.bubble) {
                const bb = place.bubble;
                const h = say.offsetHeight || measure(place.text, bb.w);
                const g = { l: bb.l + mr.left, t: bb.t + mr.top, r: bb.l + mr.left + bb.w, b: bb.t + mr.top + h };
                if (!free(g, obs, 4) || g.t < 64) keep = false;
              }
            }
            // one Laura: while the hero toon has not handed off yet she stays away
            if (clock - heroCheck > 1) {
              heroCheck = clock;
              heroOnPage = !!document.querySelector('[data-laura-hero]');
            }
            const heroP = handoff.head ? handoff.p : heroOnPage ? 0 : 1;
            if (heroP < 0.6) keep = false;
            if (!keep && heroP < 0.6) {
              place = null;
              arrivedFor = null;
            } else if (!keep) {
              const next = search(vw, vh, mr);
              if (next || place) {
                place = next;
                arrivedFor = null;
              }
            }
          }
          // she only ever walks sideways at the right edge: out past it, then in at the new place's
          // height, so she never crosses the page's text on the way
          const off = vw + 12 - body().l;
          if (!shown) {
            pos = { x: off, y: place ? place.y : 0 };
            pv = { x: 0, y: 0 };
            shown = true;
          }
          const atNewHeight = !!place && Math.abs(pos.y - place.y) < 0.5;
          const outside = pos.x >= off - 1;
          if (place && !atNewHeight && outside) pos.y = place.y; // jump while out of sight
          const tx = place && Math.abs(pos.y - place.y) < 0.5 ? place.x : off;
          const K = 40;
          const D = 2 * Math.sqrt(K);
          pv.x = clamp(pv.x + (-K * (pos.x - tx) - D * pv.x) * dt, -460, 460);
          pv.y = 0;
          pos.x += pv.x * dt;
          if (reduced) {
            pos.x = tx;
            if (place) pos.y = place.y;
          }
          box.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
          box.style.opacity = '1';
          // a tap on her gets a smile and a line too
          {
            const bp = body();
            meRect = { l: pos.x + bp.l + mr.left, t: pos.y + bp.t + mr.top, r: pos.x + bp.r + mr.left, b: pos.y + bp.b + mr.top };
            meOp = place ? 1 : 0;
          }
          const speed = Math.hypot(pv.x, pv.y);
          inp.walk = reduced ? 0 : speed > 25 ? clamp(speed / 420, 0.45, 1) : 0;
          inp.lean = 0;
          inp.point = 0;
          const arrived = !!place && Math.abs(pos.x - place.x) < 1.5 && Math.abs(pos.y - place.y) < 1.5;
          if (arrived && place && arrivedFor !== place) {
            arrivedFor = place;
            arrivedAt = clock;
            // a hello: a smile and a hop (the chibi's raised arm would fold oddly beside her big head)
            mini.happy();
          }
          inp.wave = clock < waveUntil ? 1 : 0;
          if (place) {
            const r = place.el.getBoundingClientRect();
            const me = box.getBoundingClientRect();
            inp.lookX = clamp(((r.left + r.width * 0.5) - (me.left + size.head.x)) / (vw * 0.5), -0.8, 0.8);
            inp.lookY = clamp(((r.top + r.height * 0.3) - (me.top + size.head.y)) / (vh * 0.5), -0.5, 0.6);
          }
          // the bubble waits until she has stood a moment, so the page's own entrances have settled
          if (arrived && place?.bubble && place.text && clock - arrivedAt > 0.4) {
            setText(place.text);
            const b = place.bubble;
            say.style.width = b.w + 'px';
            say.classList.toggle('is-side', b.side);
            say.style.setProperty('--tx', clamp(place.x + size.head.x - b.l, 14, b.w - 14).toFixed(0) + 'px');
            say.style.setProperty('--ty', clamp(place.y + size.head.y - b.t, 12, 60).toFixed(0) + 'px');
            say.style.translate = `${b.l.toFixed(1)}px ${b.t.toFixed(1)}px`;
          } else setText(null);
        }
        mini.update(dt);
        mini.draw(ctx, size.k, dpr(), canvas.width, canvas.height);
      };
      raf = requestAnimationFrame(tick);
      cleanup.push(() => ro.disconnect());
    })
    .catch((e) => console.warn('[rider] not shown', e));

  const cleanup: (() => void)[] = [];
  return {
    feed(s) {
      tip.x = s.x;
      tip.y = s.y;
      tip.dirX = s.dirX;
      tip.dirY = s.dirY;
      tip.visible = s.visible;
      tip.velocity = s.velocity;
      tip.screenY = s.screenY;
      tip.stamp = performance.now();
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      mo.disconnect();
      cleanup.forEach((f) => f());
      removeEventListener('pointermove', onPointer);
      layer.remove();
      probe.remove();
    },
  };
}
