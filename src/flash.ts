// ---------- The quick flashes of a colour over a creature ----------
// [decompiled: Flashable, EntityMonoBehaviour.OnTakeDamage, UpdateHealEffect, FlashToDisplayAsMinionTarget, MushroomBrute.OnTakeDamage;
// data: the effects manager's curves; disassembled: SpriteObject/StandardCK: picture x (1 - amount) + colour x amount]
import { ColorMatrixFilter, type Container } from "pixi.js";

type Rgb = readonly [number, number, number];
type Curve = readonly [t: number, v: number, slope: number][];
/** c: its colour, a: how solid that is, curve: how strong it is from its start (0) to its end (1) */
export type FlashLook = { c: Rgb; a: number; curve: Curve };
const FADE: Curve = [[0, 1, -1], [1, 0, -1]]; // [decompiled: FlashLinearNoCurve]
export const FLASHES = {
  soft: { c: [1, 1, 1], a: 1, curve: [[0, 0, 0], [1, 0.33, 1.0429139]] }, // [data: simpleFlashCurve]
  bright: { c: [1, 1, 1], a: 1, curve: [[0, 0, 0], [1, 0.8, 2.6538053]] }, // [data: brightFlashCurve]
  hit: { c: [1, 0, 0], a: 1, curve: FADE },
  barrier: { c: [0, 1, 1], a: 1, curve: FADE },
  bomb: { c: [0.8490566, 0.0040049935, 0.0040049935], a: 1, curve: FADE }, // [data: Bomb / SmallBomb / LargeBomb.prefab customFlashColor]
  shell: { c: [1, 0.92156863, 0.015686275], a: 0.25, curve: FADE }, // the big mushroom while nothing gets through
  heal: { c: [0, 1, 0], a: 1, curve: [[0, 0, 0], [0.6, 0.2, 0], [1, 0, 0]] }, // [data: healCurve]
  target: { c: [0, 0.5686275, 1], a: 0.7019608, curve: [[0, 0.8, -1.7216768], [0.46135753, 0, 0.035380464], [1, 0, 0.07346945]] }, // [data: minionTargetFlash*]
} satisfies Record<string, FlashLook>;
export type FlashName = keyof typeof FLASHES;
export const FLASH_TIME = { hit: 0.15, heal: 0.4, target: 0.6 }; // seconds

/** A curve of keys with the same slope on both sides of each */
export function curveAt(k: Curve, t: number): number {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    const [t1, v1, m1] = k[i], [t0, v0, m0] = k[i - 1];
    if (t > t1) continue;
    const d = t1 - t0, u = (t - t0) / d, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * d * m0 + (3 * u2 - 2 * u3) * v1 + (u3 - u2) * d * m1;
  }
  return k[k.length - 1][1];
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toScreen = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
/** What each colour is multiplied by, and what is added. The game mixes in linear light, this works on screen colours: it is right for
 * black-to-white's middle and close elsewhere [approximation] */
export function flashMix(look: FlashLook, u: number): { mul: number; add: Rgb } {
  const n = Math.min(1, Math.max(0, curveAt(look.curve, u))), a = look.a * n, mul = (1 - a) ** (1 / 2.2), mid = toLinear(0.5) * (1 - a);
  const add = look.c.map((c) => toScreen(Math.min(1, mid + toLinear(c * n) * a)) - 0.5 * mul);
  return { mul, add: [add[0], add[1], add[2]] };
}

const on = new WeakMap<Container, ColorMatrixFilter>();
/** Shows a flash on a sprite, u: how far through it is, 0 to 1; from 1 on it is over */
export function showFlash(s: Container, name: FlashName, u: number) {
  let f = on.get(s);
  if (u >= 1) { if (f) { on.delete(s); s.filters = []; f.destroy(); } return; }
  if (!f) { f = new ColorMatrixFilter(); on.set(s, f); s.filters = [f]; }
  const { mul: m, add } = flashMix(FLASHES[name], u);
  f.matrix = [m, 0, 0, 0, add[0], 0, m, 0, 0, add[1], 0, 0, m, 0, add[2], 0, 0, 0, 1, 0];
}
/** The red one of a hit; left: the seconds it still has */
export const showHit = (s: Container, left: number) => showFlash(s, "hit", left > 0 ? 1 - left / FLASH_TIME.hit : 1);
