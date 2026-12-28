import { Graphics, Rectangle, Texture } from "pixi.js";
import { bitmapOf } from "./assets";

// ---------- The game's own pixel fonts, read at runtime from the player's files ----------
// Each font is a data file (MonoBehaviour/FontXX.asset: cell size, spacing and one rectangle per
// glyph, measured from the bottom of the texture) plus its glyph sheet (Texture2D/rrsXX.png).
// Glyph i belongs to character i of the font's character set: either the font's own custom set,
// or the game's default Latin set, where the printable ASCII characters sit at their own codes.

export type BitFont = {
  // src: the glyph's own sheet when it was borrowed from another font (the button-font fallback)
  glyphs: Map<string, { tex: Texture; w: number; x: number; y: number; gh: number; src?: HTMLCanvasElement }>;
  sheet: HTMLCanvasElement;
  h: number; // glyph height in pixels
  spacing: number; // pixels between glyphs
  space: number; // width of a space
  lineSpacing: number;
};

export function parseFont(text: string, sheet: HTMLCanvasElement): BitFont {
  const num = (k: string, d = 0) => {
    const m = text.match(new RegExp("^\\s*" + k + ": (-?[\\d.]+)", "m"));
    return m ? Number(m[1]) : d;
  };
  const dims = text.match(/charDims: \{x: (\d+), y: (\d+)\}/);
  const cellH = dims ? Number(dims[2]) : 12;
  // the custom character set, when the font has one (written as a quoted YAML string)
  // (single-quoted, double-quoted with escapes, or a plain unquoted string to the end of the line)
  const cs = text.match(/_customCharset: '((?:[^']|'')*)'/);
  const cd = cs ? null : text.match(/_customCharset: "((?:[^"\\]|\\.)*)"/);
  const cp = cs || cd ? null : text.match(/_customCharset: ([^\r\n]+)/);
  const custom = cs ? cs[1].replace(/''/g, "'")
    : cd ? (JSON.parse(`"${cd[1].replace(/\\x([0-9a-fA-F]{2})/g, "\\u00$1")}"`) as string)
    : cp && cp[1].trim() ? cp[1] : null;
  const base = Texture.from(sheet);
  base.source.scaleMode = "nearest";
  const H = sheet.height;
  const glyphs: BitFont["glyphs"] = new Map();
  let i = 0;
  for (const m of text.matchAll(/m_XMin: (-?\d+)\s+m_YMin: (-?\d+)\s+m_Width: (\d+)\s+m_Height: (\d+)/g)) {
    const [x, yMin, w, h] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
    const ch = custom !== null ? custom[i] : i >= 33 && i <= 126 ? String.fromCharCode(i) : undefined;
    i++;
    if (!ch || ch === " " || w <= 0 || h <= 0 || glyphs.has(ch)) continue;
    const top = H - yMin - h;
    if (top < 0 || x + w > sheet.width) continue;
    glyphs.set(ch, { tex: new Texture({ source: base.source, frame: new Rectangle(x, top, w, h) }), w, x, y: top, gh: h });
  }
  return { glyphs, sheet, h: cellH, spacing: num("charSpacing", 1), space: num("spaceWidth", 4), lineSpacing: num("lineSpacing", 0) };
}

export async function loadFont(assets: Record<string, ArrayBuffer>, assetFile: string, sheetFile: string): Promise<BitFont | null> {
  if (!assets[assetFile] || !assets[sheetFile]) return null;
  const text = new TextDecoder().decode(assets[assetFile]);
  return parseFont(text, await bitmapOf(assets[sheetFile]));
}

// Draw a texture into a Graphics with a tint and an opacity (Pixi reads a texture's opacity from
// the current fill style, so it is set around the call)
export function texA(g: Graphics, tex: Texture, color: number, alpha: number, x: number, y: number, w: number, h: number) {
  g.setFillStyle({ color: 0xffffff, alpha }); // (also at 1: an earlier fill's opacity stays set)
  g.texture(tex, color, x, y, w, h);
  g.setFillStyle({ color: 0xffffff, alpha: 1 });
}

// width of one line of text in font pixels
export function textWidth(f: BitFont, s: string): number {
  let w = 0;
  for (const ch of s) {
    const g = f.glyphs.get(ch);
    w += g ? g.w + f.spacing : ch === " " ? f.space : 0;
  }
  return Math.max(0, w - f.spacing);
}

// Render one line of text to its own canvas (for HTML screens such as the title menu), tinted to
// a CSS color, at whole-pixel scale k.
export function textCanvas(f: BitFont, s: string, k: number, color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, textWidth(f, s) * k);
  c.height = f.h * k;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  let x = 0;
  for (const ch of s) {
    const g = f.glyphs.get(ch);
    if (!g) { x += ch === " " ? f.space * k : 0; continue; }
    ctx.drawImage(g.src ?? f.sheet, g.x, g.y, g.w, g.gh, x, 0, g.w * k, g.gh * k);
    x += (g.w + f.spacing) * k;
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  c.style.imageRendering = "pixelated";
  return c;
}

// Draw text into a Graphics at whole-pixel scale k. ax/ay pick the anchor (0 = left/top, 1 =
// right/bottom). outline draws the text one pixel out in each direction in that color first, like
// the game's outlined text style. Lines are split on "\n".
export function drawText(g: Graphics, f: BitFont, s: string, x: number, y: number, k: number, color = 0xffffff,
  ax = 0, ay = 0, outline: number | null = null, alpha = 1, sit = false) {
  const tall = sit ? f.glyphs.get("A")?.tex.height ?? 99 : 99; // sit: a controller's sign, taller than a letter, sits in the middle of the line instead of hanging below it
  const lines = s.split("\n");
  const lineH = (f.h + f.lineSpacing) * k;
  const totalH = lines.length * lineH;
  let cy = Math.round(y - ay * totalH);
  for (const line of lines) {
    let cx = Math.round(x - ax * textWidth(f, line) * k);
    for (const ch of line) {
      const gl = f.glyphs.get(ch);
      if (!gl) { cx += ch === " " ? f.space * k : 0; continue; }
      const w = gl.w * k, h = gl.tex.height * k;
      if (outline !== null)
        for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]])
          texA(g, gl.tex, outline, alpha, cx + ox * k, cy + oy * k, w, h);
      texA(g, gl.tex, color, alpha, cx, gl.tex.height > tall ? cy - Math.round((gl.tex.height - tall) / 2) * k : cy, w, h);
      cx += (gl.w + f.spacing) * k;
    }
    cy += lineH;
  }
}
