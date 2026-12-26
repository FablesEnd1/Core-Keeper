import { describe, expect, it } from "vitest";
import { flowDelay, flowFrom, type FlowTile } from "../src/flow";
// letters: . ground, o hole, w water (0), l lava (3), m mold (9), s the sea (10)
const KIND: Record<string, FlowTile> = { ".": null, o: "hole", w: { water: 0 }, l: { water: 3 }, m: { water: 9 }, s: { water: 10 } };
const at = (map: string[]) => (x: number, y: number): FlowTile => KIND[map[y]?.[x] ?? "."];
describe("water finds its way", () => {
  it("fills a hole dug next to it, and runs into the holes beside it", () => {
    expect(flowFrom(1, 0, at(["wo."]))).toEqual([{ x: 1, y: 0, set: 0 }]);
    expect(flowFrom(1, 1, at([".o.", "owo", "..."]))).toHaveLength(3);
    expect(flowFrom(0, 0, at(["o.w"]))).toEqual([]); // not touching
    expect(flowFrom(0, 0, at(["o.", ".w"]))).toEqual([]); // nor across a corner
  });
  it("lets the stronger kind take over", () => {
    expect(flowFrom(0, 0, at(["wm"]))).toEqual([{ x: 0, y: 0, set: 9 }]);
    expect(flowFrom(0, 0, at(["mw"]))).toEqual([{ x: 1, y: 0, set: 9 }]);
    expect(flowFrom(0, 0, at(["ms"]))).toEqual([{ x: 0, y: 0, set: 10 }]);
    expect(flowFrom(0, 0, at(["ww"]))).toEqual([]);
  });
  it("turns to rock where lava and water meet", () => {
    expect(flowFrom(0, 0, at(["lw"]))).toEqual([{ x: 1, y: 0, set: -1 }]);
    expect(flowFrom(0, 0, at(["wl"]))).toEqual([{ x: 0, y: 0, set: -1 }]);
    expect(flowFrom(0, 0, at(["lm"]))).toEqual([{ x: 0, y: 0, set: -1 }]);
    expect(flowFrom(0, 0, at(["ol"]))).toEqual([{ x: 0, y: 0, set: 3 }]);
  });
  it("takes 1 to 2 seconds", () => { expect(flowDelay(() => 0)).toBe(1); expect(flowDelay(() => 0.99)).toBe(2); });
});
