// Glass walls, thick (tile 35) and thin (tile 40): how they look and how they colour light.
// [data: Data/TilesetLayerDefinitionDataBlock/tileset_glass.asset layers 3 / 4 (thick top and face), 51 / 52 (thin top and
// front), 50 / 53 (their shape in the light's colour map); every colour uses the same pictures]
import { Rectangle, Texture } from "pixi.js";
import { GLASS_COLORS, glassOf } from "./config";
import { DIRS, type LayerLut, lutTexture, maskOf, quadRand } from "./tilesetLayers";

const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(v, 1) ** (1 / 2.4) - 0.055);
const sat = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const t = sat(v); return t * t * (3 - 2 * t); };

type At = (dx: number, dy: number) => boolean;
// How a fence or thin wall joins up [decompiled: PugMapLayer2, ShouldUseFenceLikeAdaption]: to its own kind all round;
// with fewer than two of those on its sides it also leans on full walls: on every one when it stands alone, else on the
// one across from its only neighbour, or on a single wall round the corner
export function fenceLikeMask(own: At, wall: At): number {
  return leanMask(maskOf(own), wall);
}
export function leanMask(m: number, wall: At): number {
  let alone = 0, walls = 0, last = 0, across = false;
  const sides = DIRS.filter(([b]) => b & 0x55), dir = m & 0x55;
  for (const [b] of sides) if (m & b) alone++;
  if (alone >= 2) return m;
  for (const [b, dx, dy] of sides) {
    if (!wall(dx, dy)) continue;
    walls++;
    last = b;
    if (alone === 0) m |= b;
    else if (dir === (b > 8 ? b >> 4 : b << 4)) { m |= b; across = true; }
  }
  return alone === 1 && walls === 1 && !across ? m | last : m;
}

// The game's glass shader [Glass, disassembled] per pixel, all in linear light:
//   behind = what stands behind x colour; behind = mix(behind, light x (1 + (colour - 1) / 2), 0.075 x picture's alpha)
//   out = mix(behind, reflection + glint, F), F = 0.1 + 0.9 (1 - N.V)^2, N from the normal picture
// The camera looks down at 45 degrees. [approximation] We draw on the unlit scene in sRGB, so this is split into a picture
// that multiplies and one that is added, the second one worked out for a middling ground behind (and reflected in) the
// glass. The refraction (up to 8 px, in a moving pattern) is left out.
const GROUND = [0.39, 0.31, 0.25];
const V = [0, Math.SQRT1_2, -Math.SQRT1_2]; // toward the camera: x east, y up, z north
const fresnel = (n: number[]) => 0.1 + 0.9 * (1 - sat(n[0] * V[0] + n[1] * V[1] + n[2] * V[2])) ** 2;
// faint diagonal stripes of light fixed to the world, repeating every 26.67 tiles
const glint = (s: number) => {
  let y = 0;
  for (let k = 0, p = s; k < 5; k++, p *= 2) y += 0.5 * smooth((Math.sin(p * 0.235619) + 0.15) / 0.3);
  return 0.2 * smooth(Math.min(1, (y * 0.4) ** 2));
};
const picture = (w: number, h: number, px: (x: number, y: number) => number[]) => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!, d = g.createImageData(w, h);
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) d.data.set(px(x, y).map((v) => Math.round(sat(v) * 255)), k);
  g.putImageData(d, 0, 0);
  const t = Texture.from(cv);
  t.source.scaleMode = "nearest";
  return t;
};

export type GlassPart = { tex: Texture; y: number; blend: "multiply" | "add"; tint: number };
export type GlassArt = { parts: (id: number, tx: number, ty: number, tile: (dx: number, dy: number) => number, isWall: (t: number) => boolean) => GlassPart[] };

// wall / master: the thick tops' sheet and the template every other piece comes from, each with its normals
export function makeGlassArt(luts: Map<number, LayerLut>, wall: [HTMLCanvasElement, HTMLCanvasElement], master: [HTMLCanvasElement, HTMLCanvasElement]): GlassArt | null {
  const [top, face, thinTop, thinFront] = [3, 4, 51, 52].map((n) => luts.get(n));
  if (!top || !face || !thinTop || !thinFront) return null;
  type Sheet = { w: number; h: number; a: Uint8ClampedArray; n: Uint8ClampedArray; front: boolean; mul?: Texture; add: Texture[] };
  const sheet = ([pic, nrm]: [HTMLCanvasElement, HTMLCanvasElement], front: boolean): Sheet => ({ w: pic.width, h: pic.height, front, add: [],
    a: pic.getContext("2d")!.getImageData(0, 0, pic.width, pic.height).data, n: nrm.getContext("2d")!.getImageData(0, 0, pic.width, pic.height).data });
  const tops = sheet(wall, false), flat = sheet(master, false), fronts = sheet(master, true);
  // a pixel's picture alpha, reflectance and how far it faces away from straight up (only those reflect the scene)
  const pixel = (s: Sheet, x: number, y: number) => {
    const k = (y * s.w + x) * 4, nx = (s.n[k] / 255) * 2 - 1, ny = (s.n[k + 1] / 255) * 2 - 1, nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
    const n = s.front ? [nx, ny, -nz] : [nx, nz, ny];
    return { a: s.a[k + 3] / 255, f: fresnel(n) * smooth((n[1] + 0.707) * 1.414427), side: smooth((n[1] - 1) * -3.41297) };
  };
  const mulOf = (s: Sheet) => (s.mul ??= picture(s.w, s.h, (x, y) => {
    const p = pixel(s, x, y), v = toSrgb((1 - p.f) * (1 - 0.075 * p.a));
    return p.a < 0.01 ? [0, 0, 0, 0] : [v, v, v, 1];
  }));
  // what adding e to the ground seen through the glass (which lets through a share of it) comes to in sRGB
  const over = (c: number[], share: number, e: (i: number) => number) => [0, 1, 2].map((i) => {
    const b = GROUND[i] * toLin(c[i]) * share;
    return toSrgb(b + e(i)) - toSrgb(b);
  });
  const addOf = (s: Sheet, ci: number) => (s.add[ci] ??= picture(s.w, s.h, (x, y) => {
    const p = pixel(s, x, y), c = GLASS_COLORS[ci].tint;
    return p.a < 0.01 ? [0, 0, 0, 0] : [...over(c, (1 - p.f) * (1 - 0.075 * p.a), (i) => (1 - p.f) * 0.075 * p.a * (1 + (toLin(c[i]) - 1) / 2) + p.f * p.side * GROUND[i]), 1];
  }));
  // the stripes over a whole tile: on a top they run along x + y down the screen, on a face along x - y
  const PERIOD = 427, strips: Texture[] = [], cut = new Map<string, Texture>();
  const stripes = (ci: number, front: boolean, tx: number, ty: number) => {
    const at = Math.round((((front ? tx + 10.5 : tx + ty - 2) * 16) % PERIOD) + PERIOD) % PERIOD, key = `${ci},${front},${at}`;
    let t = cut.get(key);
    if (!t) {
      const k = ci * 2 + (front ? 1 : 0), F = fresnel(front ? [0, 0, -1] : [0, 1, 0]);
      const s = (strips[k] ??= picture(PERIOD + 16, 16, (x, y) => [...over(GLASS_COLORS[ci].tint, 1 - F, () => F * glint((front ? x - y : x + y + 1) / 16)), 1]));
      cut.set(key, (t = new Texture({ source: s.source, frame: new Rectangle(at, 0, 16, 16) })));
    }
    return t;
  };
  return {
    parts: (id, tx, ty, tile, isWall) => {
      const me = glassOf(id)!, rnd = quadRand(tx, ty), out: GlassPart[] = [], c = GLASS_COLORS[me.color].tint;
      const tint = c.reduce((v, x) => v * 256 + Math.round(x * 255), 0);
      const put = (s: Sheet, lut: LayerLut, mask: number, y: number) => {
        const m = lutTexture(lut, mulOf(s), mask, rnd), a = lutTexture(lut, addOf(s, me.color), mask, rnd);
        if (m && a) out.push({ tex: m, y, blend: "multiply", tint }, { tex: a, y, blend: "add", tint: 0xffffff });
      };
      const thick = (t: number) => isWall(t) || glassOf(t)?.thin === false;
      if (me.thin) {
        const m = thinMask(tile, isWall);
        // the front stands 0.375 of a tile in from the south side, the top lies a full tile up
        put(fronts, thinFront, m, -6);
        put(flat, thinTop, m, -16);
      } else {
        // [data: onlyAdaptToOwnTileset] pieces join only their own colour; no face against any wall to the south
        const same = maskOf((dx, dy) => tile(dx, dy) === id);
        if (!thick(tile(0, 1))) { put(fronts, face, same, 0); out.push({ tex: stripes(me.color, true, tx, ty), y: 0, blend: "add", tint: 0xffffff }); }
        put(tops, top, same, -16);
        out.push({ tex: stripes(me.color, false, tx, ty), y: -16, blend: "add", tint: 0xffffff });
      }
      return out;
    },
  };
}
export const thinMask = (tile: (dx: number, dy: number) => number, isWall: (t: number) => boolean) =>
  fenceLikeMask((dx, dy) => !!glassOf(tile(dx, dy))?.thin, (dx, dy) => { const t = tile(dx, dy); return isWall(t) || glassOf(t)?.thin === false; });

// A tile of the light's colour map: linear colour, and its shape (255 = the whole tile, else 1 + the sides a thin wall
// reaches: 1 east, 2 south, 4 west, 8 north) [data: <Colour>GlassColorShadowAmplify.mat _Color]
export function lightTile(id: number, tile: (dx: number, dy: number) => number, isWall: (t: number) => boolean): [number, number, number, number] {
  const g = glassOf(id)!, [r, gr, b] = GLASS_COLORS[g.color].light.map((v) => Math.round(toLin(v) * 255));
  if (!g.thin) return [r, gr, b, 255];
  const m = thinMask(tile, isWall);
  return [r, gr, b, 1 + (m & 1 ? 1 : 0) + (m & 4 ? 2 : 0) + (m & 16 ? 4 : 0) + (m & 64 ? 8 : 0)];
}
