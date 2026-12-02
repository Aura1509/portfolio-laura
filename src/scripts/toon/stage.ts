import { RIG as R, LAYERS as LB } from './rig';
import { createToonGL, type HeadPose, type ToonImages } from './gl';
import { createPuppet } from './puppet';

/*
  The big toon on a figure[data-toon]: loads the layers (the @2x set when the figure is drawn
  bigger than the 1x frame), draws them in WebGL every frame while on screen, and swaps the
  still picture for the canvas after the first frame, in the same box. Shared by the hero
  (hero.ts) and the old desk portrait (index.ts).
*/

export type Stage = {
  puppet: ReturnType<typeof createPuppet>;
  /** resolves true once the canvas is live, false when it stays on the still */
  ready: Promise<boolean>;
  destroy: () => void;
};

const load = (srcs: Record<keyof ToonImages, string>) =>
  Promise.all(
    (Object.keys(srcs) as (keyof ToonImages)[]).map((k) => {
      const img = new Image();
      img.src = srcs[k];
      return img.decode().then(() => [k, img] as const);
    }),
  ).then((all) => Object.fromEntries(all) as ToonImages);

export function createStage(fig: HTMLElement): Stage {
  const canvas = fig.querySelector('canvas')!;
  const puppet = createPuppet();
  let raf = 0;
  let dead = false;
  const cleanups: (() => void)[] = [];
  const dpr = () => Math.min(2, devicePixelRatio || 1);
  // the sharp set whenever the figure is shown anywhere near its own size: halving a 2x
  // picture in the GPU (mipmapped) stays crisp, stretching the 1x one goes soft
  const hi = fig.offsetHeight * dpr() > R.height * 0.6;
  const base = '/media/laura/toon/toon-';
  const v = (n: string) => `${base}${n}${hi ? '@2x' : ''}.webp`;

  const ready = load({
    body: v('body'),
    arm: v('arm'),
    headC: v('head-c'),
    eyesC: v('eyes-c'),
    headB: v('head-b'),
    lockL: v('lock-l'),
    lockR: v('lock-r'),
    front: v('front'),
    depth: `${base}depth.png`,
  })
    .then((imgs) => {
      if (dead) return false;
      const gl = createToonGL(canvas, imgs);
      if (!gl) return false;
      cleanups.push(() => gl.destroy());
      const size = () => gl.resize(Math.round(fig.offsetWidth * dpr()), Math.round(fig.offsetHeight * dpr()));
      size();
      const ro = new ResizeObserver(size);
      ro.observe(fig);
      cleanups.push(() => ro.disconnect());
      const hang = (pose: HeadPose) => {
        const a = (b: { x: number; w: number }, top: number): [number, number] => {
          const x = b.x + b.w * 0.5;
          const [hx, hy] = gl.headPoint(x, top + 6, pose);
          return [hx - x, hy - top - 6];
        };
        return { l: a(LB.lockL, R.lockL.top), r: a(LB.lockR, R.lockR.top) };
      };
      let onScreen = true;
      const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { rootMargin: '120px' });
      io.observe(fig);
      cleanups.push(() => io.disconnect());
      let last = performance.now();
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!onScreen || document.hidden) return;
        const r = fig.getBoundingClientRect();
        const k = r.width / R.width;
        puppet.update(
          dt,
          { x: r.left + R.headCenter.x * k, y: r.top + R.headCenter.y * k },
          hang,
          gl.bodyPoint,
        );
        if (import.meta.env.DEV) {
          const o = (window as unknown as { __toonPose?: Record<string, number> }).__toonPose;
          if (o) Object.assign(puppet.frame.pose, o), o.bodyYaw !== undefined && (puppet.frame.bodyYaw = o.bodyYaw);
        }
        gl.render(puppet.frame);
        fig.classList.add('is-live');
      };
      raf = requestAnimationFrame(tick);
      // a wave when someone points at her, a happy one on a tap or click
      let hoverAt = 0;
      const enter = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || performance.now() - hoverAt < 2500) return;
        hoverAt = performance.now();
        puppet.wave();
      };
      const click = () => puppet.happy();
      fig.addEventListener('pointerenter', enter);
      fig.addEventListener('click', click);
      cleanups.push(() => {
        fig.removeEventListener('pointerenter', enter);
        fig.removeEventListener('click', click);
      });
      return true;
    })
    .catch((e) => {
      console.warn('[toon] staying on the still picture', e);
      return false;
    });

  return {
    puppet,
    ready,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      cleanups.splice(0).forEach((f) => f());
      fig.classList.remove('is-live');
    },
  };
}
