import { ScrollTrigger } from 'gsap/ScrollTrigger';

/*
  The thread: a line of light drawn down the left lane as the visitor scrolls, with a
  dotted ghost of the whole route ahead. Sections place invisible anchors ([data-trail]);
  the route runs through them. A soft wider copy under the line gives it its glow without
  a filter (a filter would repaint the whole page-tall path every frame). The tip feeds
  Laura's rider, the same contract as Kevin's thread.
*/

export type TipState = { x: number; y: number; dirX: number; dirY: number; visible: boolean; velocity: number; screenY: number };

type Pt = { x: number; y: number; gap: boolean };
type Seg = [number, number, number, number, number, number, number, number];

const TIP = 0.62;
// how far a bend may swing past its two anchors' columns
const BULGE = 36;
const STEP = 5;
const NS = 'http://www.w3.org/2000/svg';
const r1 = (v: number) => +v.toFixed(1);
const between = (v: number, a: number, b: number) => Math.min(Math.max(v, Math.min(a, b)), Math.max(a, b));

/** an anchor's direction of travel: down where it shares a column with a neighbour, else smooth */
function tangent(prev: Pt, cur: Pt, next: Pt) {
  const lane = (prev !== cur && Math.abs(prev.x - cur.x) < 2) || (next !== cur && Math.abs(next.x - cur.x) < 2);
  if (lane) return { x: 0, y: 1 };
  const dx = next.x - prev.x;
  const dy = Math.max(1, next.y - prev.y);
  const l = Math.hypot(dx, dy);
  return { x: dx / l, y: dy / l };
}

function buildPath(points: Pt[]) {
  const runs: Pt[][] = [[]];
  for (const p of points) {
    runs[runs.length - 1].push(p);
    if (p.gap) runs.push([]);
  }
  const ds: string[] = [];
  const segs: Seg[] = [];
  for (const run of runs) {
    if (run.length < 2) continue;
    let x0 = r1(run[0].x);
    let y0 = r1(run[0].y);
    let d = `M${x0} ${y0}`;
    for (let i = 0; i < run.length - 1; i++) {
      const p0 = run[i - 1] ?? run[i];
      const p1 = run[i];
      const p2 = run[i + 1];
      const p3 = run[i + 2] ?? p2;
      // each anchor's direction: straight down where it shares its column with a neighbour (a lane),
      // so a crossing leaves one lane and joins the other tangent to it, with no corner
      const t1 = tangent(p0, p1, p2);
      const t2 = tangent(p1, p2, p3);
      const dy = Math.max(1, p2.y - p1.y);
      const straight = Math.abs(p2.x - p1.x) < 2;
      // a crossing's two handles each reach half its height, so they meet in the middle and the S
      // turns as wide as the crossing is tall (longer ones would be clamped and pinch a corner);
      // a straight run keeps short ones
      const len = straight ? dy / 3 : dy * 0.5;
      // controls stay between the anchors' heights, so the route never climbs back up, and
      // within a little of their columns, so a bend never swings the line off the screen
      const ay = between(p1.y + t1.y * len, p1.y, p2.y);
      const by = between(p2.y - t2.y * len, ay, p2.y);
      const xlo = Math.min(p1.x, p2.x) - BULGE;
      const xhi = Math.max(p1.x, p2.x) + BULGE;
      const ax = between(p1.x + t1.x * len, xlo, xhi);
      const bx = between(p2.x - t2.x * len, xlo, xhi);
      const s: Seg = [x0, y0, r1(ax), r1(ay), r1(bx), r1(by), r1(p2.x), r1(p2.y)];
      d += ` C${s[2]} ${s[3]} ${s[4]} ${s[5]} ${s[6]} ${s[7]}`;
      segs.push(s);
      x0 = s[6];
      y0 = s[7];
    }
    ds.push(d);
  }
  return { ds, segs };
}

function samplePath(segs: Seg[], total: number) {
  const px: number[] = [];
  const py: number[] = [];
  const pl: number[] = [];
  let len = 0;
  let lx = NaN;
  let ly = NaN;
  for (const [x0, y0, ax, ay, bx, by, x1, y1] of segs) {
    if (x0 !== lx || y0 !== ly) {
      px.push(x0);
      py.push(y0);
      pl.push(len);
    }
    const hull = Math.hypot(ax - x0, ay - y0) + Math.hypot(bx - ax, by - ay) + Math.hypot(x1 - bx, y1 - by);
    const n = Math.max(4, Math.ceil(hull / 2));
    let qx = x0;
    let qy = y0;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      const x = u * u * u * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * x1;
      const y = u * u * u * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * y1;
      len += Math.hypot(x - qx, y - qy);
      px.push(x);
      py.push(y);
      pl.push(len);
      qx = x;
      qy = y;
    }
    lx = x1;
    ly = y1;
  }
  const n = Math.max(2, Math.ceil(total / STEP));
  const xs = new Float32Array(n + 1);
  const ys = new Float32Array(n + 1);
  const cumY = new Float32Array(n + 1);
  if (px.length < 2 || !len) return { xs, ys, cumY };
  const k = len / total;
  let j = 1;
  let maxY = -Infinity;
  for (let i = 0; i <= n; i++) {
    const s = Math.min(total, i * STEP) * k;
    while (j < pl.length - 1 && pl[j] < s) j++;
    const l0 = pl[j - 1];
    const l1 = pl[j];
    const f = l1 > l0 ? Math.min(1, Math.max(0, (s - l0) / (l1 - l0))) : 1;
    xs[i] = px[j - 1] + (px[j] - px[j - 1]) * f;
    ys[i] = py[j - 1] + (py[j] - py[j - 1]) * f;
    maxY = Math.max(maxY, ys[i]);
    cumY[i] = maxY;
  }
  return { xs, ys, cumY };
}

export function mountTrail(main: HTMLElement, opts: { reduced: boolean; onTip?: (s: TipState) => void }) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'trail');
  svg.setAttribute('aria-hidden', 'true');
  const ghost = document.createElementNS(NS, 'g');
  ghost.setAttribute('class', 'trail__ghost');
  const glow = document.createElementNS(NS, 'g');
  glow.setAttribute('class', 'trail__glow');
  const lines = document.createElementNS(NS, 'g');
  lines.setAttribute('class', 'trail__line');
  const tip = document.createElementNS(NS, 'g');
  tip.setAttribute('class', 'trail__tip');
  tip.innerHTML = '<circle r="14"></circle><circle r="7"></circle>';
  tip.style.opacity = '0';
  tip.style.willChange = 'transform';
  svg.append(ghost, glow, lines, tip);
  main.prepend(svg);

  let total = 0;
  let runs: { el: SVGPathElement; halo: SVGPathElement; len: number; start: number; drawn: number }[] = [];
  let xs = new Float32Array(0);
  let ys = new Float32Array(0);
  let cumY = new Float32Array(0);
  let mainTop = 0;
  let firstY = 0;

  const syncPaths = (g: SVGGElement, ds: string[]) => {
    while (g.childElementCount > ds.length) g.lastElementChild!.remove();
    while (g.childElementCount < ds.length) g.appendChild(document.createElementNS(NS, 'path'));
    ds.forEach((d, i) => (g.children[i] as SVGPathElement).setAttribute('d', d));
  };

  const compute = () => {
    const mr = main.getBoundingClientRect();
    mainTop = mr.top + window.scrollY;
    const w = main.clientWidth;
    // the route's own box counts in the page height: flat while measuring
    svg.style.height = '0px';
    const h = main.scrollHeight;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.style.height = `${h}px`;
    // offsets ignore transforms, so content still rising into place does not bend the route
    const pos = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      let n: HTMLElement | null = el;
      while (n && n !== main) {
        x += n.offsetLeft;
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      if (n !== main) {
        const r = el.getBoundingClientRect();
        return { x: r.left - mr.left, y: r.top - mr.top };
      }
      return { x, y };
    };
    const pts: Pt[] = [...main.querySelectorAll<HTMLElement>('[data-trail]')]
      .filter((a) => a.offsetParent !== null)
      .map((a) => {
        const p = pos(a);
        return { x: Math.min(Math.max(p.x, 12), w - 12), y: p.y, gap: a.dataset.trail === 'gap' };
      });
    firstY = pts.length ? pts[0].y : 0;
    const { ds, segs } = buildPath(pts);
    syncPaths(ghost, ds);
    syncPaths(glow, ds);
    syncPaths(lines, ds);
    total = 0;
    runs = ds.map((_, i) => {
      const el = lines.children[i] as SVGPathElement;
      const halo = glow.children[i] as SVGPathElement;
      const len = el.getTotalLength();
      el.style.strokeDasharray = `${len} ${len}`;
      halo.style.strokeDasharray = `${len} ${len}`;
      const run = { el, halo, len, start: total, drawn: -1 };
      total += len;
      return run;
    });
    ({ xs, ys, cumY } = samplePath(segs, total));
    draw(window.scrollY);
  };

  const draw = (scroll: number, velocity = 0) => {
    if (!total) return;
    if (opts.reduced) {
      for (const run of runs) run.el.style.strokeDashoffset = run.halo.style.strokeDashoffset = '0';
      return;
    }
    // the first stretch under the hero buttons is drawn from the start, so the trail is visible on arrival
    const target = Math.max(scroll + window.innerHeight * TIP - mainTop, firstY + 150);
    let lo = 0;
    let hi = cumY.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumY[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const len = Math.min(total, lo * STEP);
    for (const run of runs) {
      const drawn = Math.min(run.len, Math.max(0, len - run.start));
      if (drawn === run.drawn) continue;
      run.drawn = drawn;
      run.el.style.strokeDashoffset = run.halo.style.strokeDashoffset = `${run.len - drawn}`;
    }
    const atEnd = lo >= cumY.length - 1;
    const visible = !(len < 2 || (atEnd && target > ys[lo] + window.innerHeight * 0.5));
    tip.style.transform = `translate(${xs[lo]}px, ${ys[lo]}px)`;
    tip.style.opacity = visible ? '1' : '0';
    const i0 = Math.max(0, lo - 6);
    const i1 = Math.min(xs.length - 1, lo + 6);
    opts.onTip?.({ x: xs[lo], y: ys[lo], dirX: xs[i1] - xs[i0], dirY: ys[i1] - ys[i0], visible, velocity, screenY: ys[lo] + mainTop - scroll });
  };

  const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => draw(self.scroll(), self.getVelocity()) });
  const onRefresh = () => compute();
  ScrollTrigger.addEventListener('refresh', onRefresh);
  let timer = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
  });
  ro.observe(main);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  compute();

  return {
    refresh: compute,
    destroy() {
      clearTimeout(timer);
      st.kill();
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      ro.disconnect();
      svg.remove();
    },
  };
}
