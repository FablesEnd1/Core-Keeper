// What stands in water, lava and pits, what shovels lift and how wide shovels and hoes work
import { describe, expect, it } from "vitest";
import { AREA_TOOLS, DIGGABLE, ITEM_FROM_OBJECT, ITEM_TO_TILE, LIFTS_AS, OVER_ITEMS, OVER_ON, PROPS } from "../src/config";
import { matOf, WATER_MATS, winter } from "../src/water";

describe("things in the water", () => {
  it("each has a picture and only the known kinds of ground", () => {
    expect(Object.keys(OVER_ON).length).toBeGreaterThan(5);
    for (const [t, on] of Object.entries(OVER_ON)) { expect(PROPS[+t]).toBeTruthy(); expect(on).toMatch(/^[wlp]+$/); }
  });
  it("their items don't also go on the floor", () => {
    for (const [item, tile] of Object.entries(OVER_ITEMS)) { expect(OVER_ON[tile]).toBeTruthy(); expect(ITEM_TO_TILE[item]).toBeUndefined(); }
  });
});
describe("shovels and hoes", () => {
  it("lift only things that can be dug", () => { for (const t of Object.keys(LIFTS_AS)) expect(DIGGABLE.has(+t)).toBe(true); });
  it("work the game's widths", () => {
    const w = (id: string) => AREA_TOOLS[ITEM_FROM_OBJECT[id]]?.max;
    expect([w("WoodShovel"), w("IronShovel"), w("GalaxiteShovel"), w("WoodHoe"), w("ScarletHoe")]).toEqual([1, 2, 3, 1, 5]);
  });
});
describe("winter water", () => {
  it("only the dirt set's water freezes", () => {
    winter.has = (ts) => ts === 0;
    expect(WATER_MATS[matOf(0)].ice).toBe(3);
    expect(WATER_MATS[matOf(10)].ice).toBeUndefined();
    winter.has = null;
    expect(matOf(0)).toBe(0);
  });
});
