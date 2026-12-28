// What floats over the title picture: blue dust and the streaks that rise from the Core
// [data: Background_TITLE.prefab TitleDust and CoreParticles, their numbers as tools/extract-particles.cjs reads them]
import { colorAt } from "./particles";
import { MENU_SPRITES } from "./menuLayout";
import { type DrawItem, PPU, type Res, SCREEN_H, SCREEN_W } from "./menuUI";

type Grad = Parameters<typeof colorAt>[0];
type Speck = { x: number; y: number; age: number; life: number; r: number; vx: number; h: number };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

const DUST = {
  x: 1.45, y: 1.41, w: 28, h: 14, rate: 12, max: 125, life: [4, 7], order: 4276,
  color: { m: 2, a: [0.0157, 0.3669, 0.5843, 1], b: [0.2311, 0.5234, 1, 0.5098] } as Grad,
  fade: { m: 1, ga: { c: [0, 0.4953, 0.5174, 1, 0.4529, 0.3066, 0.4487, 1, 0.7559, 0.2406, 0.948, 1, 1, 0.2689, 0.3196, 1], a: [0, 0.5176, 0.5529, 0.3294, 1, 0], fixed: 0 } } as Grad,
};
const CORE = {
  x: 7.2625, y: -1.775, r: 5.8, flat: 0.2, rate: 4, life: [2, 3], h: [0.2, 0.4], order: 1,
  fade: { m: 1, ga: { c: [0.0853, 0.4953, 0.9617, 1, 0.4088, 0.1368, 0.616, 1, 1, 0, 0.0045, 0.2925], a: [0, 0, 0.0941, 1, 1, 0], fixed: 0 } } as Grad,
};

const dust: Speck[] = [], core: Speck[] = [];
let last = -1, dustDue = 0, coreDue = 0;
const newDust = (age = 0): Speck => ({ x: DUST.x + rnd(-0.5, 0.5) * DUST.w, y: DUST.y + rnd(-0.5, 0.5) * DUST.h, age, life: rnd(DUST.life[0], DUST.life[1]), r: Math.random(), vx: 0, h: 0 });
const newCore = (age = 0): Speck => {
  const a = Math.random() * Math.PI;
  return { x: CORE.x + Math.cos(a) * CORE.r, y: CORE.y - Math.sin(a) * CORE.r * CORE.flat, age, life: rnd(CORE.life[0], CORE.life[1]), r: Math.random(), vx: rnd(0, 3.2), h: rnd(CORE.h[0], CORE.h[1]) };
};

function step(dt: number) {
  for (dustDue += dt * DUST.rate; dustDue >= 1; dustDue--) if (dust.length < DUST.max) dust.push(newDust());
  for (coreDue += dt * CORE.rate; coreDue >= 1; coreDue--) core.push(newCore());
  for (const p of dust) {
    p.age += dt;
    // [approximation: slow waves for Unity's noise, half a unit a second at most]
    const q = p.r * 40 + p.age * 0.6;
    p.x += Math.sin(q + p.y * 0.5) * 0.35 * dt; p.y += Math.cos(q * 0.8 + p.x * 0.5) * 0.35 * dt;
  }
  for (const p of core) { p.age += dt; const k = p.age / p.life; p.x += p.vx * k * dt; p.y += k * dt; }
  for (const list of [dust, core]) for (let i = list.length - 1; i >= 0; i--) if (list[i].age >= list[i].life) list.splice(i, 1);
}

// t: seconds. It was already going when the title came up (prewarm)
export function drawTitleDust(items: DrawItem[], t: number) {
  if (last < 0) {
    for (let i = 0; i < 66; i++) dust.push(newDust(Math.random() * 4));
    for (let i = 0; i < 10; i++) core.push(newCore(Math.random() * 2));
  } else step(Math.min(0.1, Math.max(0, t - last)));
  last = t;
  const at = (p: Speck) => [Math.round(SCREEN_W / 2 + p.x * PPU), Math.round(SCREEN_H / 2 - p.y * PPU)];
  const css = (c: number[], a: number) => `rgba(${c.slice(0, 3).map((v) => Math.round(Math.min(1, v) * 255)).join()},${Math.min(1, a).toFixed(3)})`;
  // each speck is one game pixel [data: TitleDust.mat _PixelSize 1]
  items.push({ o: DUST.order, seq: -1, f: (ctx) => {
    for (const p of dust) {
      const a = colorAt(DUST.color, 0, p.r), b = colorAt(DUST.fade, p.age / p.life, p.r), [x, y] = at(p);
      ctx.fillStyle = css([a[0] * b[0], a[1] * b[1], a[2] * b[2]], a[3] * b[3]); ctx.fillRect(x, y, 1, 1);
    }
  } });
  // [approximation: plain bars, narrowing as they appear, for its soft streak picture]
  items.push({ o: CORE.order, seq: -1, f: (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const p of core) {
      const c = colorAt(CORE.fade, p.age / p.life, p.r), [x, y] = at(p), h = Math.max(1, Math.round(p.h * PPU));
      ctx.fillStyle = css(c, c[3] * 0.5882); ctx.fillRect(x, y - h, 2, h);
    }
    ctx.restore();
  } });
}
export const titleSpecks = () => [dust.length, core.length];

// The blue glow level with the chosen option, streaming in from the left: a flare whose bright middle lies 8 units off the screen, so it is
// strongest at the left edge and thins out over the option [data: Background_TITLE Button Highlighter / Glow: FlareElements2_0, scale
// 5.42 x 0.36, 23 units left of the middle, its colour; disassembled: Amplify/Additive: 2 x picture x colour x min(1, 2 x alpha)^2, added,
// in linear light; decompiled: TitleBackground.Update]. Its sparks end before the edge of a 16:9 screen, so they are left out
const GLOW = { sprite: "FlareElements2_0", x: -22.99, w: 5.42 * 16, h: 0.36 * 16, color: [0.1765, 0.4039, 1] };
export const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const toScreen = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
export const glowAt = (grey: number, alpha: number, c: number) => toScreen(2 * toLinear(grey) * toLinear(c) * Math.min(1, 2 * alpha) ** 2);
const glowPics: (HTMLCanvasElement | null | undefined)[] = [];
// soft: with black beside the picture the glow fades in over 40 pixels instead of starting at a hard edge [ours]
function glowOf(res: Res, soft: boolean) {
  const n = soft ? 1 : 0;
  if (glowPics[n] !== undefined) return glowPics[n];
  const s = MENU_SPRITES[GLOW.sprite], src = s?.tex ? res.tex.get(s.tex) : undefined;
  if (!s || !src?.width) return (glowPics[n] = null);
  const [rx, ry, rw, rh] = s.r, out = document.createElement("canvas"), g = out.getContext("2d")!;
  out.width = rw; out.height = rh;
  g.drawImage(src, rx, src.height - ry - rh, rw, rh, 0, 0, rw, rh);
  const d = g.getImageData(0, 0, rw, rh), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const a = p[i + 3] / 255, rgb = GLOW.color.map((c) => glowAt(p[i] / 255, a, c)), top = Math.max(...rgb);
    for (let j = 0; j < 3; j++) p[i + j] = top ? (rgb[j] / top) * 255 : 0;
    const x = SCREEN_W / 2 + (GLOW.x + (((i / 4) % rw) / rw - 0.5) * GLOW.w) * PPU; // where it comes on the screen
    p[i + 3] = top * 255 * (soft ? Math.max(0, Math.min(1, x / 40)) : 1);
  }
  g.putImageData(d, 0, 0);
  return (glowPics[n] = out);
}
export function drawOptionGlow(items: DrawItem[], res: Res, y: number) {
  items.push({ o: 0, seq: 1e6, f: (ctx) => {
    const pic = glowOf(res, ctx.canvas.getBoundingClientRect().left > 2);
    if (!pic) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(pic, SCREEN_W / 2 + (GLOW.x - GLOW.w / 2) * PPU, y - (GLOW.h / 2) * PPU, GLOW.w * PPU, GLOW.h * PPU);
    ctx.restore();
  } });
}
