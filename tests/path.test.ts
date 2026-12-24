import { describe, expect, it } from "vitest";
import { clearLine, nextStep } from "../src/path";

// a wall with a gap at the bottom
const map = ["......", "...#..", "...#..", "...#..", "......"];
const wall = (x: number, y: number) => (map[y]?.[x] ?? "#") === "#";

describe("seeing and walking round walls", () => {
  it("a wall between two spots blocks the view, an open row doesn't", () => {
    expect(clearLine(1.5, 2.5, 5.5, 2.5, wall)).toBe(false);
    expect(clearLine(5.5, 2.5, 1.5, 2.5, wall)).toBe(false);
    expect(clearLine(1.5, 4.5, 5.5, 4.5, wall)).toBe(true);
    expect(clearLine(2.5, 0.5, 2.5, 4.5, wall)).toBe(true);
    expect(clearLine(1.5, 1.5, 2.2, 2.9, wall)).toBe(true);
  });
  it("walks round the wall and gets there", () => {
    let [x, y] = [2, 2], n = 0;
    while ((x !== 4 || y !== 2) && n++ < 20) { const s = nextStep(x, y, 4, 2, wall)!; expect(Math.abs(s[0] - x) + Math.abs(s[1] - y)).toBe(1); [x, y] = s; }
    expect([x, y, n]).toEqual([4, 2, 6]);
  });
  it("finds nothing when shut in or too far", () => {
    expect(nextStep(0, 0, 3, 0, (x, y) => x === 1 || y < 0 || y > 4 || x < 0)).toBeNull();
    expect(nextStep(0, 0, 30, 0, () => false)).toBeNull();
  });
});
