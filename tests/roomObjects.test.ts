import { describe, expect, it } from "vitest";
import { BUILD_ITEMS, GEN_PROP0, ITEM_FROM_OBJECT, itemTileSfx, ROOT_KINDS, rootSfx, SFX, tileSfx, CHARGES, EMITTERS, HOTBAR_ITEMS, inZone, ITEM_TO_TILE, LATE_PROP_FILES, LOCKED_DOOR, OPENED_DOOR, OPTIONAL_FILES, PROPS, REQUIRED_FILES, SCENE_OBJECT_TILES, SCENE_SPAWNS, SPECIAL_USE, VENDING, VENDING_STOCK } from "../src/config";
import { GEN_PROPS } from "../src/propsData";
import { LATER_ALIASES, ZONES } from "../src/laterData";

describe("objects of the rooms and the wild that were missing", () => {
  it("places the vending machine, explosives, emitters and the locked door", () => {
    for (const t of [VENDING, LOCKED_DOOR, OPENED_DOOR, ...Object.keys(CHARGES).map(Number), ...Object.keys(EMITTERS).map(Number)]) expect(PROPS[t], String(t)).toBeTruthy();
    expect(Object.keys(EMITTERS).length).toBe(3);
    expect(VENDING_STOCK.length).toBe(9);
    expect(SPECIAL_USE.has(VENDING)).toBe(true);
    expect(CHARGES[ITEM_TO_TILE.dynamite]).toMatchObject({ damage: 437, radius: 3 });
    expect(HOTBAR_ITEMS.has("dynamite")).toBe(true);
  });
  it("keeps the new pictures optional, so an older pick of the files still opens", () => {
    for (const f of LATE_PROP_FILES) { expect(OPTIONAL_FILES).toContain(f); expect(REQUIRED_FILES, f).not.toContain(f); }
    expect(LATE_PROP_FILES).toContain("vendingMachine_emissive_0.png");
  });
  it("knows each room's copy of an object", () => {
    const names = new Set(Object.values(LATER_ALIASES));
    for (const n of ["DiggingSpotEntity", "PlayerGraveEntity", "ImmuneZoneEmitterEntity"]) { expect(names.has(n), n).toBe(true); expect(SCENE_OBJECT_TILES[n], n).toBeGreaterThan(0); }
    expect(SCENE_SPAWNS.JellyFishEntity).toBe("see:3510");
  });
  it("protects a rectangle or a round patch", () => {
    expect(Object.keys(ZONES).length).toBe(18);
    const box = [-5, -2, 0, 6, 4]; // PuzzleADirtT1Intro
    expect(inZone(box, -11, 2)).toBe(true);
    expect(inZone(box, 1, -6)).toBe(true);
    expect(inZone(box, 2, 0)).toBe(false);
    const round = [0, -8, 10, 5, 5]; // PuzzleCClay1T2Range
    expect(inZone(round, 10, -8)).toBe(true);
    expect(inZone(round, 8, 0)).toBe(true); // 11.3 from its middle, within 11.41
    expect(inZone(round, 9, 0)).toBe(false);
  });
  it("has the game's own sound for everything that can be hit", () => {
    expect(rootSfx(0)).toEqual(["woodRootDestroy", "woodRootDestroy"]);
    expect(rootSfx(10)).toEqual(["coralDestroy", "coralDestroy"]);
    expect(rootSfx(55)).toEqual(["woodCrystalDestroy", "woodCrystalDestroy"]);
    expect(rootSfx(undefined)).toEqual(rootSfx(0));
    for (const [name] of Object.values(ROOT_KINDS)) expect(ITEM_FROM_OBJECT[name], name).toBeTruthy();
    expect(GEN_PROPS.filter((_, i) => !tileSfx(GEN_PROP0 + i)).map((g) => g.entity)).toEqual([]);
    for (const id of Object.keys(BUILD_ITEMS)) if (!["wovenmat", "easterdaisyfloorspread"].includes(id)) expect(itemTileSfx(id), id).toBeTruthy();
    for (const id of ["rail", "electricalwire"]) expect(itemTileSfx(id), id).toBeTruthy();
    expect(SFX.shovelDig[2][0][0][0]).toMatch(/^shoveldig\./);
  });
});
