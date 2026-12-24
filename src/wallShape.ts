// Why the game's walls aren't straight: its wall and ground shaders push every tile corner in or out by up to 2 px
// [decompiled: the vertex shaders of Amplify/Wall, Amplify/TopWall and Amplify/Ground, DXBC from the installed game,
// disassembled]. For a corner at world (x, z), with n = simplex noise at (x, z) * 0.5, from -0.5 to 0.5:
//   x moves by n cut down to whole 1/16 tiles, z by n itself, both kept within 0.125 tile.
// The same n moves both, so corners slide along one diagonal. A corner touching a tile marked in _IgnoreVertexOffsetTex
// (man-made walls, floors, chests, ...; see noShiftData.ts) stays where it is.

const mod289 = (x: number) => x - Math.floor(x / 289) * 289;
const permute = (x: number) => mod289((x * 34 + 1) * x);

/** 2D simplex noise (the usual webgl-noise snoise, which the shader contains), halved: about -0.5 to 0.5. */
export function halfNoise(x: number, y: number): number {
  const C = 0.211324865405187, F = 0.366025403784439;
  const s = (x + y) * F;
  let ix = Math.floor(x + s), iy = Math.floor(y + s);
  const t = (ix + iy) * C;
  const x0 = x - ix + t, y0 = y - iy + t;
  const ox = x0 > y0 ? 1 : 0, oy = 1 - ox;
  const px = [x0, x0 + C - ox, x0 - 0.577350269189626], py = [y0, y0 + C - oy, y0 - 0.577350269189626];
  ix = mod289(ix); iy = mod289(iy);
  const p = [permute(permute(iy) + ix), permute(permute(iy + oy) + ix + ox), permute(permute(iy + 1) + ix + 1)];
  let sum = 0;
  for (let k = 0; k < 3; k++) {
    let m = Math.max(0.5 - px[k] * px[k] - py[k] * py[k], 0);
    m *= m; m *= m;
    const f = p[k] * 0.024390243902439, g = 2 * (f - Math.floor(f)) - 1;
    const h = Math.abs(g) - 0.5, a = g - Math.floor(g + 0.5);
    sum += m * (1.79284291400159 - 0.85373472095314 * (a * a + h * h)) * (a * px[k] + h * py[k]);
  }
  return 65 * sum;
}

/**
 * How many pixels a wall's top corner at (vx, vy) that touches a hive wall is raised after t seconds: the hive breathes
 * [disassembled: the same vertex shaders, where _IgnoreVertexOffsetTex's blue is set; data: WallHiveBlock]. It rises by
 * (simplex noise at ((x, -z) + height + 0.2 t) * 0.5, from 0 to 1) x 0.25 tile x height, and the height here is 1.
 */
export function hivePulse(vx: number, vy: number, t: number): number {
  const u = 1 + t * 0.2;
  return Math.round(4 * (halfNoise((vx - 0.5 + u) * 0.5, (0.5 - vy - u) * 0.5) + 0.5));
}

/**
 * How far the tile corner at (vx, vy) moves, in pixels [right, down]. (vx, vy) is in tiles with the tile (tx, ty) covering
 * tx..tx+1 and ty..ty+1 and rows growing southward; the game's tile centres are on whole numbers and its z grows north.
 * `still` tells whether a tile is marked to keep its corners straight.
 */
export function cornerShift(vx: number, vy: number, still: (tx: number, ty: number) => boolean): [number, number] {
  for (const x of [Math.floor(vx - 0.5), Math.floor(vx + 0.5)]) for (const y of [Math.floor(vy - 0.5), Math.floor(vy + 0.5)]) if (still(x, y)) return [0, 0];
  const n = halfNoise((vx - 0.5) * 0.5, (0.5 - vy) * 0.5) * 16;
  const lim = (v: number) => Math.max(-2, Math.min(2, v));
  // (the game draws at 16 pixels a tile, so the part that isn't cut there lands on whole pixels too)
  return [lim(Math.trunc(n)) || 0, -Math.round(lim(n)) || 0];
}
