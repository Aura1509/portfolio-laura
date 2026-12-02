import { HEAD as HH, LAYERS as LB, RIG as R, WINK } from './rig';
import type { Affine } from './affine';

/*
  Laura's toon drawn by the GPU, all of it in one WebGL canvas, so every part moves
  with the same breath and is sampled the same sharp way:
  - the body is a torso, not a flat card: the shirt is laid on a rounded chest that turns
    a little with her head (more at the shoulders, nothing at the waist), and the laptop with
    the hand holding it is drawn on the same chest in front of her hair,
  - the waving arm rides the torso and swings from the elbow,
  - the head is real 3D: the front picture of her head laid on a mesh raised by a depth
    relief (avatar/tools/build_laura.py), turned toward the pointer with perspective, so
    the nose swings past the cheek and the far side folds away; inside the glasses the relief
    is a flat plane, so the frame turns rigid instead of bending; the back of the skull sits
    behind it for the edge of a turn; the closed-eyes picture rides the same mesh,
  - the two long locks in front of her shoulders are bendable meshes drawn behind her face:
    they hang from the point of the head they leave from (measured through the same 3D turn
    every frame), follow it less where they lie on the chest, and their lower part swings on
    its own springs, so the hair lags and settles.
*/

export type HeadPose = {
  yaw: number;
  pitch: number;
  roll: number;
  dx: number;
  dy: number;
  blink: number;
  wink: number;
};
export type LockPose = { x: number; y: number };
export type ToonFrame = {
  body: Affine;
  arm: Affine;
  head: Affine;
  /** how far the torso turns (radians) */
  bodyYaw: number;
  pose: HeadPose;
  lockL: LockPose;
  lockR: LockPose;
};
export type ToonImages = {
  body: HTMLImageElement;
  arm: HTMLImageElement;
  headC: HTMLImageElement;
  eyesC: HTMLImageElement;
  headB: HTMLImageElement;
  lockL: HTMLImageElement;
  lockR: HTMLImageElement;
  front: HTMLImageElement;
  depth: HTMLImageElement;
};
export type ToonGL = {
  render: (f: ToonFrame) => void;
  resize: (w: number, h: number) => void;
  /** where a point of the head goes with this pose (before the frame transform) */
  headPoint: (x: number, y: number, p: HeadPose) => [number, number];
  /** where a point of the torso goes with this turn (before the frame transform) */
  bodyPoint: (x: number, y: number, yaw: number) => [number, number];
  destroy: () => void;
};

const VERT = `
attribute vec2 aPos;
attribute float aZ;
attribute float aW;
uniform vec2 uSize;
uniform vec4 uBox;
uniform vec2 uPivot;
uniform vec3 uRot;
uniform vec2 uOff;
uniform float uF;
uniform mat3 uM;
uniform vec4 uHang;
varying vec2 vUv;
void main() {
  vUv = (aPos - uBox.xy) / uBox.zw;
  vec3 p = vec3(aPos - uPivot, aZ);
  float yw = uRot.x * aW, pt = uRot.y * aW, rl = uRot.z * aW;
  float cy = cos(yw), sy = sin(yw), cp = cos(pt), sp = sin(pt), cr = cos(rl), sr = sin(rl);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  p = vec3(p.x, cp * p.y - sp * p.z, sp * p.y + cp * p.z);
  p = vec3(cr * p.x - sr * p.y, sr * p.x + cr * p.y, p.z);
  float k = (uF - aZ) / (uF - p.z);
  // a lock follows the head fully at its top and only a quarter of it where it lies on the chest
  vec2 hang = uHang.xy * (1.0 - 0.75 * smoothstep(uHang.z, uHang.w, aPos.y));
  vec2 s = (uM * vec3(uPivot + p.xy * k + uOff * aW + hang, 1.0)).xy;
  gl_Position = vec4(s.x / uSize.x * 2.0 - 1.0, 1.0 - s.y / uSize.y * 2.0, -p.z / 4000.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform sampler2D uEyes;
uniform vec4 uBox;
uniform float uCut;
uniform float uBlink;
uniform float uWinkAmt;
uniform vec4 uWink;
void main() {
  vec4 c = texture2D(uTex, vUv, -0.5);
  if (c.a <= uCut) discard;
  if (uBlink + uWinkAmt > 0.001) {
    vec4 e = texture2D(uEyes, vUv, -0.5);
    vec2 d = (uBox.xy + vUv * uBox.zw - uWink.xy) / uWink.zw;
    float amt = max(uBlink, uWinkAmt * (1.0 - smoothstep(0.9, 1.25, length(d))));
    c.rgb = c.rgb * (1.0 - e.a * amt) + e.rgb * amt;
  }
  gl_FragColor = c;
}`;

const F = 2600;
// the head's relief, nearly as deep as built: the glasses sit on a flat plane in it, so the
// face can be round without the frame stretching
const DEPTH = 0.9;
// the torso: a rounded chest (a slice of a cylinder, flattened) that turns from the waist
const TORSO_DEPTH = 0.62;
type Box = { x: number; y: number; w: number; h: number };
type Kind = 'body' | 'arm' | 'headB' | 'headC' | 'lockL' | 'lockR' | 'front';
type Layer = { kind: Kind; tex: WebGLTexture; box: Box; bufs: WebGLBuffer[]; ib: WebGLBuffer; count: number; mesh: boolean };

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
  return sh;
}

/** the relief: front on the left half, back of the skull on the right; depth in R and G (16 bit), turn weight in B */
function reliefSampler(depth: HTMLImageElement) {
  const dc = document.createElement('canvas');
  dc.width = depth.naturalWidth;
  dc.height = depth.naturalHeight;
  const dctx = dc.getContext('2d', { willReadFrequently: true })!;
  dctx.drawImage(depth, 0, 0);
  const px = dctx.getImageData(0, 0, dc.width, dc.height).data;
  const hw = dc.width / 2;
  return (u: number, v: number, half: 0 | 1) => {
    const x = half * hw + Math.min(hw - 1.001, Math.max(0, u * (hw - 1)));
    const y = Math.min(dc.height - 1.001, Math.max(0, v * (dc.height - 1)));
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const at = (xx: number, yy: number) => {
      const i = (yy * dc.width + xx) * 4;
      return [(px[i] * 256 + px[i + 1]) / 65535, px[i + 2] / 255];
    };
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    const mix = (k: number) => (a[k] * (1 - fx) + b[k] * fx) * (1 - fy) + (c[k] * (1 - fx) + d[k] * fx) * fy;
    return [mix(0), mix(1)];
  };
}

/** the torso's depth and how much of the turn a point takes (nothing at the waist, all of it at the shoulders) */
const T = R.torso;
const torsoZ = (x: number) => Math.sqrt(Math.max(0, T.radius * T.radius - (x - T.x) ** 2)) * TORSO_DEPTH;
const torsoW = (y: number) => {
  const t = Math.min(1, Math.max(0, (R.height - y) / (R.height - T.shoulder)));
  return t * t * (3 - 2 * t);
};

function gridIdx(gx: number, gy: number) {
  const idx = new Uint16Array((gx - 1) * (gy - 1) * 6);
  let n = 0;
  for (let j = 0; j < gy - 1; j++)
    for (let i = 0; i < gx - 1; i++) {
      const a = j * gx + i, b = a + 1, c = a + gx, d = c + 1;
      idx.set([a, c, b, b, c, d], n);
      n += 6;
    }
  return idx;
}

export function createToonGL(canvas: HTMLCanvasElement, imgs: ToonImages): ToonGL | null {
  const opts: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: true, depth: true };
  const gl2 = canvas.getContext('webgl2', opts);
  const gl = (gl2 ?? canvas.getContext('webgl', opts)) as WebGLRenderingContext | null;
  if (!gl) return null;
  let prog: WebGLProgram;
  try {
    prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
  } catch (e) {
    console.warn('[toon] WebGL unavailable, showing the still', e);
    return null;
  }
  gl.useProgram(prog);
  const loc = { pos: gl.getAttribLocation(prog, 'aPos'), z: gl.getAttribLocation(prog, 'aZ'), w: gl.getAttribLocation(prog, 'aW') };

  const texture = (img: HTMLImageElement) => {
    let src: TexImageSource = img;
    if (!gl2) {
      const pot = (n: number) => 2 ** Math.ceil(Math.log2(n));
      const c = document.createElement('canvas');
      c.width = pot(img.naturalWidth);
      c.height = pot(img.naturalHeight);
      const x = c.getContext('2d')!;
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, 0, 0, c.width, c.height);
      src = c;
    }
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const buffer = (data: Float32Array | Uint16Array, target: number) => {
    const b = gl.createBuffer()!;
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return b;
  };
  const layer = (kind: Kind, img: HTMLImageElement, box: Box, pos: Float32Array, zs: Float32Array, ws: Float32Array, idx: Uint16Array, mesh: boolean): Layer => ({
    kind,
    tex: texture(img),
    box,
    bufs: [buffer(pos, gl.ARRAY_BUFFER), buffer(zs, gl.ARRAY_BUFFER), buffer(ws, gl.ARRAY_BUFFER)],
    ib: buffer(idx, gl.ELEMENT_ARRAY_BUFFER),
    count: idx.length,
    mesh,
  });
  const quad = (kind: Kind, img: HTMLImageElement, b: Box) =>
    layer(kind, img, b, new Float32Array([b.x, b.y, b.x + b.w, b.y, b.x, b.y + b.h, b.x + b.w, b.y + b.h]), new Float32Array(4), new Float32Array(4), new Uint16Array([0, 2, 1, 1, 2, 3]), false);

  // the torso: a grid over the box laid on the rounded chest
  const torso = (kind: 'body' | 'front', img: HTMLImageElement, b: Box) => {
    const gx = 28, gy = 24;
    const tp = new Float32Array(gx * gy * 2);
    const tz = new Float32Array(gx * gy);
    const tw = new Float32Array(gx * gy);
    for (let j = 0; j < gy; j++)
      for (let i = 0; i < gx; i++) {
        const k = j * gx + i;
        const x = b.x + (i / (gx - 1)) * b.w;
        const y = b.y + (j / (gy - 1)) * b.h;
        tp[k * 2] = x;
        tp[k * 2 + 1] = y;
        tz[k] = torsoZ(x);
        tw[k] = torsoW(y);
      }
    return layer(kind, img, b, tp, tz, tw, gridIdx(gx, gy), false);
  };

  // the head: a grid over its box raised by the relief
  const relief = reliefSampler(imgs.depth);
  const GX = 84, GY = 116;
  const pos = new Float32Array(GX * GY * 2);
  const front = new Float32Array(GX * GY);
  const back = new Float32Array(GX * GY);
  const ws = new Float32Array(GX * GY);
  for (let j = 0; j < GY; j++)
    for (let i = 0; i < GX; i++) {
      const u = i / (GX - 1), v = j / (GY - 1), k = j * GX + i;
      pos[k * 2] = HH.x + u * HH.w;
      pos[k * 2 + 1] = HH.y + v * HH.h;
      const [z, w] = relief(u, v, 0);
      front[k] = z * HH.depth * DEPTH;
      ws[k] = w;
      back[k] = -relief(u, v, 1)[0] * HH.backDepth * DEPTH;
    }
  const idx = gridIdx(GX, GY);
  const headBox = { x: HH.x, y: HH.y, w: HH.w, h: HH.h };

  // a lock: a grid whose weight is how far down the strand a point hangs (0 at the top, 1 at the tip)
  const lock = (kind: 'lockL' | 'lockR', img: HTMLImageElement, b: Box, top: number, bottom: number) => {
    const gx = 10, gy = 36;
    const lp = new Float32Array(gx * gy * 2);
    const lw = new Float32Array(gx * gy);
    for (let j = 0; j < gy; j++)
      for (let i = 0; i < gx; i++) {
        const k = j * gx + i;
        const y = b.y + (j / (gy - 1)) * b.h;
        lp[k * 2] = b.x + (i / (gx - 1)) * b.w;
        lp[k * 2 + 1] = y;
        const t = Math.min(1, Math.max(0, (y - top) / (bottom - top)));
        lw[k] = t * t * (3 - 2 * t) * 0.6 + t * t * 0.4;
      }
    return layer(kind, img, b, lp, new Float32Array(gx * gy), lw, gridIdx(gx, gy), false);
  };

  // back to front: the locks hang behind her face (a lowered or turned chin passes in front of
  // them; above the chin the head's own hair covers their tops), the hand holding the laptop is
  // in front of her right lock, the waving hand nearest of all
  const layers = [
    torso('body', imgs.body, LB.body),
    layer('headB', imgs.headB, headBox, pos, back, ws, idx, true),
    lock('lockL', imgs.lockL, LB.lockL, R.lockL.top, R.lockL.bottom),
    lock('lockR', imgs.lockR, LB.lockR, R.lockR.top, R.lockR.bottom),
    layer('headC', imgs.headC, headBox, pos, front, ws, idx, true),
    torso('front', imgs.front, LB.front),
    quad('arm', imgs.arm, LB.arm),
  ];
  const eyes = texture(imgs.eyesC);

  const u = (name: string) => gl.getUniformLocation(prog, name);
  const U = {
    box: u('uBox'),
    rot: u('uRot'),
    off: u('uOff'),
    m: u('uM'),
    pivot: u('uPivot'),
    hang: u('uHang'),
    cut: u('uCut'),
    blink: u('uBlink'),
    wink: u('uWinkAmt'),
  };
  gl.uniform1i(u('uTex'), 0);
  gl.uniform1i(u('uEyes'), 1);
  gl.uniform2f(u('uSize'), R.width, R.height);
  gl.uniform1f(u('uF'), F);
  gl.uniform4f(u('uWink'), WINK.x, WINK.y, WINK.rx + 4, WINK.ry + 4);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, eyes);

  // the head's own transform, the same one the vertex shader applies, for single points
  const headPoint = (x: number, y: number, p: HeadPose): [number, number] => {
    const uu = (x - HH.x) / HH.w, vv = (y - HH.y) / HH.h;
    const [zr, w] = relief(uu, vv, 0);
    const z = zr * HH.depth * DEPTH;
    let px = x - HH.pivot.x, py = y - HH.pivot.y, pz = z;
    const yw = p.yaw * w, pt = p.pitch * w, rl = p.roll * w;
    let t = Math.cos(yw) * px + Math.sin(yw) * pz;
    pz = -Math.sin(yw) * px + Math.cos(yw) * pz;
    px = t;
    t = Math.cos(pt) * py - Math.sin(pt) * pz;
    pz = Math.sin(pt) * py + Math.cos(pt) * pz;
    py = t;
    t = Math.cos(rl) * px - Math.sin(rl) * py;
    py = Math.sin(rl) * px + Math.cos(rl) * py;
    px = t;
    const k = (F - z) / (F - pz);
    return [HH.pivot.x + px * k + p.dx * w, HH.pivot.y + py * k + p.dy * w];
  };
  // the torso's, for single points (the neck, the elbow)
  const bodyPoint = (x: number, y: number, yaw: number): [number, number] => {
    const z = torsoZ(x);
    const yw = yaw * torsoW(y);
    const px = x - T.x;
    const nx = Math.cos(yw) * px + Math.sin(yw) * z;
    const nz = -Math.sin(yw) * px + Math.cos(yw) * z;
    const k = (F - z) / (F - nz);
    return [T.x + nx * k, R.height + (y - R.height) * k];
  };
  // each lock hangs from the head point just above its top
  const anchorL = { x: LB.lockL.x + LB.lockL.w * 0.5, y: R.lockL.top + 6 };
  const anchorR = { x: LB.lockR.x + LB.lockR.w * 0.5, y: R.lockR.top + 6 };

  let lost = false;
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    headPoint,
    bodyPoint,
    render(f) {
      if (lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const p = f.pose;
      const dbg = import.meta.env.DEV ? (window as unknown as { __toonHide?: string[] }).__toonHide : undefined;
      for (const L of layers) {
        if (dbg && dbg.includes(L.kind)) continue;
        let m: Affine = f.body;
        let rot: [number, number, number] = [0, 0, 0];
        let off: [number, number] = [0, 0];
        let pivot: [number, number] = [HH.pivot.x, HH.pivot.y];
        let hang: [number, number, number, number] = [0, 0, 0, 1];
        if (L.kind === 'body' || L.kind === 'front') {
          rot = [f.bodyYaw, 0, 0];
          pivot = [T.x, R.height];
        } else if (L.kind === 'arm') m = f.arm;
        else if (L.mesh) {
          m = f.head;
          rot = [p.yaw, p.pitch, p.roll];
          off = [p.dx, p.dy];
        } else if (L.kind === 'lockL' || L.kind === 'lockR') {
          const a = L.kind === 'lockL' ? anchorL : anchorR;
          const lp = L.kind === 'lockL' ? f.lockL : f.lockR;
          const [hx, hy] = headPoint(a.x, a.y, p);
          m = f.head;
          hang = [hx - a.x, hy - a.y, a.y + 14, R.neck.y + 20];
          off = [lp.x, lp.y];
        }
        gl.uniformMatrix3fv(U.m, false, [m[0], m[1], 0, m[2], m[3], 0, m[4], m[5], 1]);
        gl.uniform4f(U.box, L.box.x, L.box.y, L.box.w, L.box.h);
        gl.uniform2f(U.pivot, pivot[0], pivot[1]);
        gl.uniform3f(U.rot, rot[0], rot[1], rot[2]);
        gl.uniform2f(U.off, off[0], off[1]);
        gl.uniform4f(U.hang, hang[0], hang[1], hang[2], hang[3]);
        gl.uniform1f(U.cut, L.mesh ? 0.02 : 0);
        const face = L.kind === 'headC';
        gl.uniform1f(U.blink, face ? p.blink : 0);
        gl.uniform1f(U.wink, face ? p.wink : 0);
        if (L.mesh) gl.enable(gl.DEPTH_TEST);
        else gl.disable(gl.DEPTH_TEST);
        gl.depthMask(L.mesh);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, L.tex);
        const attr = (b: WebGLBuffer, l: number, size: number) => {
          gl.bindBuffer(gl.ARRAY_BUFFER, b);
          gl.enableVertexAttribArray(l);
          gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
        };
        attr(L.bufs[0], loc.pos, 2);
        attr(L.bufs[1], loc.z, 1);
        attr(L.bufs[2], loc.w, 1);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, L.ib);
        gl.drawElements(gl.TRIANGLES, L.count, gl.UNSIGNED_SHORT, 0);
      }
    },
    resize(w, h) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', onLost);
      for (const L of layers) {
        L.bufs.forEach((b) => gl.deleteBuffer(b));
        gl.deleteBuffer(L.ib);
        gl.deleteTexture(L.tex);
      }
      gl.deleteTexture(eyes);
      gl.deleteProgram(prog);
    },
  };
}
