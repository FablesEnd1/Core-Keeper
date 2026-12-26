// What lies on the ground and can be taken up and laid again: slime, chrysalis and moss. Monsters respawn on some of it.
// [data: the entities with tile type 132 (ground slime) and 134 (chrysalis); decompiled: DropLootSystem: a thing drops itself
// unless DontDropSelf is on it; PlacementHandlerDigging: a shovel takes both up; ground slime takes no damage, the rest has health 2]
export const SLIME = 132, MOSS = 134;
// item: [tile type, tileset, its entity]
export const COVERS: Record<string, [number, number, string]> = {
  groundslime: [SLIME, 0, "GroundSlimeEntity"], groundlavaslime: [SLIME, 3, "GroundLavaSlimeEntity"], groundacidslime: [SLIME, 6, "GroundHiveSlimeEntity"],
  groundpoisonslime: [SLIME, 8, "GroundPoisonSlimeEntity"], groundslipperyslime: [SLIME, 10, "GroundSlipperySlimeEntity"], groundoilslime: [SLIME, 69, "GroundOilSlimeEntity"],
  chrysalis: [MOSS, 0, "ChrysalisEntity"], stonecavelingmoss: [MOSS, 1, "StoneCavelingMoss"], winglingmoss: [MOSS, 6, "WinglingChrysalisEntity"],
  naturecavelingmoss: [MOSS, 8, "NatureCavelingMoss"], claycavelingmoss: [MOSS, 11, "ClayCavelingMoss"], fungalgrowth: [MOSS, 13, "FungalGrowth"],
  citycavelingmoss: [MOSS, 24, "CityCavelingMoss"], desertcavelingmoss: [MOSS, 26, "DesertCavelingMoss"], crystalcrust: [MOSS, 55, "CrystalCrust"],
  excavationmoss: [MOSS, 71, "ExcavationMoss"], excavationvoidmoss: [MOSS, 74, "ExcavationVoidMoss"], mossgrowth: [MOSS, 75, "MossGrowth"],
};
export type Cover = { type: number; ts: number };
const OF = new Map(Object.entries(COVERS).map(([item, [type, ts]]) => [`${type}:${ts}`, item]));
// the item it comes up as; any slime without one of its own is the orange kind
export const coverItem = (c: Cover): string | undefined => OF.get(`${c.type}:${c.ts}`) ?? (c.type === SLIME ? "groundslime" : undefined);
