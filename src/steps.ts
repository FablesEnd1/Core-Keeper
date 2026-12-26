// What your feet (and a mount's) sound like and kick up, by the tile on top
// [decompiled: PlayerController.UpdateOnTileEffects, StepSFX, StepVFX; Cattle.UpdateFX; data: each animal's stepWithCooldowns]
import type { Sfx } from "./soundsData";
export type Under = "slime" | "glass" | "wood" | "grass" | "moss" | "chrysalis" | "stone" | "flesh" | "sand" | "beach" | "oasis" | "clay" | "mold" | "dirt" | "metal" | "roses" | "meadow" | "scrap" | "other";
const FLOOR = 64, BRIDGE = 65, GROUND = 46, SLIME = 132, COVER = 134, LOOSE = 77;
const GROUNDS: Record<number, Under> = { 0: "dirt", 1: "stone", 72: "stone", 6: "flesh", 8: "grass", 13: "grass", 9: "mold", 10: "beach", 11: "clay", 12: "sand", 26: "sand", 71: "sand", 74: "sand", 35: "meadow", 66: "oasis", 75: "moss" };
const ROSES = 32, METAL = [30, 73];
// type and tileset of the top tile
export function underFoot(type: number, ts: number): Under {
  if (type === SLIME) return "slime";
  if (type === COVER) return ts === 0 ? "chrysalis" : ts === 71 ? "scrap" : ts === 1 || ts === 8 || ts === 24 || ts === 26 ? "moss" : "other";
  if (type === FLOOR || type === BRIDGE) return ts === 34 || (ts >= 41 && ts <= 52) ? "glass" : ts === 5 ? "wood" : ts === 7 ? "stone" : type === BRIDGE && METAL.includes(ts) ? "metal" : "other";
  if (type === LOOSE) return ts === ROSES ? "roses" : "other";
  return type === GROUND ? GROUNDS[ts] ?? "other" : "other";
}
// [sound, how much of the step's own loudness; null: always full]
export const STEP_SOUNDS: Record<Under, [string, number | null][]> = {
  slime: [["stepSlime", 1]], glass: [["footstepGlass", null]], wood: [["stepWood1", 0.6], ["stepWood2", 0.6]], grass: [["stepGrass", 1.4]], moss: [["footstepMossSfx", 1]],
  chrysalis: [["stepChrys1", 0.6], ["stepChrys2", 0.6], ["stepWood2", 0.36]], stone: [["footstepStone", 1]], flesh: [["stepFlesh", 0.6]], sand: [["stepSand", 1]], beach: [["stepSand", 1]], oasis: [["stepSand", 1]],
  clay: [["stepClay", 0.5]], mold: [["stepClay", 0.5]], dirt: [["stepDirt", 1]], metal: [["footstepMetalSfx", 1]], roses: [["stepRoses", 1.4]], meadow: [["footstepMeadow", null]], scrap: [["footstepScrapSfx", 1]], other: [["stepOther", 1]],
};
// the ones that play a plain file: its pitch and how much that varies
const one = (file: string, pitch: number, dev: number): Sfx => [0, 0, [[[file, 1, pitch, dev]]]];
export const STEP_SFX: Record<string, Sfx> = {
  stepSlime: one("slimeFootstep.ogg", 1.15, 0.3), stepWood1: one("chestclose.ogg", 1.2, 0.15), stepWood2: one("shoop.ogg", 0.75, 0.3), stepGrass: one("Footstep_Grass.ogg", 1, 0.13), stepRoses: one("Footstep_Grass.ogg", 1, 0.2),
  stepChrys1: one("woodenDestructable.ogg", 1.8, 0.2), stepChrys2: one("nom1.ogg", 1.6, 0.3), stepFlesh: one("Footstep_Larva.ogg", 1, 0.15), stepSand: one("Footstep_Sand.ogg", 1, 0.17),
  stepClay: one("Footstep_Clay.ogg", 1, 0.1), stepDirt: one("Footstep_Dirt.ogg", 1, 0.14), stepOther: one("shoop.ogg", 0.75, 0.22),
};
// how loud one step is: 0.1 to 0.19
export const stepLoud = (r = Math.random()) => 0.1 + r * 0.09;
export const stepSounds = (u: Under, loud: number, mul = 1): [string, number][] => STEP_SOUNDS[u].map(([s, m]) => [s, m === null ? mul : loud * m * mul]);
// a mount's gait: two steps, the second with a sound of its own; its other steps sound like the ground, a bit lower
export const HOOVES = { gaps: [[0.28, 0.35], [0.15, 0.22]], own: "cowMountStep2Sfx", loud: 0.9 };
export const PUFF_OF: Record<Under, string> = {
  slime: "Slime", glass: "", wood: "Dirt", grass: "Grass", moss: "Grass", chrysalis: "Dirt", stone: "Stone", flesh: "Blood", sand: "Sand", beach: "Beach", oasis: "Oasis", clay: "Clay", mold: "Dirt", dirt: "Dirt",
  metal: "Dirt", roses: "Rose", meadow: "Sand", scrap: "Dirt", other: "Dirt",
};
