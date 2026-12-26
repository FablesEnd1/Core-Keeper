import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { GEN_PROPS } from "../src/propsData";
import { BOSS_KEYS, BOSS_SITES, DUNGEON_LAYERS, DUNGEON_NAMES, DUNGEON_SCENE_FILES, DUNGEON_TABLES, GEN_TILE_BY_OBJECT, GEN_TILE_MADE, PROPS, SCENE_OBJECT_SIZE, SCENE_OBJECT_TILES, SCENE_SPAWNS, TILE_CORNER } from "../src/config";
import { LATER_ALIASES, LATER_SITES } from "../src/laterData";

describe("the numbers saved worlds keep", () => {
  // A placed object is saved as its place in GEN_PROPS. If this fails, something was put in before the end of the list:
  // move it to LAST in tools/extract-props.cjs. Never change what is expected here.
  it("never moves an object", () => {
    const all = GEN_PROPS.map((g) => `${g.entity}|${g.variation}`), n = all.indexOf("PassageBossStatue_PassageNorthHallway_26|0");
    expect(n).toBe(869);
    expect(createHash("md5").update(all.slice(0, n).join(",")).digest("hex")).toBe("1e320233ddeef9857020813f246f4868");
    expect(all.slice(n, n + 5)).toEqual(["PassageBossStatue_PassageNorthHallway_26|0", "HydraBossNatureBaitEntity|0", "HydraBossSeaBaitEntity|0", "HydraBossDesertBaitEntity|0", "BaitOnAPoleEntity|0"]);
    expect(createHash("md5").update(all.slice(0, 899).join(",")).digest("hex")).toBe("60e2aab2855fb58f6122dbab4e902e0d"); // (all there were before the go-karts)
    expect(all[899]).toBe("GoKartWorkBenchEntity|0");
    expect(all.slice(900, 909)).toEqual(["VendingMachine", "FishingNetRack", "SmallIndustrialTable", "RemoteExplosive", "DynamitePack", "BrokenCore", "ImmuneZoneEmitter", "ImmuneZoneEmitterMedium", "ImmuneZoneEmitterLarge"].map((n) => `${n}Entity|0`));
  });
});
describe("the places past the Great Wall", () => {
  it("each have the files they are built from", () => {
    for (const s of LATER_SITES) {
      if (s.dungeon) expect(DUNGEON_NAMES).toContain(s.dungeon);
      else expect(DUNGEON_SCENE_FILES).toContain(`${s.scene}.asset`);
      expect(s.radius).toBeGreaterThan(0);
      expect(s.biome).toBeGreaterThanOrEqual(5);
    }
  });
  it("don't move the bosses before the wall", () => {
    for (const s of LATER_SITES) if (BOSS_KEYS.has(s.key)) expect(s.key).toBe("BirdBoss");
    expect(BOSS_SITES.filter((s) => BOSS_KEYS.has(s.key))).toHaveLength(BOSS_KEYS.size);
  });
  it("pick from tables that add up to at most 1", () => {
    for (const b of [5, 7, 8, 9, 10, 11]) {
      expect(DUNGEON_TABLES[b].length).toBeGreaterThan(0);
      expect(DUNGEON_TABLES[b].reduce((a, d) => a + d.chance, 0)).toBeLessThanOrEqual(1.0001);
    }
  });
  it("keep big objects' south-west tile inside their own footprint", () => {
    for (const [t, [cx, cz]] of Object.entries(TILE_CORNER)) {
      const [w, h] = PROPS[Number(t)].size ?? [1, 1];
      expect(Math.abs(cx)).toBeLessThan(w);
      expect(Math.abs(cz)).toBeLessThanOrEqual(h);
    }
    expect(SCENE_OBJECT_SIZE.CavelingMonumentEntity).toEqual({ size: [3, 3], corner: [-1, -1] });
  });
  it("know most of the rooms' own copies of an object", () => {
    const names = [...new Set(Object.values(LATER_ALIASES))];
    const known = names.filter((n) => SCENE_OBJECT_TILES[n] !== undefined || SCENE_SPAWNS[n]);
    expect(known.length / names.length).toBeGreaterThan(0.6);
  });
  it("have chests, coral and mold for the dungeons, and lay their fences and floors", () => {
    for (const id of [102, 103, 104, 105, 106, 228, 951, 5612, 5632, 5846, 5863]) expect(GEN_TILE_BY_OBJECT[`${id}:0`] ?? GEN_TILE_MADE[`${id}:0`], String(id)).toBeDefined();
    expect(DUNGEON_LAYERS[4706]?.(0)?.[0]).toBe(66);
    expect(DUNGEON_LAYERS[372]?.(0)?.[0]).toBe(35);
  });
});
