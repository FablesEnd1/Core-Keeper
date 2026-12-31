// The small animals that wander about: what lives where, and how they come and go.
// [data: each Critter* / Butterfly* prefab's CritterAuthoring; decompiled: CritterSpawnerSystem]
export type Critter = { kind: string; oid: number; biomes?: number[]; sets?: number[]; fly?: boolean };
// biomes: the game's Biome enum (1 Slime, 2 Larva, 3 Stone, 5 Nature, 7 Sea, 8 Desert); sets: ground tilesets
export const CRITTERS: Critter[] = [
  { kind: "CritterBeetle", oid: 9800 }, // where nothing else lives
  { kind: "CritterLarva", oid: 9801, biomes: [2] },
  { kind: "CritterCrab", oid: 9802, biomes: [7] },
  { kind: "CritterCrab2", oid: 9813, biomes: [7] },
  { kind: "ButterflySunset", oid: 9803, biomes: [5], fly: true },
  { kind: "ButterflyDreamy", oid: 9804, biomes: [5], fly: true },
  { kind: "ButterflyCitrus", oid: 9805, biomes: [5], fly: true },
  { kind: "ButterflyIcy", oid: 9806, biomes: [7], fly: true },
  { kind: "ButterflyBase", oid: 9807, biomes: [5, 7], fly: true },
  { kind: "CritterScorpion", oid: 9808, biomes: [8] },
  { kind: "CritterCentipede", oid: 9811, biomes: [8] },
  { kind: "CritterGrasshopper", oid: 9809, biomes: [5] },
  { kind: "CritterWorm", oid: 9810, biomes: [1, 2, 5] },
  { kind: "CritterCockroach", oid: 9812, biomes: [3] },
  { kind: "CritterTinySnail", oid: 9814, sets: [55] },
  { kind: "CritterSnootFly", oid: 9815, sets: [55], fly: true },
  { kind: "CritterNewt", oid: 9816, sets: [55] },
  { kind: "CritterShrew", oid: 9818, sets: [69, 71] },
  { kind: "CritterLarvaVoid", oid: 9819, sets: [74] },
];
// [decompiled] every 0.3-0.5 s one try, at most 20 within 50 tiles, 0-40 tiles away but never within 21; gone after
// 4 s farther than 50 tiles off. Squashed in a 0.5 x 0.3 tile box under a walking player.
export const CRITTER = { every: [0.3, 0.5], max: 20, range: 50, spawn: 40, minDist: 21, gone: 4, squash: [0.25, 0.15] };
// the bug net's catch box [decompiled: TryCatchAnyCritters]: 0.75 tiles ahead, half 0.75 along and 1 across
export const NET = { ahead: 0.75, along: 0.75, across: 1 };
const BY_KIND = new Map(CRITTERS.map((c) => [c.kind, c]));
BY_KIND.set("CritterPassageFly", { kind: "CritterPassageFly", oid: 9817, fly: true }); // only ever placed
BY_KIND.set("ButterflyBasePersistent", { kind: "ButterflyBasePersistent", oid: 9807, fly: true }); // the placed kind of ButterflyBase
export const critterOf = (kind: string) => BY_KIND.get(kind);
export const isCritter = (kind: string) => BY_KIND.has(kind);
// which one appears on this ground: any that lives there, else the beetle. r is 0-1. On crystal ground only its own kinds do
// [decompiled: SpawnAroundEntitySystem: Biome == biome && tileset != Tileset.Crystal]
const CRYSTAL_SET = 55;
export function pickCritter(biome: number, set: number, r: number): string {
  const fit = CRITTERS.filter((c) => (c.biomes?.includes(biome) && set !== CRYSTAL_SET) || c.sets?.includes(set));
  return fit.length ? fit[Math.min(fit.length - 1, Math.floor(r * fit.length))].kind : "CritterBeetle";
}
// What comes out of a big root, a crate or an excavation box as it breaks [data: SpawnOnDeathAuthoring of WoodEntity, ThornWoodEntity,
// CoralWoodEntity, GleamWoodEntity and each *DestructibleEntity; decompiled: DropLootSystem's SpawnEntityOnDeathCD job]
const BOX_BUGS: Record<number, string> = { 5611: "CritterBeetle", 5636: "CritterBeetle", 5842: "CritterBeetle", 5863: "CritterBeetle", 6827: "CritterBeetle", 6860: "CritterShrew", 6861: "CritterShrew" };
export const ROOT_BUG = { kind: "CritterBeetle", odds: 0.15, most: 2, within: 3 }; // none while so many are that near (tiles)
export const BOX_BUG_ODDS = 0.3;
// oid: the box's object; big: one of its larger shapes. null: nothing comes out
export function boxBugs(oid: number | undefined, big: boolean, rand: () => number): { kind: string; n: number } | null {
  const kind = oid === undefined ? undefined : BOX_BUGS[oid];
  if (!kind || rand() >= BOX_BUG_ODDS) return null;
  const [min, max] = big ? [5, 8] : [1, 2];
  return { kind, n: min + Math.floor(rand() * (max - min + 1)) };
}
// whether a critter at (dx, dy) tiles from the player is in the net; (fx, fy) is the way you face
export const inNet = (dx: number, dy: number, fx: number, fy: number) => {
  const x = dx - fx * NET.ahead, y = dy - fy * NET.ahead;
  return Math.abs(x) <= (fx ? NET.along : NET.across) && Math.abs(y) <= (fy ? NET.along : NET.across);
};
