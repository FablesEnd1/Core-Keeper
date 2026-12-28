// The filter of robot arms and item collectors
import { afterEach, describe, expect, it } from "vitest";
import { filters, filterTip, passes } from "../src/filter";
import { ARM_TILES, COLLECTOR, FARM_ARM_TILES, OPTIONAL_FILES, SPECIAL_USE } from "../src/config";

describe("a machine's filter", () => {
  afterEach(() => filters.clear());
  it("lets everything through until one thing is picked, then only that", () => {
    expect(passes("3,4", "wood")).toBe(true);
    filters.set("3,4", "copper");
    expect([passes("3,4", "wood"), passes("3,4", "copper"), passes("4,4", "wood"), passes("", "wood")]).toEqual([false, true, true, true]);
  });
  it("says whether it is on", () => {
    expect(filterTip(0, "1,1")).toContain("disabled");
    filters.set("1,1", "wood");
    expect(filterTip(0, "1,1")).toContain("enabled");
  });
  it("opens on robot arms and collectors, not on farm arms", () => {
    expect(SPECIAL_USE.has(COLLECTOR.tile)).toBe(true);
    expect(ARM_TILES.size).toBeGreaterThan(FARM_ARM_TILES.size);
    for (const t of ARM_TILES.keys()) expect(SPECIAL_USE.has(t)).toBe(!FARM_ARM_TILES.has(t));
  });
  it("does without its pictures in an older pick of the files", () => {
    for (const f of ["colorpicker_filtering_icon.png", "eraser_icon.png", "ui_clear_filter_1_01.ogg"]) expect(OPTIONAL_FILES).toContain(f);
  });
});
