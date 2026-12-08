import { PALETTE_KINDS } from "./config";

// ---------- Character palettes, read at runtime from the player's own game files ----------
// The game colors the character by palette swap [data: Data/SourceColorDataBlock,
// ReplacementColorCollectionDataBlock and ReplacementColorDataBlock/*Colors]: each layer's art is
// drawn in a fixed set of "source" colors, and a chosen palette gives the color that replaces each
// source color. A collection lists that kind's palettes in the order the game offers them.

export type PaletteKind = (typeof PALETTE_KINDS)[number];
// addresses[i] is the data address ("low/high") of options[i], as a save file refers to it
export type PaletteSet = { source: number[]; options: number[][]; addresses: string[] };
export type Palettes = Partial<Record<PaletteKind, PaletteSet>>;

// the "colors:" list: consecutive "- {r: .., g: .., b: ..}" lines
const colorsOf = (text: string): number[] => {
  const lines = (text.split(/\n  colors:\s*\n/)[1] ?? "").split("\n");
  const out: number[] = [];
  for (const l of lines) {
    const m = /^\s+- \{r: ([\d.eE-]+), g: ([\d.eE-]+), b: ([\d.eE-]+)/.exec(l);
    if (!m) break;
    out.push((Math.round(Number(m[1]) * 255) << 16) | (Math.round(Number(m[2]) * 255) << 8) | Math.round(Number(m[3]) * 255));
  }
  return out;
};
const addressOf = (text: string) => {
  const m = /\n  m_address:\s*\n\s+m_low: (-?\d+)\s*\n\s+m_high: (-?\d+)/.exec(text);
  return m ? `${m[1]}/${m[2]}` : null;
};

export function loadPalettes(assets: Record<string, ArrayBuffer>): Palettes {
  const text = (n: string) => (assets[n] ? new TextDecoder().decode(assets[n]) : null);
  // every palette file, by its data address
  const byAddress = new Map<string, number[]>();
  for (const name of Object.keys(assets)) {
    if (!/ReplacementColor\w*\.asset$/.test(name) || /ReplacementColors\.asset$/.test(name)) continue;
    const t = text(name)!;
    const a = addressOf(t);
    if (a) byAddress.set(a, colorsOf(t));
  }
  const out: Palettes = {};
  for (const kind of PALETTE_KINDS) {
    const src = text(`${kind}SourceColor.asset`), col = text(`${kind}ReplacementColors.asset`);
    if (!src || !col) continue;
    const options: number[][] = [], addresses: string[] = [];
    for (const m of col.matchAll(/m_dataBlockRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)\s*\n\s+m_high: (-?\d+)/g)) {
      const p = byAddress.get(`${m[1]}/${m[2]}`);
      if (p) { options.push(p); addresses.push(`${m[1]}/${m[2]}`); }
    }
    out[kind] = { source: colorsOf(src), options, addresses };
  }
  return out;
}

// Replace each source color with the palette's color at the same index (exact match, with a
// one-step tolerance for rounding); other pixels stay as they are
export function swapPalette(src: HTMLCanvasElement, from: number[], to: number[]): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  if (!from.length || !to.length) return c;
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const fr = from.map((v) => [(v >> 16) & 255, (v >> 8) & 255, v & 255]);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    for (let k = 0; k < fr.length && k < to.length; k++) {
      const f = fr[k];
      if (Math.abs(d[i] - f[0]) <= 1 && Math.abs(d[i + 1] - f[1]) <= 1 && Math.abs(d[i + 2] - f[2]) <= 1) {
        d[i] = (to[k] >> 16) & 255;
        d[i + 1] = (to[k] >> 8) & 255;
        d[i + 2] = to[k] & 255;
        break;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
