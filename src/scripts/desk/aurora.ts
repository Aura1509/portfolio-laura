/*
  The wallpaper: a northern-lights sky drawn by one fragment shader on a half-size canvas
  (the light is soft, so half the pixels look the same and cost a quarter). Three curtains
  wander across the sky with bright lower rims and rays fading upward; `a` colors the rims,
  `b` the tops. The page eases the colors toward the section on screen and the project in
  front of the carousel. With reduced motion it draws one still frame per change.
*/

export type Aurora = {
  setPalette: (a: string, b: string) => void;
  setShift: (v: number) => void;
  destroy: () => void;
};

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uA;
uniform vec3 uB;
uniform float uShift;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}
// one curtain: a thin bright lower edge that folds slowly across the sky, a glow rising
// from it in fine rays, brighter in some stretches than others; green at the edge, b above
vec3 curtain(vec2 p, float t, float base, float amp, float freq, float seed) {
  float edge = base + amp * (fbm(vec2(p.x * freq + seed, t * 0.06 + seed)) - 0.5) + 0.04 * sin(p.x * 2.3 + t * 0.15 + seed);
  float d = p.y - edge;
  float along = smoothstep(0.28, 0.72, fbm(vec2(p.x * 1.4 + seed * 2.0, t * 0.04 + seed)));
  float rays = fbm(vec2(p.x * 15.0 + seed * 5.0 + t * 0.2, p.y * 0.5 - t * 0.05));
  rays = mix(0.45, 1.3, smoothstep(0.32, 0.78, rays));
  float rim = exp(-d * d * 520.0);
  float body = smoothstep(-0.004, 0.025, d) * exp(-max(d, 0.0) * 6.5);
  float k = (rim * 1.05 + body * 0.75 * rays) * (0.25 + 0.95 * along);
  return mix(uA, uB, smoothstep(0.0, 0.24, d)) * k;
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y + uShift);
  float t = uTime;
  vec3 col = mix(vec3(0.010, 0.020, 0.048), vec3(0.022, 0.052, 0.085), pow(1.0 - uv.y, 2.2));
  col += curtain(p, t, 0.6, 0.36, 0.38, 0.0) * 0.95;
  col += curtain(p + vec2(4.0, 0.0), t * 0.85, 0.78, 0.26, 0.62, 7.3) * 0.5;
  col += curtain(p + vec2(9.0, 0.0), t * 1.1, 0.44, 0.22, 0.5, 13.1) * 0.32;
  col += uA * 0.035 * smoothstep(0.55, 0.0, uv.y);
  vec2 q = uv - 0.5;
  col *= 1.0 - 0.5 * dot(q, q);
  gl_FragColor = vec4(col, 1.0);
}
`;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

export function mountAurora(canvas: HTMLCanvasElement, opts: { reduced: boolean; a: string; b: string }): Aurora | null {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  try {
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
  } catch (err) {
    console.warn('The aurora could not start; the painted one stays.', err);
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uA = gl.getUniformLocation(prog, 'uA');
  const uB = gl.getUniformLocation(prog, 'uB');
  const uShift = gl.getUniformLocation(prog, 'uShift');

  const cur = { a: hex(opts.a), b: hex(opts.b), shift: 0 };
  const goal = { a: hex(opts.a), b: hex(opts.b), shift: 0 };
  const SCALE = 0.5;
  const resize = () => {
    const w = Math.max(2, Math.round(innerWidth * SCALE));
    const h = Math.max(2, Math.round(innerHeight * SCALE));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
    dirty = true;
  };
  let dirty = true;
  const draw = (t: number) => {
    gl.uniform1f(uTime, t);
    gl.uniform3fv(uA, cur.a);
    gl.uniform3fv(uB, cur.b);
    gl.uniform1f(uShift, cur.shift);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0;
  let last = 0;
  let clock = 37;
  const ease = (from: number[], to: number[], k: number) => {
    let moved = 0;
    for (let i = 0; i < from.length; i++) {
      const d = to[i] - from[i];
      from[i] += d * k;
      moved += Math.abs(d);
    }
    return moved;
  };
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016;
    // about forty frames a second is plenty for light this slow
    if (last && now - last < 24) return;
    last = now;
    const k = 1 - Math.exp(-dt * 1.8);
    const moved = ease(cur.a, goal.a, k) + ease(cur.b, goal.b, k);
    cur.shift += (goal.shift - cur.shift) * (1 - Math.exp(-dt * 3));
    if (opts.reduced) {
      if (!dirty && moved < 0.002 && Math.abs(goal.shift - cur.shift) < 0.0005) return;
      dirty = false;
      draw(clock);
      return;
    }
    clock += dt;
    draw(clock);
  };
  resize();
  addEventListener('resize', resize);
  raf = requestAnimationFrame(tick);

  return {
    setPalette(a, b) {
      goal.a = hex(a);
      goal.b = hex(b);
    },
    setShift(v) {
      goal.shift = v;
    },
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
    },
  };
}
