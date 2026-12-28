import { describe, expect, it } from "vitest";
import { barW, barX, cleanMarkers, coordText, FIRST_PRESETS, keepIn, MAP_UI, MAX_MARKERS, NAME_MAX, readPresets } from "../src/mapUI";

describe("the big map's window", () => {
  it("keeps a mark that is off the map at its edge, on the line to the middle", () => {
    expect(keepIn(5, 5, 0, 0, 10, 10)).toEqual({ x: 5, y: 5, off: false });
    expect(keepIn(25, 5, 0, 0, 10, 10)).toEqual({ x: 10, y: 5, off: true });
    const q = keepIn(25, 15, 0, 0, 10, 10);
    expect(q.x).toBeCloseTo(10); expect(q.y).toBeCloseTo(7.5);
  });
  it("writes places with y up and the way to the Core", () => {
    expect(coordText(30.4, -40)).toEqual(["30, 40", "(50)"]);
    expect(coordText(-0.5, 0)).toEqual(["-1, 0", "(1)"]);
  });
  it("has room for the five presets inside the frame", () => {
    expect(barX(5)).toBeCloseTo(MAP_UI.bar.x + barW - MAP_UI.bar.first);
    expect(MAP_UI.bar.x).toBeCloseTo(MAP_UI.frame.x - MAP_UI.frame.w / 2);
  });
  it("reads markers and presets back without anything broken", () => {
    expect(cleanMarkers(undefined)).toEqual([]);
    expect(cleanMarkers([{ x: 1, y: 2, icon: 99, hue: 3, name: "a".repeat(40) }, { x: "no" }, null])).toEqual([{ x: 1, y: 2, icon: 0, hue: 3, name: "a".repeat(NAME_MAX) }]);
    expect(cleanMarkers(Array.from({ length: 600 }, () => ({ x: 0, y: 0, icon: 1, hue: 1 })))).toHaveLength(MAX_MARKERS);
    expect(readPresets("{broken")).toEqual(FIRST_PRESETS);
    expect(readPresets('[{"icon":8,"hue":9,"name":"Iron"}]')[0]).toEqual({ icon: 8, hue: 9, name: "Iron" });
  });
});
