import { bitmapOf } from "./assets";
import { FONTS } from "./config";
import { type BitFont, loadFont, textWidth } from "./font";
import { MENU_LAYOUT, MENU_SPRITES, type MenuNode } from "./menuLayout";

// ---------- Draws the game's menu prefabs (see menuLayout.ts) on a 2D canvas ----------
// The game's UI camera shows 30 x 16.875 units at 16 pixels a unit: a 480x270 screen
// [data: menu backgrounds' size 30 x 16.875; sprites' pixelsToUnits 16]. Everything is drawn in
// those game pixels, scaled up by a whole number.
export const SCREEN_W = 480, SCREEN_H = 270, PPU = 16;

// font faces by the game's FontFace value [data: PugTextStyle.cs FontFace; TextManager font refs]
export const FACE: Record<number, string> = {
  16777344: "tiny", 16777232: "small", 67108880: "boldSmall", 16777264: "thinMedium",
  67108912: "boldMedium", 67108896: "boldLarge", 67108928: "boldHuge", 134217744: "boldMedium",
};

export type Res = { tex: Map<string, HTMLCanvasElement>; fonts: Map<string, BitFont> };

export async function loadMenuRes(assets: Record<string, ArrayBuffer>): Promise<Res> {
  const tex = new Map<string, HTMLCanvasElement>();
  const names = new Set(Object.values(MENU_SPRITES).map((s) => s.tex).filter((t): t is string => !!t));
  await Promise.all([...names].map(async (n) => {
    if (assets[n]) tex.set(n, await bitmapOf(assets[n]).catch(() => document.createElement("canvas")));
  }));
  const fonts = new Map<string, BitFont>();
  await Promise.all(Object.entries(FONTS).map(async ([k, [a, s]]) => {
    const f = await loadFont(assets, a, s).catch(() => null);
    if (f) fonts.set(k, f);
  }));
  return { tex, fonts };
}

// A copy of one prefab's nodes that a screen can change (texts, what is shown, positions)
export class View {
  n: MenuNode[];
  kids: number[][];
  roots: number[] = [];
  box: ([number, number, number, number] | undefined)[] = []; // drawn bounds in game pixels
  str: (string | undefined)[] = []; // text overrides
  tint: (number[] | undefined)[] = []; // color overrides (text or sprite)
  constructor(src: string | MenuNode[]) {
    const list = typeof src === "string" ? MENU_LAYOUT[src] : src;
    this.n = list.map((x) => structuredClone(x));
    this.kids = this.n.map(() => []);
    this.n.forEach((x, i) => (x.p >= 0 ? this.kids[x.p].push(i) : this.roots.push(i)));
  }
  // a node by its names from a start node (default: the roots), e.g. "Title/Title bigtext"
  at(path: string, from = -1): number {
    let cur = from;
    for (const name of path.split("/")) {
      const list = cur < 0 ? this.roots : this.kids[cur];
      const hit = list.find((i) => this.n[i].n === name) ?? this.find(name, cur);
      if (hit === undefined || hit < 0) return -1;
      cur = hit;
    }
    return cur;
  }
  // first node with this name anywhere under a node
  find(name: string, from = -1): number {
    const stack = [...(from < 0 ? this.roots : this.kids[from])];
    while (stack.length) {
      const i = stack.shift()!;
      if (this.n[i].n === name) return i;
      stack.push(...this.kids[i]);
    }
    return -1;
  }
  show(i: number, on: boolean) { if (i >= 0) { if (on) delete this.n[i].off; else this.n[i].off = 1; } }
  shown(i: number) { return i >= 0 && !this.n[i].off; }
  text(i: number, s: string) { if (i >= 0) this.str[i] = s; }
  // a subtree as its own list (the node becomes the root, at the origin)
  subtree(i: number): MenuNode[] {
    const out: MenuNode[] = [];
    const map = new Map<number, number>();
    const walk = (j: number) => {
      const c = structuredClone(this.n[j]);
      c.p = j === i ? -1 : map.get(this.n[j].p)!;
      if (j === i) { c.x = 0; c.y = 0; delete c.off; }
      map.set(j, out.length);
      out.push(c);
      for (const k of this.kids[j]) walk(k);
    };
    walk(i);
    return out;
  }
  // is a game-pixel point inside node i's drawn box (or any of its children's)?
  hit(i: number, x: number, y: number, pad = 0): boolean {
    const b = this.bounds(i);
    return !!b && x >= b[0] - pad && x < b[2] + pad && y >= b[1] - pad && y < b[3] + pad;
  }
  bounds(i: number): [number, number, number, number] | undefined {
    if (i < 0 || !this.shown(i)) return undefined;
    let b = this.box[i] ? ([...this.box[i]!] as [number, number, number, number]) : undefined;
    for (const k of this.kids[i]) {
      const c = this.bounds(k);
      if (!c) continue;
      b = b ? [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[2]), Math.max(b[3], c[3])] : c;
    }
    return b;
  }
}

export type DrawItem = { o: number; seq: number; f: (ctx: CanvasRenderingContext2D) => void };
let seq = 0;

const tintCache = new Map<string, HTMLCanvasElement>();
// a sprite's pixels multiplied by a color (the alpha is applied when drawing)
function tinted(res: Res, name: string, c: number[] | undefined): HTMLCanvasElement | null {
  const s = MENU_SPRITES[name];
  const src = s?.tex ? res.tex.get(s.tex) : undefined;
  if (!s || !src || !src.width) return null;
  const key = `${name}|${c ? c.slice(0, 3).join(",") : ""}`;
  let out = tintCache.get(key);
  if (out) return out;
  const [rx, ry, rw, rh] = s.r;
  out = document.createElement("canvas");
  out.width = Math.max(1, rw);
  out.height = Math.max(1, rh);
  const ctx = out.getContext("2d")!;
  // Unity rects count y from the bottom of the texture
  ctx.drawImage(src, rx, src.height - ry - rh, rw, rh, 0, 0, rw, rh);
  if (c && (c[0] !== 1 || c[1] !== 1 || c[2] !== 1)) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = `rgb(${c[0] * 255},${c[1] * 255},${c[2] * 255})`;
    ctx.fillRect(0, 0, rw, rh);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(src, rx, src.height - ry - rh, rw, rh, 0, 0, rw, rh);
  }
  tintCache.set(key, out);
  return out;
}

const glyphCache = new Map<string, HTMLCanvasElement>();
function tintedSheet(f: BitFont, face: string, c: number[]): HTMLCanvasElement {
  const key = `${face}|${c.slice(0, 3).join(",")}`;
  let out = glyphCache.get(key);
  if (out) return out;
  out = document.createElement("canvas");
  out.width = f.sheet.width;
  out.height = f.sheet.height;
  const ctx = out.getContext("2d")!;
  ctx.drawImage(f.sheet, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = `rgb(${c[0] * 255},${c[1] * 255},${c[2] * 255})`;
  ctx.fillRect(0, 0, out.width, out.height);
  glyphCache.set(key, out);
  return out;
}

// split text into lines no wider than maxW pixels (0 = no limit), at spaces
export function wrap(f: BitFont, s: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of s.split("\n")) {
    if (!maxW) { out.push(para); continue; }
    let line = "";
    for (const word of para.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && textWidth(f, next) > maxW) { out.push(line); line = word; } else line = next;
    }
    out.push(line);
  }
  return out;
}

// height of a text block in units, like PugText.dimensions.size.y
export function textHeight(res: Res, fontFace: number, s: string, maxWUnits = 0): number {
  const f = res.fonts.get(FACE[fontFace] ?? "boldMedium");
  if (!f) return 0;
  const n = wrap(f, s, maxWUnits * PPU).length;
  return (n * (f.h + f.lineSpacing) - f.lineSpacing) / PPU;
}

export function capitalize(s: string, cap: number) {
  return cap === 2 ? s.toUpperCase() : cap === 1 ? s.toLowerCase() : s;
}

// The letters of the chosen option hop one after the other: text in one of these colours does [decompiled: PugTextEffectMenuOption,
// BOUNCE_INTENSITY 0.1875 units, BOUNCE_SPEED -10, half a radian from letter to letter]
export const HOPPING = new WeakSet<number[]>();
export const hopOf = (i: number, t: number) => Math.round(0.1875 * PPU * Math.abs(Math.sin(-10 * t + 0.5 * i)));

// Draw one line or block of text in game pixels. ha: 0 left, 1 center, 2 right (of x);
// va: 0 top, 1 center, 2 bottom (of y). Returns the drawn box.
export function drawTextPx(ctx: CanvasRenderingContext2D, res: Res, face: string, s: string, x: number, y: number,
  ha: number, va: number, color: number[], maxW = 0, from = 0, to = Infinity): [number, number, number, number] | undefined { // from-to: only those letters
  const f = res.fonts.get(face) ?? res.fonts.get("boldMedium");
  if (!f) return undefined;
  const lines = wrap(f, s, maxW);
  const lineH = f.h + f.lineSpacing;
  const totalH = lines.length * lineH - f.lineSpacing;
  let top = Math.round(va === 1 ? y - totalH / 2 : va === 2 ? y - totalH : y);
  const sheet = tintedSheet(f, face, color);
  ctx.globalAlpha = color[3] ?? 1;
  let box: [number, number, number, number] | undefined, at = -1;
  const hops = HOPPING.has(color), now = performance.now() / 1000; let nth = 0;
  for (const line of lines) {
    const w = textWidth(f, line);
    let cx = Math.round(ha === 1 ? x - w / 2 : ha === 2 ? x - w : x);
    const x0 = cx;
    for (const ch of line) {
      const g = f.glyphs.get(ch);
      at++;
      if (!g) { cx += ch === " " ? f.space : 0; continue; }
      if (at >= from && at < to) ctx.drawImage(g.src ?? sheet, g.x, g.y, g.w, g.gh, cx, hops ? top - hopOf(nth, now) : top, g.w, g.gh);
      nth++;
      cx += g.w + f.spacing;
    }
    const b: [number, number, number, number] = [x0, top, x0 + w, top + f.h];
    box = box ? [Math.min(box[0], b[0]), box[1], Math.max(box[2], b[2]), b[3]] : b;
    top += lineH;
    at++; // the space the line was cut at
  }
  ctx.globalAlpha = 1;
  return box;
}

export type DrawOpts = {
  ox?: number; oy?: number; // offset in units
  clip?: [number, number]; // keep only what lies between these two screen y's (game pixels)
  extra?: (i: number, wx: number, wy: number, sx: number, sy: number, items: DrawItem[]) => void; // custom content per node
};

// Collect the draw calls for a view (sorted and run by the caller with others)
export function drawView(items: DrawItem[], res: Res, v: View, opts: DrawOpts = {}) {
  v.box = [];
  const clip = opts.clip;
  const visit = (i: number, px: number, py: number, psx: number, psy: number) => {
    const n = v.n[i];
    if (n.off) return;
    const wx = px + n.x * psx, wy = py + n.y * psy;
    const sx = psx * (n.sx ?? 1), sy = psy * (n.sy ?? 1);
    const cx = SCREEN_W / 2 + wx * PPU, cy = SCREEN_H / 2 - wy * PPU;
    const sr = n.sr;
    if (sr && !sr.off && sr.s) {
      const s = MENU_SPRITES[sr.s];
      const c = v.tint[i] ?? sr.c;
      const img = s ? tinted(res, sr.s, c) : null;
      if (s && img) {
        const k = PPU / (s.ppu ?? PPU);
        const sliced = !!sr.m;
        const w = sliced ? (sr.w ?? 1) * PPU * Math.abs(sx) : s.r[2] * k * Math.abs(sx);
        const h = sliced ? (sr.h ?? 1) * PPU * Math.abs(sy) : s.r[3] * k * Math.abs(sy);
        const left = Math.round(cx - s.pv[0] * w), top = Math.round(cy - (1 - s.pv[1]) * h);
        const W = Math.round(w), H = Math.round(h);
        const box: [number, number, number, number] = [left, top, left + W, top + H];
        if (!clip || (box[3] > clip[0] && box[1] < clip[1])) {
          v.box[i] = box;
          const alpha = c?.[3] ?? 1;
          const flip = !!sr.fx;
          items.push({ o: sr.o, seq: seq++, f: (ctx) => {
            ctx.save();
            if (clip) { ctx.beginPath(); ctx.rect(0, clip[0], SCREEN_W, clip[1] - clip[0]); ctx.clip(); }
            ctx.globalAlpha = alpha;
            if (flip) { ctx.translate(left * 2 + W, 0); ctx.scale(-1, 1); }
            if (sliced && s.b) nineSlice(ctx, img, s.b, left, top, W, H);
            else ctx.drawImage(img, 0, 0, img.width, img.height, left, top, W, H);
            ctx.restore();
          } });
        }
      }
    }
    const t = n.t;
    if (t && !t.off && !t.hid) {
      const raw = v.str[i] ?? t.en ?? (t.loc ? "" : t.k);
      const s = capitalize(raw, t.cap);
      const color = v.tint[i] ?? t.c ?? [1, 1, 1, 1];
      const face = FACE[t.f] ?? "boldMedium";
      if (s.trim() && (!clip || (cy > clip[0] - 8 && cy < clip[1] + 8))) {
        items.push({ o: t.o, seq: seq++, f: (ctx) => {
          ctx.save();
          if (clip) { ctx.beginPath(); ctx.rect(0, clip[0], SCREEN_W, clip[1] - clip[0]); ctx.clip(); }
          v.box[i] = drawTextPx(ctx, res, face, s, cx, cy, t.ha, t.va, color, (t.mw ?? 0) * PPU);
          ctx.restore();
        } });
      }
    }
    opts.extra?.(i, wx, wy, sx, sy, items);
    for (const k of v.kids[i]) visit(k, wx, wy, sx, sy);
  };
  for (const r of v.roots) visit(r, opts.ox ?? 0, opts.oy ?? 0, 1, 1);
}

// Draw a sliced sprite: the corners keep their size, the edges and middle stretch
// [Unity SpriteDrawMode.Sliced; border = left, bottom, right, top in pixels]
function nineSlice(ctx: CanvasRenderingContext2D, img: HTMLCanvasElement, b: number[], x: number, y: number, w: number, h: number) {
  const [l, bo, r, t] = b;
  const sw = img.width, sh = img.height;
  const L = Math.min(l, w / 2), R = Math.min(r, w / 2), T = Math.min(t, h / 2), B = Math.min(bo, h / 2);
  const cols: [number, number, number, number][] = [[0, l, x, L], [l, sw - l - r, x + L, w - L - R], [sw - r, r, x + w - R, R]];
  const rows: [number, number, number, number][] = [[0, t, y, T], [t, sh - t - bo, y + T, h - T - B], [sh - bo, bo, y + h - B, B]];
  for (const [sx, sW, dx, dW] of cols) for (const [sy, sH, dy, dH] of rows)
    if (sW > 0 && sH > 0 && dW > 0 && dH > 0) ctx.drawImage(img, sx, sy, sW, sH, dx, dy, dW, dH);
}

// run collected draw calls in the game's sorting order (then tree order)
export function flush(ctx: CanvasRenderingContext2D, items: DrawItem[]) {
  items.sort((a, b) => a.o - b.o || a.seq - b.seq);
  for (const it of items) it.f(ctx);
  items.length = 0;
}
