// What floats over the title picture: blue dust and the streaks that rise from the Core
// [data: Background_TITLE.prefab TitleDust and CoreParticles, their numbers as tools/extract-particles.cjs reads them]
import { colorAt } from "./particles";
import { type DrawItem, PPU, SCREEN_H, SCREEN_W } from "./menuUI";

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

// the blue light level with the chosen option, coming in from the left and flickering [data: Background_TITLE Button Highlighter: its
// Glow's colour, 6 units high, its middle 23 units left of the picture's; its light from 80 to 120; decompiled: TitleBackground.Update;
// approximation: a soft band instead of the flare's picture, whose sparks start outside a 16:9 screen, so they are left out]
export function drawOptionGlow(items: DrawItem[], t: number, y: number) {
  const flick = 1 + 0.2 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1), high = 6 * PPU;
  items.push({ o: 0, seq: 1e6, f: (ctx) => {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const rows = 24;
    for (let i = 0; i < rows; i++) {
      const v = ((i + 0.5) / rows) * 2 - 1, a = 0.34 * flick * (1 - v * v) ** 3, g = ctx.createLinearGradient(0, 0, SCREEN_W, 0);
      g.addColorStop(0, "rgba(45,103,255,0)"); g.addColorStop(0.07, `rgba(45,103,255,${a})`); g.addColorStop(0.5, `rgba(45,103,255,${a * 0.55})`); g.addColorStop(1, "rgba(45,103,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, Math.round(y - high / 2 + (i * high) / rows), SCREEN_W, Math.ceil(high / rows));
    }
    ctx.restore();
  } });
}
