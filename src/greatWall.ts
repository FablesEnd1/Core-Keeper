// The Great Wall: the ring of unbreakable wall between the first three biomes and the rest of the world, and the Core
// that must be awake before it can be lowered.
// [data: TileTypeMapping greatWallFlag -> tile type 74, tileset Extras; tileset_extras.asset layers 37 (top), 38 (faces);
// decompiled: TheGreatWallSystem, TheGreatWallAnimationSystem, PlayerController, TheCore]

export const WALL_SHEET = "hartcore_special_tileset.png";
// lowering takes 10 s; it shakes from 2 s on, dying down over the last second [decompiled: WALL_ANIMATION_TIME, PlayerController]
export const LOWER = { time: 10, shakeFrom: 2, reach: 1.5, near: 4, hintAfter: 2.5, hintWithin: 3 };
export const lowerShake = (t: number) => (t > LOWER.shakeFrom && t < LOWER.time ? Math.min(1, LOWER.time - t) * 1.5 : 0);
// how much of it still stands: it sinks from the moment the shaking starts [data: Player.prefab, the lowering's height curve, level
// keys at 0.2 and 1; approximation: the game's goes 4 tiles down, ours the 2 you can see, so it is level with the ground at the end]
export const lowerLeft = (t: number) => { const u = Math.max(0, Math.min(1, (t / LOWER.time - 0.2) / 0.8)); return 1 - u * u * (3 - 2 * u); };
// how much dust it throws up [data: its particle curve, level keys 0 at 0.2, 1 at 0.3, 0 at 0.75]
export const lowerSmoke = (t: number) => {
  const k = t / LOWER.time, s = (a: number) => { const u = Math.max(0, Math.min(1, a)); return u * u * (3 - 2 * u); };
  return k < 0.3 ? s((k - 0.2) / 0.1) : 1 - s((k - 0.3) / 0.45);
};
// how bright its rim is while it goes down [data: greatWallEmissiveCurve keys; approximation: straight lines between them]
const GLOW: [number, number][] = [[0, 0], [0.1, 2], [0.273, 0.929], [0.371, 0.996], [0.7, 0], [1, 0]];
export function lowerGlow(t: number): number {
  const k = Math.max(0, Math.min(1, t / LOWER.time));
  for (let i = 1; i < GLOW.length; i++)
    if (k <= GLOW[i][0]) { const [a, va] = GLOW[i - 1], [b, vb] = GLOW[i]; return va + ((vb - va) * (k - a)) / (b - a); }
  return 0;
}
// how bright it is as you come close: pow((4 - distance) / 4, 1.8) x 0.4 [decompiled]
export const nearGlow = (d: number) => Math.pow(Math.max(0, Math.min(1, (LOWER.near - d) / LOWER.near)), 1.8) * 0.4;

// Its top: a piece of the master sheet (its west and north edge there) by which of its four sides join on to more of it, added up
// (E 1, S 4, W 16, N 64) [data: tileset_extras layer 37's adaptativeSpriteLookupTable; it doesn't look at the corners]
const TOP: Record<number, [number, number]> = {
  0: [64, 288], 1: [96, 224], 4: [112, 208], 5: [16, 208], 16: [144, 224], 17: [128, 224], 20: [48, 208], 21: [32, 208],
  64: [112, 256], 65: [16, 240], 68: [112, 240], 69: [16, 224], 80: [48, 240], 81: [32, 240], 84: [48, 224], 85: [32, 224],
};
export const topPiece = (mask: number): [number, number] => TOP[mask & 85];
// where the glow of a piece's rim is, from the piece [data: hartcore_special_tileset.png]
export const GLOW_AT = [176, -192];
// Its front: three sorts of 16 x 80 px at (192, 192), of which the 32 px above the ground show [data: layer 38: offset y -3,
// heightStretch 4, so it goes from three tiles under the ground to two above it]
export const FACE = { x: 192, y: 192, w: 16, h: 32, n: 3 };

// ===== What the Core says =====
// [data: TheCore coreSpeechStrings (9) and greatWallHintStrings (2); the words here are our own]
export const CORE_WAKES = [
  "You have woken us...",
  "We have not met one like you before.",
  "People built great things here once. Now they are gone.",
  "How long did we sleep?",
  "We wonder...",
  "There is something we need from you.",
  "Go past the Great Wall. The old shrines of the titans are there.",
  "They will lead you to the titans. Bring back their souls.",
  "With that power, all this can be made whole.",
];
export const CORE_HINTS = ["The titan of the sky lives beyond the Great Wall.", "Go to the Great Wall and put your hand on it."];
// long lines broken to fit
export function wrapText(s: string, max = 34): string {
  const out: string[] = [];
  let l = "";
  for (const w of s.split(" ")) { if (l && l.length + 1 + w.length > max) { out.push(l); l = w; } else l = l ? `${l} ${w}` : w; }
  if (l) out.push(l);
  return out.join("\n");
}
