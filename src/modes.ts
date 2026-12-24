// What a world's game mode and a character's type change in play.
import { ENEMY, TILES_PER_FOOD, type EnemySpec } from "./config";
import { MODE_CASUAL, MODE_HARD, type CharacterType } from "./saves";

// Unity.Mathematics.math.round: halves go to the even number
export const roundEven = (v: number) => { const f = Math.floor(v), d = v - f; return d < 0.5 ? f : d > 0.5 ? f + 1 : f % 2 === 0 ? f : f + 1; };

// [decompiled: Constants hardMode* / casualMode*]; the loot one scales how many rolls a boss's loot
// table gets [decompiled: DropLootSystem, PugDatabase.GetRandomLoot]
export const modeScale = (mode: number) =>
  mode === MODE_HARD ? { hp: 1.5, damage: 2, bossLoot: 1.5 } : mode === MODE_CASUAL ? { hp: 0.5, damage: 0.5, bossLoot: 1 } : { hp: 1, damage: 1, bossLoot: 1 };

// health that the mode leaves alone [data: HealthAuthoring dontCalculateHealthFromLevel 1; decompiled:
// HealthAuthoring.ComputeMaxHealth]
const FIXED_HP = /^(AcidLarva|Raptor|RaptorBaby|(Cow|Goat|RolyPoly|Camel|Dodo|Turtle)(Baby)?)$/;
// not enemies at all [data: no EnemyAuthoring]
const NOT_ENEMY = /^(HiveSpikeTrap|Critter.*|Butterfly.*)$/;
// [inferred: the converters of the ordinary attacks aren't in the decompiled files; the boss and
// explosive ones multiply by the enemy damage constants, so the same is done for every enemy attack]
export function scaleEnemy(kind: string, s: EnemySpec, mode: number): EnemySpec {
  const m = modeScale(mode);
  if (NOT_ENEMY.test(kind) || (m.hp === 1 && m.damage === 1)) return s;
  const dmg = (d: number) => roundEven(d * m.damage);
  return {
    ...s, hp: FIXED_HP.test(kind) ? s.hp : Math.max(1, roundEven(s.hp * m.hp)), damage: dmg(s.damage),
    ...(s.explode ? { explode: { ...s.explode, damage: dmg(s.explode.damage) } } : {}),
    ...(s.gen?.ranged?.damage ? { gen: { ...s.gen, ranged: { ...s.gen.ranged, damage: dmg(s.gen.ranged.damage) } } } : {}),
  };
}
export function applyWorldMode(mode: number) {
  for (const k of Object.keys(ENEMY)) ENEMY[k] = scaleEnemy(k, ENEMY[k], mode);
}

// Dying [decompiled: SpawnGraveForDeadPlayerSystem, CheckForDeadPlayerSystem, Death]: the grave takes the
// inventory from this slot on (standard keeps the first 10), a casual character's grave takes nothing
export const graveFrom = (type: CharacterType) => (type === "casual" ? Infinity : type === "hardcore" ? 0 : 10);
// helm, chest and pants lose 15% of their full durability, except on a hardcore character
export const DEATH_DURABILITY = 0.15;
// [decompiled: HungerAndRunningSystem] tiles walked per food point
export const tilesPerFood = (type: CharacterType) => (type === "casual" ? 2 : 1) * TILES_PER_FOOD;