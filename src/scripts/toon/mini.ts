import { MINI as R } from './miniRig';

/*
  Chibi Laura, the small rider: rigid layers on springs, drawn on a 2D canvas
  (avatar/tools/build_chibi.py cuts them).
  - legs that step and arms that swing against them while she walks,
  - a head that looks around, the face sliding a little further, real blinks (both eyes, never a wink),
  - the long hair at her sides swinging from its top on its own springs (it lags a step,
    a turn of the head, a stop),
  - a wave with the right hand,
  - pointing at any angle: the hanging arm swings out from the shoulder and, halfway up,
    hands over to the pointing arm (index finger out, from the T pose picture), which turns
    on the same shoulder to the exact angle, left arm for the left half, right for the right.
*/

const SRC = ['hair-l', 'hair-r', 'leg-l', 'leg-r', 'torso', 'arm-l', 'arm-r', 'point-l', 'point-r', 'head', 'face', 'closed'] as const;
type Key = (typeof SRC)[number];
export type MiniImages = Record<Key, HTMLImageElement>;

export function loadMini(): Promise<MiniImages> {
  return Promise.all(
    SRC.map((k) => {
      const img = new Image();
      img.src = `/media/laura/toon/mini-${k}.webp`;
      return img.decode().then(() => [k, img] as const);
    }),
  ).then((all) => Object.fromEntries(all) as MiniImages);
}

type Spring = { x: number; v: number };
const S = (x = 0): Spring => ({ x, v: 0 });
function step(s: Spring, target: number, k: number, zeta: number, dt: number) {
  const c = 2 * Math.sqrt(k) * zeta;
  s.v += (-k * (s.x - target) - c * s.v) * dt;
  s.x += s.v * dt;
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t: number) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
const DEG = Math.PI / 180;
// the hanging arms' own direction, shoulder to hand (screen angles, y down)
const DOWN_L = 103.3 * DEG;
const DOWN_R = 80.8 * DEG;
// where the hanging arm hands over to the pointing one: 45 degrees below level
const MID_L = 135 * DEG;
const MID_R = 45 * DEG;
// how far above level an arm may point: further up it would cross the big chibi head's face
const UP = 45 * DEG;

/** room above the figure for a raised hand and a hop, in layer pixels */
export const MINI_TOP = 40;
/** the head's look offsets below were tuned on a head 192 px wide: they grow with it */
const HU = R.headW / 192;

export type MiniInput = {
  walk: number; // 0 standing to 1 brisk
  lookX: number; // -1..1
  lookY: number;
  lean: number; // -1..1
  wave: number; // 0..1
  /** pointing: 0 arm down, 1 pointing at `angle` (screen radians from her shoulder) */
  point: number;
  angle: number;
};

export function createMini(imgs: MiniImages) {
  const sp = {
    walk: S(), lean: S(), hx: S(), hy: S(), wave: S(), point: S(), ang: S(Math.PI), hairL: S(), hairR: S(), armL: S(), armR: S(),
  };
  let t = 0;
  let phase = 0;
  let side: 'l' | 'r' = 'r';
  let blinkAt = -1;
  let nextBlink = 1.5 + Math.random() * 2;
  let happyAt = -10;
  let hopAt = -10;
  const input: MiniInput = { walk: 0, lookX: 0, lookY: 0, lean: 0, wave: 0, point: 0, angle: 0 };

  const put = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, px: number, py: number, rad: number, alpha = 1) => {
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, py);
    ctx.rotate(rad);
    ctx.translate(-px, -py);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  };

  return {
    input,
    // Laura asked for no one-eyed winks: a wink is a happy squint with both eyes
    wink() {
      happyAt = t;
    },
    happy() {
      happyAt = t;
      hopAt = t;
    },
    hop() {
      hopAt = t;
    },
    update(dt: number) {
      t += dt;
      const inp = input;
      step(sp.walk, inp.walk, 60, 0.9, dt);
      step(sp.lean, inp.lean, 40, 0.8, dt);
      step(sp.hx, inp.lookX, 70, 0.65, dt);
      step(sp.hy, inp.lookY, 70, 0.65, dt);
      step(sp.wave, inp.wave, 80, 0.75, dt);
      // which arm points: the one on the target's side; to change arms the raised one comes
      // down first, then the other goes up
      const wantSide = Math.cos(inp.angle) < 0 ? 'l' : 'r';
      if (wantSide !== side && sp.point.x < 0.08) side = wantSide;
      step(sp.point, wantSide === side ? inp.point : 0, 48, 0.85, dt);
      // the target angle on this arm's half, the spring turning the shortest way
      let a = inp.angle;
      if (side === 'l') a = clamp(((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), 95 * DEG, Math.PI + UP);
      else {
        a = Math.atan2(Math.sin(a), Math.cos(a));
        a = clamp(a, -UP, 85 * DEG);
      }
      step(sp.ang, a, 90, 0.8, dt);
      const walk = clamp(sp.walk.x);
      phase += dt * (2 + 10 * walk);
      const sw = Math.sin(phase);
      step(sp.armL, -sw * 10 * walk, 120, 0.7, dt);
      step(sp.armR, sw * 10 * walk, 120, 0.7, dt);
      // hair: lags the step, the lean and the turn of the head, then settles; a slow drift at rest
      const drift = Math.sin(t * 1.3) * 1.2;
      step(sp.hairL, -sp.hx.v * 4 - sp.lean.x * 7 + sw * 2.5 * walk + drift, 30, 0.28, dt);
      step(sp.hairR, -sp.hx.v * 4 - sp.lean.x * 7 + sw * 2.5 * walk + drift * 0.8, 28, 0.28, dt);
      if (blinkAt < 0 && t > nextBlink) {
        blinkAt = t;
        nextBlink = t + (Math.random() < 0.2 ? 0.32 : 2.3 + Math.random() * 3);
      }
      if (blinkAt >= 0 && t - blinkAt > 0.25) blinkAt = -1;
    },
    draw(ctx: CanvasRenderingContext2D, k: number, dpr: number, cw: number, ch: number) {
      const walk = clamp(sp.walk.x);
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      // the layers are drawn at a third of their size or less: the browser's best resampling
      // keeps the edges of the hair and the hands smooth instead of stair-stepped
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      // a hop with a little squash on take off and landing
      const hp = (t - hopAt) / 0.62;
      let hopY = 0;
      let sq = 1;
      if (hp >= 0 && hp <= 1) {
        const e = hp < 0.5 ? 1 - (1 - hp * 2) ** 2 : 1 - ((hp - 0.5) * 2) ** 2;
        hopY = -e * 34;
        sq = hp < 0.12 ? 1 - Math.sin((hp / 0.12) * Math.PI) * 0.05 : hp > 0.86 ? 1 - Math.sin(((hp - 0.86) / 0.14) * Math.PI) * 0.06 : 1 + e * 0.025;
      }
      const bob = -Math.abs(c) * 7 * walk + Math.sin(t * 2) * 1.2 * (1 - walk);
      ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
      ctx.translate(R.feet.x, R.feet.y + MINI_TOP);
      ctx.rotate((sp.lean.x * 6 + s * 2 * walk) * DEG);
      ctx.scale(1 / Math.sqrt(sq), sq);
      ctx.translate(-R.feet.x, -R.feet.y + hopY);

      // the hair behind her, swinging from its tops. The tops go where the head takes them (its
      // shift, its tilt about the neck, the step's bob) and the locks tilt most of the way with it,
      // so the seam under the head's own hair never opens when she looks around or walks
      const tilt = (sp.hx.x * 6 + Math.sin(t * 1.1) * 0.8) * DEG;
      const hox = sp.hx.x * 5 * HU;
      const hoy = sp.hy.x * 4 * HU + bob * 1.3;
      const lock = (img: HTMLImageElement, p: { x: number; y: number }, swing: number) => {
        const vx = p.x - R.neck.x;
        const vy = p.y - R.neck.y;
        const dx = hox + vx * Math.cos(tilt) - vy * Math.sin(tilt) - vx;
        const dy = hoy + vx * Math.sin(tilt) + vy * Math.cos(tilt) - vy;
        ctx.save();
        ctx.translate(dx, dy);
        put(ctx, img, p.x, p.y, tilt * 0.6 + swing);
        ctx.restore();
      };
      lock(imgs['hair-l'], R.hairL, sp.hairL.x * DEG);
      lock(imgs['hair-r'], R.hairR, -sp.hairR.x * DEG);
      // legs
      const liftL = Math.max(0, s) * 10 * walk;
      const liftR = Math.max(0, -s) * 10 * walk;
      ctx.save();
      ctx.translate(0, -liftL);
      put(ctx, imgs['leg-l'], R.hipL.x, R.hipL.y, s * 6 * walk * DEG);
      ctx.restore();
      ctx.save();
      ctx.translate(0, -liftR);
      put(ctx, imgs['leg-r'], R.hipR.x, R.hipR.y, s * 6 * walk * DEG);
      ctx.restore();

      ctx.save();
      ctx.translate(0, bob);
      ctx.drawImage(imgs.torso, 0, 0);
      // arms: swing, wave, or point
      const pt = clamp(sp.point.x);
      const wave = clamp(sp.wave.x) * (1 - pt);
      const u1 = sm(pt / 0.5); // the hanging arm swings out to the hand-over angle
      const u2 = sm((pt - 0.5) / 0.5); // the pointing arm turns from there to the target
      const xf = sm((pt - 0.42) / 0.16); // the short cross-fade at the hand-over
      // an arm raised above level is drawn over the head (the big chibi head would hide it); at
      // level it is clear of the head, so it changes sides unseen
      const raised = (dir: number) => Math.sin(dir) < 0;
      const drawArm = (which: 'l' | 'r', front: boolean) => {
        const sh = which === 'l' ? R.shoulderL : R.shoulderR;
        const swing = (which === 'l' ? sp.armL.x : sp.armR.x) * DEG;
        const down = which === 'l' ? imgs['arm-l'] : imgs['arm-r'];
        const ptImg = which === 'l' ? imgs['point-l'] : imgs['point-r'];
        const restDown = which === 'l' ? DOWN_L : DOWN_R;
        if (which !== side || pt < 0.01) {
          // a wave with the right hand: the arm comes up beside the head, the hand rocking
          const w = which === 'r' ? wave : 0;
          const up = w * (-118 + Math.sin(t * 12) * 16) * DEG;
          if (raised(restDown + swing + up) === front) put(ctx, down, sh.x, sh.y, swing + up);
          return;
        }
        const mid = which === 'l' ? MID_L : MID_R;
        const rest = which === 'l' ? R.pointRest.l : R.pointRest.r;
        const target = sp.ang.x;
        // the hanging arm, from its own direction to the hand-over angle
        const downRot = (mid - restDown) * u1 + swing * (1 - u1);
        // the pointing arm, from the hand-over angle to the target
        const dir = mid + (target - mid) * u2;
        if (raised(restDown + downRot) === front) put(ctx, down, sh.x, sh.y, downRot, 1 - xf);
        if (raised(dir) === front) put(ctx, ptImg, sh.x, sh.y, dir - rest, xf);
      };
      drawArm('l', false);
      drawArm('r', false);

      // head looks, the face slides further
      ctx.save();
      ctx.translate(R.neck.x + sp.hx.x * 5 * HU, R.neck.y + sp.hy.x * 4 * HU + bob * 0.3);
      ctx.rotate((sp.hx.x * 6 + Math.sin(t * 1.1) * 0.8) * DEG);
      ctx.translate(-R.neck.x, -R.neck.y);
      ctx.drawImage(imgs.head, 0, 0);
      // (only a little: the glasses are as wide as the face, so a bigger slide doubles its outline)
      ctx.translate(sp.hx.x * 4 * HU, sp.hy.x * 2.5 * HU);
      ctx.drawImage(imgs.face, 0, 0);
      // blinks and a happy squint (both eyes, never a wink)
      const b = blinkAt >= 0 ? blinkCurve(t - blinkAt) : 0;
      const h = t - happyAt;
      const happy = h < 0.09 ? (h / 0.09) ** 2 : h < 0.9 ? 1 : Math.max(0, 1 - (h - 0.9) / 0.16);
      const both = Math.max(b, happy);
      if (both > 0.01) {
        ctx.globalAlpha = Math.min(1, both);
        ctx.drawImage(imgs.closed, 0, 0);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      drawArm('l', true);
      drawArm('r', true);
      ctx.restore();
    },
  };
}

function blinkCurve(k: number) {
  if (k < 0.055) return (k / 0.055) ** 2;
  if (k < 0.115) return 1;
  if (k < 0.24) {
    const u = (k - 0.115) / 0.125;
    return 1 - u * (2 - u);
  }
  return 0;
}

/** canvas size in CSS px for a figure of this width (the figure only, without the room for arms) */
export function miniSize(figW: number) {
  const k = figW / (R.figure.x1 - R.figure.x0);
  return {
    k,
    w: Math.round(R.width * k),
    h: Math.round((R.height + MINI_TOP) * k),
    /** feet, head and shoulders in canvas CSS px */
    feet: { x: R.feet.x * k, y: (R.feet.y + MINI_TOP) * k },
    head: { x: R.headCenter.x * k, y: (R.headCenter.y + MINI_TOP) * k },
    shoulderL: { x: R.shoulderL.x * k, y: (R.shoulderL.y + MINI_TOP) * k },
    shoulderR: { x: R.shoulderR.x * k, y: (R.shoulderR.y + MINI_TOP) * k },
    headW: R.headW * k,
  };
}
