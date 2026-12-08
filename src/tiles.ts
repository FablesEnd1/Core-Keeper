import { Rectangle, Texture } from "pixi.js";
import { bitmapOf } from "./assets";

// ---------- Autotiling: work out which tile fits which neighbors from the art itself ----------
// Each 16x16 tile is checked for "feature" pixels along its 4 edges and 4 corners.
// For floor sheets a feature is a dark border pixel; for wall sheets it is any non-black pixel.
export type SigTable = Map<string, number[]>;

export function tileSignature(feat: Uint8Array, tx: number, ty: number, sheetW: number): string {
  const E = 4;
  const frac = (x0: number, y0: number, x1: number, y1: number) => {
    let n = 0, t = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        n += feat[(ty * 16 + y) * sheetW + tx * 16 + x];
        t++;
      }
    return n / t;
  };
  const th = 0.4;
  const n = frac(E, 0, 16 - E, E) > th;
  const s = frac(E, 16 - E, 16 - E, 16) > th;
  const w = frac(0, E, E, 16 - E) > th;
  const e = frac(16 - E, E, 16, 16 - E) > th;
  const ne = frac(16 - E, 0, 16, E) > th && !n && !e;
  const se = frac(16 - E, 16 - E, 16, 16) > th && !s && !e;
  const sw = frac(0, 16 - E, E, 16) > th && !s && !w;
  const nw = frac(0, 0, E, E) > th && !n && !w;
  return [n, e, s, w, ne, se, sw, nw].map((v) => (v ? "1" : "0")).join("");
}

export function analyzeSheet(canvas: HTMLCanvasElement, kind: "ground" | "wall"): SigTable {
  const W = canvas.width, H = canvas.height;
  const data = canvas.getContext("2d")!.getImageData(0, 0, W, H).data;
  const lum = new Float32Array(W * H);
  const lums: number[] = [];
  for (let i = 0; i < W * H; i++) {
    lum[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    if (data[i * 4 + 3] > 0) lums.push(lum[i]);
  }
  lums.sort((a, b) => a - b);
  const median = lums[Math.floor(lums.length / 2)] ?? 128;
  const feat = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) feat[i] = kind === "ground" ? (lum[i] < median * 0.9 ? 1 : 0) : lum[i] > 45 ? 1 : 0;

  const table: SigTable = new Map();
  const cols = Math.floor(W / 16), rows = Math.floor(H / 16);
  for (let ty = 0; ty < rows; ty++)
    for (let tx = 0; tx < cols; tx++) {
      // the sheets contain flat gray filler cells (not tiles): leave them out so they are never
      // picked (they showed up as gray boxes on top of walls). Black roof cells are kept.
      let opaque = 0, flatGray = 0;
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const i = (ty * 16 + y) * W + tx * 16 + x;
          if (data[i * 4 + 3] < 128) continue;
          opaque++;
          const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
          if (Math.max(r, g, b) - Math.min(r, g, b) < 14 && lum[i] > 90) flatGray++;
        }
      if (opaque > 200 && flatGray > opaque * 0.8) continue;
      const key = tileSignature(feat, tx, ty, W);
      const list = table.get(key);
      if (list) list.push(ty * cols + tx);
      else table.set(key, [ty * cols + tx]);
    }
  return table;
}

export type TileSet = {
  ground: Texture[];
  wall: Texture[];
  gSig: SigTable;
  wSig: SigTable;
  cache: Map<string, number[]>;
};

export function sliceSheet(canvas: HTMLCanvasElement): Texture[] {
  const base = Texture.from(canvas);
  base.source.scaleMode = "nearest";
  const out: Texture[] = [];
  const cols = Math.floor(canvas.width / 16), rows = Math.floor(canvas.height / 16);
  for (let ty = 0; ty < rows; ty++)
    for (let tx = 0; tx < cols; tx++)
      out.push(new Texture({ source: base.source, frame: new Rectangle(tx * 16, ty * 16, 16, 16) }));
  return out;
}

export async function buildTileSet(assets: Record<string, ArrayBuffer>, name: string): Promise<TileSet> {
  const g = await bitmapOf(assets[`tileset_${name}_ground.png`]);
  const w = await bitmapOf(assets[`tileset_${name}_wall.png`]);
  return {
    ground: sliceSheet(g),
    wall: sliceSheet(w),
    gSig: analyzeSheet(g, "ground"),
    wSig: analyzeSheet(w, "wall"),
    cache: new Map(),
  };
}

export function pickTile(set: TileSet, kind: "ground" | "wall", want: number[], h: number): number {
  const table = kind === "ground" ? set.gSig : set.wSig;
  const key = want.join("");
  const ck = kind + key;
  let list = set.cache.get(ck);
  if (!list) {
    list = table.get(key);
    if (!list) {
      let bestD = 1e9;
      for (const [k, v] of table) {
        let d = 0;
        for (let i = 0; i < 8; i++) if (want[i] !== (k.charCodeAt(i) - 48 ? 1 : 0)) d += i < 4 ? 3 : 1;
        if (d < bestD) {
          bestD = d;
          list = v;
        }
      }
    }
    set.cache.set(ck, list ?? [0]);
  }
  const l = list ?? [0];
  return l[Math.floor(h * l.length) % l.length];
}
