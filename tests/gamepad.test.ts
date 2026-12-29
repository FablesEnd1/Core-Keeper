import { describe, expect, it } from "vitest";
import { aimAt, markerPull, nextSpot, pad, padSign, pulled, walkOf } from "../src/gamepad";

describe("gamepad", () => {
  it("is pulled to a marker near the pointer on the map, and comes to rest on it", () => {
    expect([0.2, 0.3, 0.4, 0.6, 0.7].map(markerPull)).toEqual([1, 1, 1, 0.25, 0]);
    const mark = { x: 5, y: 3 };
    let at = { x: 5.5, y: 3 };
    for (let i = 0; i < 30; i++) at = pulled(at, [mark, { x: 9, y: 9 }], false, 1 / 60);
    expect(at).toEqual(mark);
    expect(pulled({ x: 6, y: 3 }, [mark], false, 1 / 60)).toEqual({ x: 6, y: 3 });
    expect(pulled({ x: 5.3, y: 3 }, [mark], true, 0.01).x).toBeCloseTo(5.275, 6); // a quarter as hard while you steer
  });
  const grid = Array.from({ length: 30 }, (_, i) => ({ x: (i % 10) * 40, y: Math.floor(i / 10) * 40 }));
  it("goes from slot to slot, and stays at the edge", () => {
    expect(nextSpot({ x: 80, y: 40 }, grid, 1, 0)).toEqual({ x: 120, y: 40 });
    expect(nextSpot({ x: 80, y: 40 }, grid, 0, -1)).toEqual({ x: 80, y: 0 });
    expect(nextSpot({ x: 0, y: 0 }, grid, -1, 0)).toBeNull();
    // over a gap to something not quite in line
    expect(nextSpot({ x: 360, y: 40 }, [...grid, { x: 500, y: 60 }], 1, 0)).toEqual({ x: 500, y: 60 });
  });
  it("aims no further than you can reach", () => {
    expect(aimAt(6, 0, 1.25)).toEqual({ x: 1.25, y: 0 });
    expect(aimAt(-4, 3, 1.25)).toEqual({ x: -1.25, y: 1.25 });
    expect(aimAt(6, -2, Infinity)).toEqual({ x: 6, y: -2 });
  });
  it("walks at full speed or not at all", () => {
    expect(walkOf(0.2, 0.1)).toEqual({ x: 0, y: 0 });
    const w = walkOf(0.3, 0.4);
    expect(w.x).toBeCloseTo(0.6); expect(w.y).toBeCloseTo(0.8);
  });
  it("shows the signs of the controller in use", () => {
    pad.sony = false; expect(padSign("a")).toBe("Ⓐ");
    pad.sony = true; expect(padSign("a")).toBe("☓"); pad.sony = false;
  });
});
