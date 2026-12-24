import { describe, expect, it } from "vitest";
import { roofCorner, toggleRoof } from "../src/roofing";

describe("roofing gadget", () => {
  const run = (open: string[], walls: string[], n = 2) =>
    toggleRoof(0, 0, n, (x, y) => walls.includes(x + "," + y), (x, y) => open.includes(x + "," + y));
  it("opens everything when any tile still has a ceiling", () => {
    expect(run(["0,0"], [])).toEqual({ open: true, tiles: [[1, 0], [0, 1], [1, 1]] });
  });
  it("closes when all free tiles are open, ignoring walls", () => {
    expect(run(["0,0", "1,0"], ["0,1", "1,1"])).toEqual({ open: false, tiles: [[0, 0], [1, 0]] });
  });
  it("does nothing over walls only", () => { expect(run([], ["0,0"], 1)).toBe(null); });
  it("sits around the mouse", () => {
    expect([roofCorner(5.2, 1), roofCorner(5.9, 1), roofCorner(5.2, 3), roofCorner(5.2, 2), roofCorner(5.9, 2)]).toEqual([5, 5, 4, 4, 5]);
  });
});
