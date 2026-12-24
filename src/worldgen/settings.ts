// What the 8 generation settings do to the generator's parameters [decompiled:
// CoreKeeperGenerationSettings.ApplyToParameters; data: CoreKeeper Generation Settings.asset].
// Each row is off / low / high / extreme; normal leaves the default parameters as they are.
import type { WorldParams } from "./gpu";

export const LEVEL_NORMAL = 2;
type Row = [number, number, number, number];
const each = (names: string, field: string, rows: Row[]): Record<string, Row> =>
  Object.fromEntries(names.split(" ").map((b, i) => [`_${b}_${field}`, rows[i] ?? rows[rows.length - 1]]));
const BIOMES = "Dirt Clay Stone Forest Desert Sea Crystal";
// in the order of WorldGenerationSettingType (and PARAM_NAMES in saves.ts)
export const SETTINGS: Record<string, Row>[] = [
  { _BiomeChaos: [0, 250, 1500, 4000], _Ring1Chaos: [0, 50, 150, 250], _Ring2Chaos: [0, 25, 60, 70] },
  each(`${BIOMES} Excavation`, "ResourceThreshold", [[0, 0.3, 0.7, 1]]),
  each(`${BIOMES} Passage Excavation`, "TunnelAmount", [
    [0, 0.3, 0.55, 1], [0, 0.3, 0.7, 1], [0, 0.3, 0.6, 1], [0, 0.25, 0.75, 1], [0, 0.25, 0.75, 1], [0, 0.25, 0.75, 1], [0, 0.25, 0.75, 1],
    [0, 0.2, 0.6, 1], [0, 0.6, 0.138, 0.093]]),
  each(`${BIOMES} Passage`, "ChamberThreshold", [
    [0, 0.1405, 0.4215, 0.75], [0, 0.125, 0.375, 0.75], [0, 0.109, 0.327, 0.75], [0, 0.175, 0.525, 0.75], [0, 0.25, 0.75, 0.9],
    [0, 0.1545, 0.4635, 0.75], [0, 0.125, 0.375, 0.75], [0, 0.0635, 0.1905, 0.5]]),
  each(`${BIOMES} Passage Excavation`, "RiverAmount", [
    [0, 0.178, 0.534, 1], [0, 0.3, 0.9, 1], [0, 0.2, 0.6, 1], [0, 0.3, 0.9, 1], [0, 0.083, 0.249, 0.5], [0, 0.5, 1, 1], [0, 0.25, 0.75, 1],
    [0, 0.16, 0.48, 1], [0, 0.16, 0.8, 1]]),
  each(`${BIOMES} Passage Excavation`, "LakeThreshold", [
    [0, 0.111, 0.333, 0.75], [0, 0.1, 0.3, 0.75], [0, 0.1, 0.3, 0.75], [0, 0.1, 0.3, 0.75], [0, 0.065, 0.195, 0.5], [0, 0.2, 0.6, 0.75],
    [0, 0.1, 0.3, 0.75], [0, 0.0915, 0.2745, 0.75], [0, 0.1, 0.8, 1]]),
  // (only the y of the pit threshold)
  each(`${BIOMES} Passage Excavation`, "PitThreshold", [
    [0, 0, 0.12, 0.75], [0, 0.06, 0.36, 0.75], [0, 0.06, 0.36, 0.75], [0, 0.06, 0.36, 0.75], [0, 0.06, 0.36, 0.75], [0, 0, 0.12, 0.75],
    [0, 0.06, 0.36, 0.75], [0, 0.04318748, 0.2591248, 0.75], [0, 0.051, 0.2, 0.35]]),
  each(`${BIOMES} Passage Excavation`, "CeilingHoleThreshold", [
    [0, 0, 0.36, 1], [0, 0.104, 0.6, 1], [0, 0.112, 0.672, 1], [0, 0.208, 0.75, 1], [0, 0.323, 0.8, 1], [0, 0.1975, 0.75, 1],
    [0, 0, 0.36, 1], [0, 0, 0.36, 1], [0, 0, 0.3, 0.728]]),
];

// levels: 0 off, 1 low, 2 normal, 3 high, 4 extreme, one per setting
export function applySettings(params: WorldParams, levels: number[]): WorldParams {
  const out = { ...params };
  SETTINGS.forEach((rows, i) => {
    const level = levels[i] ?? LEVEL_NORMAL;
    if (level === LEVEL_NORMAL) return;
    for (const [name, row] of Object.entries(rows)) {
      const v = row[level < LEVEL_NORMAL ? level : level - 1], old = out[name];
      out[name] = Array.isArray(old) ? [old[0], v, ...old.slice(2)] : v;
    }
  });
  return out;
}