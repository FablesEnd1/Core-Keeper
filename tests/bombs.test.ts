import { describe, expect, it } from "vitest";
import { BOMBS, BUILD_WALL0, BUILD_WALLS, GALAXITE_TRAP, HOTBAR_ITEMS, ITEM_FROM_OBJECT, ITEM_ICONS, ITEM_TO_TILE, OPTIONAL_FILES, PROPS, RECIPES, STATIONS, TILE_TO_ITEM } from "../src/config";
import { GEN_SFX } from "../src/soundsData";
import puffs from "../src/particlesData.json";

const madeAt = (st: string) => RECIPES.filter((r) => r.station === st).map((r) => r.id);
const LAB = ["BlunderBomb", "ProximityBomb", "SulfurBomb", "VoidBomb", "FireGrenade", "PoisonGrenade", "CharmGrenade", "OilGrenade", "BigGrenade", "WallForestExplosiveBlock", "WallDesertExplosiveBlock"];

describe("the laboratory's bombs and what else was missing", () => {
  it("are all made there, and can be held", () => {
    const lab = RECIPES.find((r) => r.id === ITEM_FROM_OBJECT.BlunderBomb)!.station;
    for (const o of LAB) {
      expect(madeAt(lab), o).toContain(ITEM_FROM_OBJECT[o]);
      expect(HOTBAR_ITEMS.has(ITEM_FROM_OBJECT[o]), o).toBe(true);
      expect(ITEM_ICONS[ITEM_FROM_OBJECT[o]], o).toBeDefined();
    }
  });
  it("have sounds, puffs, and pictures an older pick of files may lack", () => {
    const text = JSON.stringify(puffs);
    for (const o of LAB.slice(0, 9)) {
      const b = BOMBS[ITEM_FROM_OBJECT[o]];
      expect(b, o).toBeDefined();
      if (b.sound) expect(GEN_SFX[b.sound], b.sound).toBeDefined();
      if (b.puff) expect(text.includes(`"${b.puff}"`), b.puff).toBe(true);
      expect(OPTIONAL_FILES, b.sheet).toContain(b.sheet);
    }
  });
  it("explosive blocks go up as explosive walls and give nothing back", () => {
    for (const [o, set] of [["WallForestExplosiveBlock", 67], ["WallDesertExplosiveBlock", 68]] as const) {
      const wall = BUILD_WALL0 + BUILD_WALLS.findIndex(([s]) => s === set);
      expect(ITEM_TO_TILE[ITEM_FROM_OBJECT[o]]).toBe(wall);
      expect(TILE_TO_ITEM[wall]).toBeUndefined();
    }
  });
  it("the hologram pod makes every scanner", () => {
    expect(madeAt("hologrampod")).toHaveLength(17);
    expect(madeAt("hivestatue")).toContain(ITEM_FROM_OBJECT.AncientHologramPod);
  });
  it("the Galaxite trap, the Hydra altar, the racing saddle and the sheets can be made", () => {
    expect(PROPS[GALAXITE_TRAP.tile]).toBeDefined();
    expect(STATIONS.has(ITEM_TO_TILE[ITEM_FROM_OBJECT.HydraWorkbench])).toBe(true);
    for (const o of ["GalaxiteTrap", "HydraWorkbench", "ImprovedSaddle", "MusicSheetOwlBoyMainTheme"]) expect(RECIPES.some((r) => r.id === ITEM_FROM_OBJECT[o]), o).toBe(true);
  });
});
