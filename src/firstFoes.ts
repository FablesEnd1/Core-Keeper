// ---------- The animations of the four creatures this edition began with ----------
// The others are read by tools/extract-creatures.cjs; these have their own turn in game.ts [data: SpriteAsset larva, slimeBlob_orange and
// shrooman, SpriteAssetSkin slimeBlob_red: frame counts, speeds, held frames, pivots, what follows]
import type { CreatureAnim } from "./creaturesData";

const flat = (name: string, file: string, frames: number, fps: number, loop: boolean, pivot: [number, number], more: Partial<CreatureAnim> = {}): CreatureAnim => ({ name, frames, fps, loop, down: { file, pivot }, ...more });
const larva = (name: string, frames: number, fps: number, loop: boolean, more: Partial<CreatureAnim> = {}): CreatureAnim => {
  const at = (way: string) => ({ file: `larva_${name}${way}.png`, pivot: [0.5, 0.5] as [number, number] });
  return { name, frames, fps, loop, down: at(""), side: at("_side"), up: at("_up"), ...more };
};
const slime = (colour: string, on: [number, number], air: [number, number]): CreatureAnim[] => [
  flat("idle", `slimeBlob_${colour}_idle.png`, 10, 10, true, on),
  flat("move", `slimeBlob_${colour}_move.png`, 10, 10, true, on),
  flat("jump", `slimeBlob_${colour}_jump.png`, 12, 12, false, air, { hold: [0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0], exit: "idle" }),
];

/** off: how far below its spot the pivot is drawn, in pixels, which keeps them standing where they always stood here [ours] */
export const FIRST_FOES: Record<string, { off: number; anims: CreatureAnim[] }> = {
  larva: { off: -3.2, anims: [larva("idle", 1, 10, true), larva("move", 4, 8, true, { exit: "idle" }), larva("attack", 4, 10, false, { hold: [0, 0, 1, 0], exit: "idle" })] },
  slime: { off: 2.6, anims: slime("orange", [0.5, 0], [0.5, 0]) },
  redslime: { off: 0.6, anims: slime("red", [0.47826087, 0.16666667], [0.5, 0.13793103]) },
  shrooman: { off: 3.4, anims: [
    flat("idle", "shrooman_idle.png", 6, 10, true, [0.5294118, 0], { hold: [0, 0, 3, 0, 0, 3] }),
    flat("move", "shrooman_move.png", 9, 8, true, [0.5263158, 0]),
    flat("chargeAnticipation", "shrooman_chargeAnticipation.png", 7, 12, false, [0.5555556, 0], { hold: [0, 0, 0, 0, 1, 0, 4], exit: "charge" }),
    flat("charge", "shrooman_charge.png", 7, 18, true, [0.5263158, 0], { ev: { 0: ["footstep"], 4: ["footstep"] } }),
    flat("collide", "shrooman_collide.png", 9, 12, false, [0.5555556, 0], { hold: [0, 0, 0, 0, 0, 0, 2, 1, 0], ev: { 4: ["footstep"] }, exit: "idle" }),
  ] },
};
/** what they need, and can do without: an older pick of the game's files doesn't have them */
export const FIRST_FILES = [...new Set(Object.values(FIRST_FOES).flatMap((f) => f.anims).flatMap((a) => [a.down, a.side, a.up]).flatMap((s) => (s ? [s.file] : [])))];
