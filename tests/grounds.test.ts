import { describe, expect, it } from "vitest";
import { BIOME_ART, FURNACE_FIRE, GROUND_ITEM, LAID_ART, furnaceFire, groundOf } from "../src/config";

describe("grounds laid over water and holes", () => {
  it("every ground item lays its own", () => {
    for (const id of ["groundhiveblock", "groundturfblock", "groundalienblock", "groundsnowblock", "grounddirt"]) expect(GROUND_ITEM[groundOf(id)]).toBe(id);
  });
  it("a wall lays the ground of its tileset", () => {
    expect(groundOf("dirt")).toBe(0); expect(groundOf("clay")).toBe(1); expect(groundOf("stone")).toBe(2);
    expect(GROUND_ITEM[groundOf("walldesertblock")]).toBe("grounddesertsandblock");
    expect(GROUND_ITEM[groundOf("walllimestoneblock")]).toBe("groundbeachsandblock");
    expect(GROUND_ITEM[groundOf("wallhiveblock")]).toBe("groundhiveblock");
  });
  it("walls without a ground of their own lay none", () => {
    for (const id of ["woodwall", "wallscarletblock", "wallglassblock", "wallpaintableblock", null, "torch"]) expect(groundOf(id)).toBe(-1);
  });
  it("the world's own arts are untouched", () => { expect(Object.values(BIOME_ART)).not.toContain(LAID_ART[6]); });
});
describe("a furnace's fire", () => {
  it("burns while it works and glows dark when done, whichever way it faces", () => {
    expect(furnaceFire(2, false).file).toBe(FURNACE_FIRE);
    expect(furnaceFire(2, true).file).toBe("furnaceFire_done.png");
    for (const d of [0, 1, 3]) { expect(furnaceFire(d, false).file).toMatch(/^furnaceFire_active_(up|side2?)\.png$/); expect(furnaceFire(d, true).file).toMatch(/^furnaceFire_done_(up|side2?)\.png$/); }
  });
});
