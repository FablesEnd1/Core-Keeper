// The bar and the name over a boss [decompiled: HealthBar; data: HealthBar in each boss's prefab]: on its own body, not at the top of the screen
import type { Graphics } from "pixi.js";

/** x: tiles right of where it stands; up: tiles above (root y + z); w: pixels wide; full: also shown while unhurt; half: its health is two
 *  bars, one after the other; name: how strong its name is drawn */
export type BarSpec = { x: number; up: number; w: number; full?: boolean; half?: boolean; name: number; wrap: number };
const slime: BarSpec = { x: 0, up: 4, w: 60, name: 0.18, wrap: 5 };
const hydra: BarSpec = { ...slime, x: 0.5, up: 7.4375, full: true, name: 0.57, wrap: 6.7 };
export const BOSS_BARS: Record<string, BarSpec> = {
  glurch: slime,
  malugaz: { ...slime, half: true },
  omoroth: { ...slime, x: 0.5 },
  raakar: { ...slime, x: 0.5 },
  azeos: { ...slime, x: 0.5, up: 6, name: 0.5 },
  druidra: hydra, crydra: hydra, pyrdra: hydra,
  nimruza: { ...slime, up: 0.9575, w: 25, name: 1, wrap: 12 },
  sahabar: { ...slime, full: true, half: true, name: 1, wrap: 12 },
  commander: { ...slime, up: 4.955, full: true, half: true, name: 1, wrap: 12 },
};
export const barOf = (id: string) => BOSS_BARS[id] ?? slime;

/** How full the bar is, or null while it doesn't show [decompiled: HealthBar.UpdateHealthBar] */
export function barFill(hp: number, max: number, s: BarSpec, shielded = false): number | null {
  let v = hp / max;
  if (s.half) v = v > 0.5 ? (v - 0.5) / 0.5 : v / 0.5;
  if (!s.full && !shielded && v >= 1 && hp >= max) return null;
  return v <= 0 ? null : Math.min(1, v);
}

// the frame, pixel by pixel [data: boss_health_0, drawn at 0.4], and what fills it
const LIGHT = 0xd29a7c, WOOD = 0xb58047, DARK = 0x23281e, LOW = 0x39341f, FRAME = 0.404;
/** One bar around x, y (screen pixels), k screen pixels to the game's pixel */
export function drawBar(g: Graphics, x: number, y: number, w: number, k: number, fill: number, color: number) {
  const W = w + 2, l = Math.round(x - (W * k) / 2), t = Math.round(y - 2 * k);
  const px = (a: number, b: number, c: number, d: number, col: number, alpha = FRAME) => g.rect(l + a * k, t + b * k, c * k, d * k).fill({ color: col, alpha });
  px(0, 0, W, 1, LIGHT);
  px(0, 1, 1, 2, WOOD); px(W - 1, 1, 1, 2, WOOD);
  px(1, 1, w, 1, DARK); px(1, 2, w, 1, LOW);
  px(0, 3, 1, 1, LIGHT); px(W - 1, 3, 1, 1, LIGHT); px(1, 3, w, 1, WOOD);
  if (fill > 0) px(1, 1, w * fill, 2, color, 1);
}
/** its health, its health while a shield keeps it, and the shield */
export const BAR_COLOR = { health: 0xff3d3d, immune: 0x8e8e8e, armor: 0xe2ce2c };
