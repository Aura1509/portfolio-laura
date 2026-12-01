/** a 2D transform in layer pixels, as canvas setTransform takes it: x' = a x + c y + e, y' = b x + d y + f */
export type Affine = [number, number, number, number, number, number];

/** mul(m, n) applies n first, then m */
export const mul = (m: Affine, n: Affine): Affine => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
export const move = (x: number, y: number): Affine => [1, 0, 0, 1, x, y];
export const turn = (a: number): Affine => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0];
export const about = (x: number, y: number, m: Affine) => mul(mul(move(x, y), m), move(-x, -y));
