// Water finds its way: a hole next to water fills, water runs into the holes next to it, a stronger kind takes over a weaker one, and
// lava that meets water turns to rock [decompiled: WaterSpreadingFromTileSystem, WaterSpreadingSystem]. A tile takes part after
// it was made a hole or water (what the world began with stays as it is), and each one it changes takes its own turn after.
export const LAVA_SET = 3;
export type FlowTile = { water: number } | "hole" | null; // the water's tileset; anything else is null
type At = (x: number, y: number) => FlowTile;
export type Flowed = { x: number; y: number; set: number }; // set: the water it becomes, -1 for lava rock
export const flowDelay = (rnd = Math.random) => 1 + 0.25 * Math.floor(rnd() * 5);
const top = (a: number, b: number) => (a === 10 || b === 10 ? 10 : Math.max(a, b));
const beats = (a: number, b: number) => (a === 10 && b !== 10) || b < a;
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const isWater = (t: FlowTile): t is { water: number } => t !== null && t !== "hole";
// what changes when the turn of the tile at x, y comes
export function flowFrom(x: number, y: number, at: At): Flowed[] {
  const me = at(x, y);
  if (me === null) return [];
  const mine = isWater(me) ? me.water : -1, near = SIDES.map(([dx, dy]) => [x + dx, y + dy, at(x + dx, y + dy)] as const), wet = near.filter(([, , t]) => isWater(t));
  const into = (tx: number, ty: number, old: FlowTile, set: number): Flowed => {
    const was = isWater(old) ? old.water : -1;
    return { x: tx, y: ty, set: was === LAVA_SET || (was >= 0 && set === LAVA_SET) ? -1 : set };
  };
  const best = wet.reduce((a, [, , t]) => top(a, (t as { water: number }).water), mine);
  if (wet.length && (mine < 0 || beats(best, mine))) return [into(x, y, me, best)];
  if (mine < 0) return [];
  return near.filter(([, , t]) => (isWater(t) ? beats(mine, t.water) : t === "hole")).map(([tx, ty, t]) => into(tx, ty, t, mine));
}
