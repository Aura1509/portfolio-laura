import { RIG as R } from './rig';
import { about, mul, move, turn } from './affine';
import type { HeadPose, ToonFrame } from './gl';

/*
  How Laura moves; gl.ts draws her.
  - the head turns very slightly toward the pointer, eyes and glasses with it (they never slide
    on their own: that looked cross-eyed), and settles with a soft overshoot; the torso follows
    it by a hair; with no pointer (phones, or the mouse resting) she looks around on her own,
  - real closed-eye blinks on an uneven rhythm, sometimes twice, plus happy squints (never a one-eyed wink),
  - now and then a little gesture: a happy squint, a nod, or a wave with a happy squint,
  - the arm waves from the elbow on arrival, on hover and on a tap,
  - the whole figure breathes and sways a touch from the feet; head, arm and locks ride the
    torso (gl.ts bodyPoint), so the neck never slides on the collar,
  - the long locks hang from the head and swing on their own springs: they lag behind a
    turn, a nod or a breath and settle, with a slow idle drift as if the air moved.
*/

type Spring = { x: number; v: number };
const S = (x = 0): Spring => ({ x, v: 0 });
function step(s: Spring, target: number, k: number, zeta: number, dt: number) {
  const c = 2 * Math.sqrt(k) * zeta;
  s.v += (-k * (s.x - target) - c * s.v) * dt;
  s.x += s.v * dt;
}

const pointer = { x: 0, y: 0, t: -1e9 };
let bound = false;
function trackPointer() {
  if (bound) return pointer;
  bound = true;
  const on = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return; // a finger scrolling is not someone to look at
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.t = performance.now();
  };
  addEventListener('pointermove', on, { passive: true });
  addEventListener('pointerdown', on, { passive: true });
  return pointer;
}

function blinkCurve(k: number) {
  if (k < 0) return 0;
  if (k < 0.055) return (k / 0.055) ** 2;
  if (k < 0.115) return 1;
  if (k < 0.24) {
    const u = (k - 0.115) / 0.125;
    return 1 - u * (2 - u);
  }
  return 0;
}

function createEyes() {
  let t = 0;
  let next = 1.4 + Math.random() * 1.6;
  let at = -1;
  let happyAt = -10;
  return {
    // Laura asked for no one-eyed winks: a wink is a happy squint with both eyes
    wink() {
      happyAt = t;
    },
    happy() {
      happyAt = t;
    },
    update(dt: number) {
      t += dt;
      if (at < 0 && t > next) {
        at = t;
        next = t + (Math.random() < 0.18 ? 0.3 : 2.2 + Math.random() * 3.3);
      }
      let b = 0;
      if (at >= 0) {
        b = blinkCurve(t - at);
        if (t - at > 0.25) at = -1;
      }
      const h = t - happyAt;
      const happy = h < 0.09 ? (h / 0.09) ** 2 : h < 0.95 ? 1 : Math.max(0, 1 - (h - 0.95) / 0.16);
      return Math.max(b, happy);
    },
  };
}

export type Hang = (pose: HeadPose) => { l: [number, number]; r: [number, number] };
export type BodyPoint = (x: number, y: number, yaw: number) => [number, number];
type Pt = { x: number; y: number };

export function createPuppet() {
  const p = trackPointer();
  const head = { yaw: S(), pitch: S(), rot: S(), x: S(), y: S() };
  const body = { yaw: S() };
  const arm = S(0);
  const hair = { lx: S(), ly: S(), rx: S(), ry: S() };
  const eyes = createEyes();
  let t = 0;
  let waveAt = -1e9;
  let nodAt = -1e9;
  let actionAt = 5 + Math.random() * 3;
  let wanderAt = 0;
  let wander = { x: 0, y: 0 };
  let exit = 0;
  let first = true;
  const pose: HeadPose = { yaw: 0, pitch: 0, roll: 0, dx: 0, dy: 0, blink: 0, wink: 0 };
  const frame: ToonFrame = { body: move(0, 0), arm: move(0, 0), head: move(0, 0), bodyYaw: 0, pose, lockL: { x: 0, y: 0 }, lockR: { x: 0, y: 0 } };

  return {
    frame,
    wave() {
      waveAt = t;
    },
    happy() {
      eyes.happy();
      waveAt = t;
    },
    /** 0 in the hero, 1 when it has scrolled away: she looks down toward the page */
    setExit(v: number) {
      exit = v;
    },
    update(dt: number, at: Pt | null, hang: Hang, bodyPoint: BodyPoint) {
      t += dt;
      let lx = 0;
      let ly = 0;
      if (performance.now() - p.t < 4000 && at) {
        lx = Math.tanh((p.x - at.x) / (innerWidth * 0.24));
        ly = Math.tanh((p.y - at.y) / (innerHeight * 0.32));
      } else {
        if (t > wanderAt) {
          wanderAt = t + 1.3 + Math.random() * 2.4;
          wander = Math.random() < 0.3 ? { x: 0, y: 0 } : { x: (Math.random() * 2 - 1) * 0.85, y: (Math.random() * 2 - 1) * 0.5 };
        }
        lx = wander.x;
        ly = wander.y;
      }
      lx *= 1 - exit * 0.6;
      ly = ly * (1 - exit) + exit * 0.75;
      if (t > actionAt) {
        actionAt = t + 5 + Math.random() * 5;
        const r = Math.random();
        if (r < 0.4) eyes.happy();
        else if (r < 0.7) nodAt = t;
        else {
          eyes.happy();
          waveAt = t;
        }
      }
      const nod = t - nodAt < 0.9 ? Math.sin(((t - nodAt) / 0.9) * Math.PI * 2) * 0.12 : 0;
      step(head.yaw, lx, 55, 0.72, dt);
      step(head.pitch, ly - nod * 4, 55, 0.72, dt);
      step(head.rot, lx * 1.2 + Math.sin(t * 0.7) * 0.5, 70, 0.6, dt);
      step(head.x, lx * 2.5, 70, 0.7, dt);
      step(head.y, ly * 2.5, 70, 0.7, dt);
      step(body.yaw, lx, 16, 0.8, dt);

      const w = t - waveAt;
      const env = w < 0 ? 0 : w < 0.18 ? w / 0.18 : w < 1.1 ? 1 : Math.max(0, 1 - (w - 1.1) / 0.8);
      // at rest the arm sits exactly as drawn; it only turns from there toward the head
      const swing = env * 5.5 * (1 + Math.sin(w * Math.PI * 2 * 2.3 - Math.PI / 2));
      step(arm, (1 + Math.sin(t * 1.25)) * 0.55 + swing, 160, 0.55, dt);
      const bl = eyes.update(dt);
      // a very slight turn, about half of Kevin's: she notices the cursor, the face keeps its shape
      pose.yaw = head.yaw.x * 0.13;
      pose.pitch = -head.pitch.x * 0.08;
      pose.roll = (head.rot.x * Math.PI) / 180;
      pose.dx = head.x.x;
      pose.dy = head.y.x;
      pose.blink = bl;
      // the torso turns toward the pointer by a hair and leans that way, from the feet
      frame.bodyYaw = body.yaw.x * 0.04;
      const base = mul(
        about(R.width / 2, R.height, turn(Math.sin(t * 0.55) * 0.006 + body.yaw.x * 0.005)),
        about(R.width / 2, R.height, [1, 0, 0, 1 + Math.sin(t * 1.7) * 0.007, 0, 0]),
      );
      frame.body = base;
      // the head sits on the turned neck, the arm on the turned shoulder
      const [nx, ny] = bodyPoint(R.neck.x, R.neck.y, frame.bodyYaw);
      const [ox, oy] = bodyPoint(R.elbow.x, R.elbow.y, frame.bodyYaw);
      frame.head = mul(base, move(nx - R.neck.x, ny - R.neck.y));
      frame.arm = mul(base, mul(move(ox - R.elbow.x, oy - R.elbow.y), about(R.elbow.x, R.elbow.y, turn((Math.max(0, arm.x) * Math.PI) / 180))));

      // the locks: their tips chase where the head carries their tops, a little late, and settle
      const h = hang(pose);
      const breath = Math.cos(t * 1.7) * 1.7; // the chest's breath, felt at the tips
      if (first) {
        hair.lx.x = h.l[0];
        hair.ly.x = h.l[1];
        hair.rx.x = h.r[0];
        hair.ry.x = h.r[1];
        first = false;
      }
      step(hair.lx, h.l[0], 26, 0.3, dt);
      step(hair.ly, h.l[1] + breath, 30, 0.35, dt);
      step(hair.rx, h.r[0], 24, 0.3, dt);
      step(hair.ry, h.r[1] + breath, 30, 0.35, dt);
      const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
      const drift = (ph: number) => Math.sin(t * 1.05 + ph) * 1.7 + Math.sin(t * 0.47 + ph * 2.1) * 1.3;
      frame.lockL.x = clamp((hair.lx.x - h.l[0]) * 1.15 + drift(0), 16);
      frame.lockL.y = clamp((hair.ly.x - h.l[1]) * 0.6, 8);
      frame.lockR.x = clamp((hair.rx.x - h.r[0]) * 1.15 + drift(1.9), 16);
      frame.lockR.y = clamp((hair.ry.x - h.r[1]) * 0.6, 8);
    },
  };
}
