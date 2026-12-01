import { RIG as R } from './rig';
import { createStage, type Stage } from './stage';
import { handoff } from './handoff';

/*
  The hero toon (components/avatar/LauraHero.astro).
  mountLauraHero(el, { reduced }) -> { leave(p), destroy() }
  leave(p), p from 0 to 1 as the hero scrolls away: she glances down toward the page, then
  shrinks toward her own head and melts away, where the small rider takes over (handoff.ts).
  With reduced motion she is the still picture and leave(p) only fades it.
*/

export type LauraHero = { leave: (p: number) => void; destroy: () => void };

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function mountLauraHero(el: HTMLElement, opts: { reduced: boolean }): LauraHero {
  const fig = (el.matches('[data-toon]') ? el : el.querySelector('[data-toon]')) as HTMLElement | null;
  const melt = (el.querySelector('[data-toon-melt]') ?? fig) as HTMLElement | null;
  if (!fig || !melt) return { leave: () => {}, destroy: () => {} };
  // the melt shrinks toward the head
  melt.style.transformOrigin = `${((R.headCenter.x / R.width) * 100).toFixed(2)}% ${((R.headCenter.y / R.height) * 100).toFixed(2)}%`;
  const headNow = () => {
    const r = fig.getBoundingClientRect();
    const k = r.width / R.width;
    return { x: r.left + R.headCenter.x * k, y: r.top + R.headCenter.y * k, size: 300 * k };
  };
  let stage: Stage | null = null;
  if (!opts.reduced && fig.querySelector('canvas')) {
    stage = createStage(fig);
    stage.ready.then((live) => live && stage?.puppet.wave());
  }
  let last = -1;
  // she holds her place on screen while she changes, even though the page scrolls on (when the
  // hero is pinned this stays 0); measured from where the box sat when the hand-off began
  let baseTop: number | null = null;
  return {
    leave(p) {
      p = Math.min(1, Math.max(0, p));
      const top = el.getBoundingClientRect().top;
      if (p <= 0.001 || baseTop === null) baseTop = top;
      const hold = Math.max(0, baseTop - top);
      if (p === last && hold === 0) return;
      last = p;
      if (opts.reduced) {
        melt.style.opacity = String(1 - smooth((p - 0.3) / 0.6));
      } else {
        stage?.puppet.setExit(smooth(p / 0.5));
        const s = smooth((p - 0.25) / 0.7);
        const held = p >= 1 ? 0 : hold;
        melt.style.transform = `translate3d(0, ${(held - s * 40).toFixed(1)}px, 0) scale(${(1 - s * 0.72).toFixed(4)})`;
        melt.style.visibility = p >= 0.999 ? 'hidden' : '';
        melt.style.opacity = String(1 - smooth((p - 0.6) / 0.32));
        melt.style.filter = p > 0.6 ? `blur(${(smooth((p - 0.6) / 0.32) * 6).toFixed(2)}px)` : '';
      }
      handoff.p = p;
      handoff.head = headNow();
    },
    destroy() {
      stage?.destroy();
      melt.style.transform = melt.style.opacity = melt.style.filter = melt.style.visibility = '';
      handoff.p = 0;
      handoff.head = null;
    },
  };
}
