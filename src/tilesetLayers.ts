// The game's own adaptive-tile lookup tables, read at runtime from the player's
// Data/TilesetLayerDefinitionDataBlock/tileset_main.asset.
// [decompiled: PugTilemap.Quads.QuadGeneratorExtensions.ResolveQuad] For an adaptive layer the game
// builds an 8-bit mask of which neighbors hold the layer's target tile (E=1, SE=2, S=4, SW=8, W=16,
// NW=32, N=64, NE=128; S is screen-down), ANDs it with the layer's available direction bits, and
// looks up generatedTextureAdaptativeSpriteLookupTable[state]: sublistStart/sublistLength give, per
// mask, a list of sprite rects (UVs into the layer's own sheet, e.g. tileset_Dirt_ground.png) and a
// random byte picks one of them.
import { Rectangle, Texture } from "pixi.js";

export type LayerLut = {
  name: number; // LayerName
  dataTile: number;
  targetTile: number;
  full: boolean; // generateFullAdaptiveTexture
  bits: number; // available direction bits for state 0
  rects: { x: number; y: number; w: number; h: number }[]; // UV space, y from the bottom
  start: number[];
  len: number[];
  all?: { x: number; y: number; w: number; h: number }[]; // allSpriteUVs of state 0
};
// a layer whose tiles don't look at their neighbours: any of its sprites, by the tile's variant byte [data: meshFillType 1]
export const simpleLayer = (l: LayerLut | undefined): LayerLut | null => (l?.all?.length ? { ...l, bits: 0, rects: l.all, start: [0], len: [l.all.length] } : null);

function hexInts(s: string): number[] {
  const out: number[] = [];
  for (let k = 0; k + 8 <= s.length; k += 8) {
    const b = (i: number) => parseInt(s.substr(k + i * 2, 2), 16);
    out.push((b(0) | (b(1) << 8) | (b(2) << 16) | (b(3) << 24)) >> 0);
  }
  return out;
}

export function parseTilesetLayers(text: string): Map<number, LayerLut> {
  const lines = text.split(/\r?\n/);
  const out = new Map<number, LayerLut>();
  let cur: LayerLut | null = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("  - layerName:")) {
      cur = { name: +l.slice(14), dataTile: 0, targetTile: 0, full: false, bits: 0, rects: [], start: [], len: [] };
      out.set(cur.name, cur);
      continue;
    }
    if (!cur || !l.startsWith("    ") || l[4] === " " || l[4] === "-") continue;
    const c = l.indexOf(":");
    const key = l.slice(4, c), val = l.slice(c + 1).trim();
    // layers with generateFullAdaptiveTexture use the generated table (cells of the layer's own sheet);
    // the others (wall faces, ore, cracks...) use adaptativeSpriteLookupTable into the tileset's master
    // sheet, e.g. dirt_tileset.png [decompiled: ResolveQuad, isUsingFullAdaptiveTexture]
    const prefix = cur.full ? "generatedTextureAdaptative" : "adaptative";
    if (key === "dataTile") cur.dataTile = +val;
    else if (key === "targetTile") cur.targetTile = +val;
    else if (key === "generateFullAdaptiveTexture") cur.full = val === "1";
    else if (key === prefix + "DirBitsAvailable") cur.bits = val ? parseInt(val.slice(0, 2), 16) : 0;
    else if (key === "allSpriteUVs") {
      const all: LayerLut["rects"] = [];
      for (let j = i + 2; j < lines.length && !lines[j].startsWith("    - ") && lines[j].startsWith("      "); j++) {
        const m = /^(x|y|width|height): (.*)$/.exec(lines[j].trim());
        if (!m) continue;
        if (m[1] === "x") all.push({ x: +m[2], y: 0, w: 0, h: 0 });
        else if (all.length) all[all.length - 1][m[1] === "y" ? "y" : m[1] === "width" ? "w" : "h"] = +m[2];
      }
      cur.all = all;
    }
    else if (key === prefix + "SpriteLookupTable") {
      // first entry (state 0): its allSpriteCoords list, then sublistStart / sublistLength
      let j = i + 1;
      let r: { x: number; y: number; w: number; h: number } | null = null;
      for (; j < lines.length; j++) {
        const t = lines[j].trim();
        if (t.startsWith("sublistStart:")) break;
        const m = /^(?:- )?(x|y|width|height): (.*)$/.exec(t);
        if (!m) continue;
        if (m[1] === "x") { r = { x: +m[2], y: 0, w: 0, h: 0 }; cur.rects.push(r); }
        else if (r) { if (m[1] === "y") r.y = +m[2]; else if (m[1] === "width") r.w = +m[2]; else r.h = +m[2]; }
      }
      cur.start = hexInts(lines[j].split(":")[1].trim());
      cur.len = hexInts(lines[j + 1].split(":")[1].trim());
      i = j + 1;
    }
  }
  return out;
}

// neighbor offsets for each direction bit, in screen tiles (x right, y down)
export const DIRS: [number, number, number][] = [
  [1, 1, 0], [2, 1, 1], [4, 0, 1], [8, -1, 1], [16, -1, 0], [32, -1, -1], [64, 0, -1], [128, 1, -1],
];

export function maskOf(same: (dx: number, dy: number) => boolean): number {
  let m = 0;
  for (const [b, dx, dy] of DIRS) if (same(dx, dy)) m |= b;
  return m;
}

// Unity.Mathematics math.hash(int2): csum(asuint(v) * uint2(0x83B58237, 0x833E3E29)) + 0xA9D919BF
export function hashInt2(x: number, y: number): number {
  return (Math.imul(x, 0x83b58237) + Math.imul(y, 0x833e3e29) + 0xa9d919bf) >>> 0;
}
// [decompiled: PugMapLayer2 quad build] the variant byte for a tile: new Random(math.hash(position))
// .NextInt(0, 256). [Unity.Mathematics.Random, checked in the installed game's dll] the constructor
// advances the xorshift state once, NextState returns the current state before stepping, and
// NextInt(0, n) is (state * n) >> 32 - so this is the top byte of the hash after one xorshift step.
// position is the game's (x, z) = (tx, 1 - ty).
export function xorshift(s: number): number {
  s ^= s << 13;
  s ^= s >>> 17;
  s ^= s << 5;
  return s >>> 0;
}
export function quadRand(tx: number, ty: number): number {
  return xorshift(hashInt2(tx, 1 - ty)) >>> 24;
}

const texCache = new WeakMap<object, Map<number, Texture>>();
// the sprite for a neighbor mask from a layer sheet (rnd = the tile's variant byte, 0-255; see
// quadRand); null when the table has none [AdaptativeSpriteLookupTable.GetSpriteCoordsForDirCombination]
export function lutTexture(lut: LayerLut, sheet: Texture, mask: number, rnd: number): Texture | null {
  const m = mask & lut.bits;
  const n = lut.len[m] ?? 0;
  if (n <= 0) return null;
  const idx = lut.start[m] + (n === 1 ? 0 : rnd % n);
  let cache = texCache.get(sheet.source);
  if (!cache) texCache.set(sheet.source, (cache = new Map()));
  // several layers cut cells from the same master sheet, so the cache key includes the layer
  const ck = lut.name * 65536 + idx;
  let t = cache.get(ck);
  if (!t) {
    const r = lut.rects[idx];
    const W = sheet.source.width, H = sheet.source.height;
    const x = Math.floor(r.x * W + 0.01), y = Math.floor(H * (1 - r.y - r.h) + 0.01);
    t = new Texture({ source: sheet.source, frame: new Rectangle(x, y, Math.round(r.w * W), Math.round(r.h * H)) });
    cache.set(ck, t);
  }
  return t;
}
