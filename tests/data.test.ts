// Checks cavekit's numbers against the game's own data, read from your export.
// Set CK_EXPORT to the export's Assets folder; without it (or without the folder) the tests skip.
//   npm test
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { RECIPES, ITEM_OBJECT, LOOT, ENEMY, CREATURE_FILES, CREATURE_GM_FILES, SOUND_FILES, PROPS, PROP_FILES, BUILD_ITEMS, BUILD_SET_NAMES, BUILD_WALLS, FENCE_SETS, LOOSE_SHEETS } from "../src/config";
import { loadLootTables, loadObjectIds, lootTable, rollLoot, objectIdOf } from "../src/loot";
import { loadEnvTable } from "../src/envspawn";

const A = process.env.CK_EXPORT ?? `${process.env.USERPROFILE}/Downloads/CoreKeeper/ExportedProject/Assets`;
const have = fs.existsSync(path.join(A, "StreamingAssets/Conf/ID/ObjectID.json"));
const read = (p: string) => fs.readFileSync(path.join(A, p), "utf8");
const ROOT = path.join(__dirname, "..");

// ObjectID.json: "Name": id lines
const ids = new Map<string, number>(), names = new Map<number, string>();
if (have) {
  const t = read("StreamingAssets/Conf/ID/ObjectID.json");
  loadObjectIds(t);
  for (const m of t.matchAll(/"(\w+)":\s*(-?\d+)/g)) { ids.set(m[1], +m[2]); names.set(+m[2], m[1]); }
  loadLootTables(read("Resources/LootTableBank.asset"));
}
// a file of the export by its name, wherever it is (the loader finds files the same way)
let fileIndex: Set<string> | null = null;
const exportHas = (name: string) => {
  if (!fileIndex) {
    fileIndex = new Set();
    const walk = (d: string) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(path.join(d, e.name)) : fileIndex!.add(e.name); };
    for (const d of ["Texture2D", "Sprite", "Audio", "Art", "Data", "Resources"]) if (fs.existsSync(path.join(A, d))) walk(path.join(A, d));
  }
  return fileIndex.has(name);
};

describe.skipIf(!have)("game data", () => {
  it("every item maps to an object in ObjectID.json", () => {
    const missing = Object.entries(ITEM_OBJECT).filter(([, o]) => !ids.has(o));
    expect(missing).toEqual([]);
  });

  it("recipes cost what the game's requiredObjectsToCraft says", () => {
    const wrong: string[] = [];
    let checked = 0;
    for (const r of RECIPES) {
      const obj = ITEM_OBJECT[r.id];
      const pf = obj && path.join(A, "GameObject", `${obj}Entity.prefab`);
      if (!pf || !fs.existsSync(pf)) continue;
      const t = fs.readFileSync(pf, "utf8");
      const blk = /requiredObjectsToCraft:[^\S\n]*\r?\n((?:[^\S\n]+(?:- objectID|amount): \d+[^\S\n]*\r?\n)*)/.exec(t);
      if (!blk) continue;
      const want: Record<string, number> = {};
      for (const m of blk[1].matchAll(/objectID: (\d+)\s*\n\s+amount: (\d+)/g)) { const o = names.get(+m[1]) ?? m[1]; want[o] = (want[o] ?? 0) + +m[2]; } // (the stone lantern lists bone twice)
      const costNames = Object.entries(r.cost).map(([k, v]) => [ITEM_OBJECT[k], v] as const);
      if (costNames.some(([o]) => !o)) continue; // an ingredient this edition doesn't name yet
      const got = Object.fromEntries(costNames);
      checked++;
      if (JSON.stringify(Object.entries(got).sort()) !== JSON.stringify(Object.entries(want).sort()))
        wrong.push(`${r.id}: has ${JSON.stringify(got)}, game ${JSON.stringify(want)}`);
    }
    expect(checked).toBeGreaterThan(5);
    expect(wrong).toEqual([]);
  });

  it("the loot tables used exist, and rolls only give their own entries", () => {
    const used = [...Object.values(LOOT), ...Object.values(ENEMY).map((e) => e.loot).filter((l) => l > 0)];
    for (const id of used) {
      const t = lootTable(id);
      expect(t, `loot table ${id}`).toBeTruthy();
      const allowed = new Set([...t!.entries, ...t!.guaranteed].map((e) => names.get(e.objectID) ?? String(e.objectID)));
      for (let i = 0; i < 300; i++) for (const [o, n] of rollLoot(id)) {
        expect(allowed.has(o), `table ${id} gave ${o}`).toBe(true);
        expect(n).toBeGreaterThan(0);
      }
    }
  });

  it("loot weights come out at the right rates", () => {
    // the dirt wall's table: each entry's share of 20000 single rolls is close to its weight's share
    const t = lootTable(LOOT.dirtWall)!;
    if (t.min !== 1 || t.max !== 1 || t.guaranteed.length) return;
    const total = t.entries.reduce((s, e) => s + e.weight, 0);
    const counts = new Map<string, number>();
    const N = 20000;
    for (let i = 0; i < N; i++) for (const [o] of rollLoot(LOOT.dirtWall)) counts.set(o, (counts.get(o) ?? 0) + 1);
    for (const e of t.entries) {
      if (e.objectID === 0) continue;
      const share = (counts.get(names.get(e.objectID)!) ?? 0) / N;
      expect(Math.abs(share - e.weight / total)).toBeLessThan(0.02);
    }
  });

  // (one test each, so the two slow ones can be run side by side with -t)
  it.each([["extract-creatures.cjs", "creaturesData.ts"], ["extract-props.cjs", "propsData.ts"], ["extract-shots.cjs", "shotGlow.ts"]])("%s: the data file is current with the export", (tool, file) => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "cavekit-")), file);
    execFileSync("node", [path.join(ROOT, "tools", tool), A, out], { stdio: "ignore" });
    expect(fs.readFileSync(out, "utf8"), `${file}: run node tools/${tool} <export>`).toBe(fs.readFileSync(path.join(ROOT, "src", file), "utf8"));
  }, 600000);

  it("the creatures' numbers match their prefabs", () => {
    for (const [kind, e] of Object.entries(ENEMY)) {
      if (!e.gen) continue;
      const pf = path.join(A, "GameObject", `${e.gen.entity}.prefab`);
      if (!fs.existsSync(pf)) continue;
      const hp = /\n\s+maxHealth: (\d+)/.exec(fs.readFileSync(pf, "utf8"));
      if (hp) expect(e.hp, kind).toBe(+hp[1]);
    }
  });

  it("every sprite, gradient map and sound the game asks for is in the export", () => {
    const files = [...CREATURE_FILES, ...CREATURE_GM_FILES, ...PROP_FILES, ...Object.values(SOUND_FILES).filter((f) => f.endsWith(".ogg"))];
    expect(files.filter((f) => !exportHas(f))).toEqual([]);
  });

  it("every building tile's sheets are in the export, spelled the same", () => {
    // (the Great Wall is drawn from the special sheet alone, see greatWall.ts)
    const files = [...BUILD_WALLS.flatMap(([, n, m]) => (n === "Extras" ? [m] : [`tileset_${n}_wall.png`, m])), ...FENCE_SETS.flatMap(([, m, n]) => [m, `tileset_${n}_fenceShadow.png`]),
      ...Object.values(BUILD_ITEMS).filter((b) => b.kind !== "fence").map((b) => (LOOSE_SHEETS[b.set] ?? `tileset_${BUILD_SET_NAMES[b.set]}_${b.kind === "lit" ? "litFloor" : b.kind}.png`))]; // (loose flooring is cut from the shared sheet)
    expect(files.filter((f) => !exportHas(f))).toEqual([]);
  });

  it("props break after the game's health", () => {
    for (const p of Object.values(PROPS)) if (p.hp !== undefined) expect(p.hp).toBeGreaterThan(0);
  });

  it("the environment spawn rules read the fish shoal's water rule", () => {
    loadEnvTable(read("Resources/EnvironmentSpawnObjectsTable.asset"));
    const t = read("Resources/EnvironmentSpawnObjectsTable.asset");
    expect(/name: None\/FishShoal[\s\S]*?tileType: 126/.test(t)).toBe(true);
    expect(objectIdOf("FishShoal")).toBe(2060);
  });

  it("the chrysalis is tile 134 with 2 health", () => {
    const t = read("GameObject/ChrysalisEntity.prefab");
    expect(/tileType: 134/.test(t)).toBe(true);
    expect(/maxHealth: 2\b/.test(t)).toBe(true);
    const ts = read("Data/TilesetLayerDefinitionDataBlock/tileset_main.asset");
    expect(/- layerName: 21\s*\n\s+dataTile: 134/.test(ts)).toBe(true);
  });
});
