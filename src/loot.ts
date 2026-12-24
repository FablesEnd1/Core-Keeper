// ---------- Loot tables, read at runtime from the player's own game files ----------
// LootTableBank.asset holds every loot table (an id, how many drops to roll, weighted entries and
// an optional list of guaranteed drops); ObjectID.json gives each object number its name. Both
// come from the folder the player picked, so no game data is stored in this project.
// How a table is rolled follows the game's rules: pick a drop count between min and max, roll one
// guaranteed entry against the guaranteed list's running chance, then fill the remaining drops by
// weight. An entry for "None" drops nothing; with dontAllowDuplicates a repeat drops nothing.

type Entry = { objectID: number; weight: number; min: number; max: number; chance: number };
export type LootTable = { id: number; min: number; max: number; noDuplicates: boolean; entries: Entry[]; guaranteed: Entry[] };

const tables = new Map<number, LootTable>();
const objectNames = new Map<number, string>();
const objectIds = new Map<string, number>();

export function loadObjectIds(json: string | undefined) {
  if (!json) return;
  // the file is "name": number pairs (one per line, no commas), so it is read line by line
  for (const m of json.matchAll(/"(\w+)"\s*:\s*(-?\d+)/g)) {
    objectNames.set(Number(m[2]), m[1]);
    objectIds.set(m[1], Number(m[2]));
  }
}
export const objectName = (id: number) => objectNames.get(id);
export const objectIdOf = (name: string) => objectIds.get(name);

export function loadLootTables(text: string | undefined) {
  if (!text) return;
  let cur: LootTable | null = null;
  let list: Entry[] | null = null;
  let entry: Entry | null = null;
  let inAmount = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^- id: (\d+)$/))) {
      const id = Number(m[1]);
      cur = tables.has(id) ? null : { id, min: 0, max: 0, noDuplicates: false, entries: [], guaranteed: [] };
      if (cur) tables.set(id, cur);
      list = null;
      entry = null;
      continue;
    }
    if (!cur) continue;
    if ((m = line.match(/^minUniqueDrops: (\d+)/))) cur.min = Number(m[1]);
    else if ((m = line.match(/^maxUniqueDrops: (\d+)/))) cur.max = Number(m[1]);
    else if ((m = line.match(/^dontAllowDuplicates: (\d)/))) cur.noDuplicates = m[1] === "1";
    else if (line.startsWith("lootInfos:")) list = cur.entries;
    else if (line.startsWith("guaranteedLootInfos:")) list = cur.guaranteed;
    else if ((m = line.match(/^- objectID: (-?\d+)/)) && list) {
      entry = { objectID: Number(m[1]), weight: 0, min: 1, max: 1, chance: 0 };
      list.push(entry);
      inAmount = false;
    } else if (entry) {
      if ((m = line.match(/^weight: ([-\d.eE]+)/))) entry.weight = Number(m[1]);
      else if (line.startsWith("amount:")) inAmount = true;
      else if (inAmount && (m = line.match(/^min: (-?\d+)/))) entry.min = Number(m[1]);
      else if (inAmount && (m = line.match(/^max: (-?\d+)/))) { entry.max = Number(m[1]); inAmount = false; }
      else if ((m = line.match(/^accumulatedDropChance: ([-\d.eE]+)/))) entry.chance = Number(m[1]);
    }
  }
}
export const lootTable = (id: number) => tables.get(id);
export const lootLoaded = () => tables.size > 0;

const randInt = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));

// Roll a table: returns [object name, amount] pairs ("None" entries are left out)
export function rollLoot(id: number, amount = 1): [string, number][] {
  const t = tables.get(id);
  if (!t) return [];
  const count = Math.round(randInt(t.min, t.max) * amount);
  const out: [number, number][] = [];
  if (count === 0) return [];
  let slots = 0;
  if (t.guaranteed.length) {
    const r = Math.random();
    const g = t.guaranteed.find((e) => r <= e.chance);
    if (g) {
      slots++;
      if (g.objectID !== 0) out.push([g.objectID, randInt(g.min, g.max)]);
    }
  }
  for (; slots < count; slots++) {
    const total = t.entries.reduce((s, e) => s + e.weight, 0);
    let r = Math.random() * total;
    for (const e of t.entries) {
      r -= e.weight;
      if (r > 0) continue;
      if (e.objectID !== 0 && !(t.noDuplicates && out.some(([o]) => o === e.objectID))) out.push([e.objectID, randInt(e.min, e.max)]);
      break;
    }
  }
  return out.map(([o, n]) => [objectNames.get(o) ?? String(o), n]);
}
