import { describe, expect, it } from "vitest";
import { chaseMove } from "../src/chase";

describe("chasing", () => {
  it("heads for you at full speed from afar, and backs off when too close", () => {
    const far = chaseMove(6, 0, 1, 0.3, { keep: [0.5, 2], side: 1.5 });
    expect(far[0]).toBeCloseTo(1); expect(far[1]).toBeCloseTo(0);
    expect(chaseMove(1, 0, 1, 0.3, { keep: [4, 6] })[0]).toBeCloseTo(-1);
  });
  it("circles you within its side-step distance, one way or the other", () => {
    const a = chaseMove(1.2, 0, 1, 0.3, { keep: [0.5, 2], side: 1.5 }), b = chaseMove(1.2, 0, 1, 0.3, { keep: [0.5, 2], side: 1.5 }, true);
    expect(Math.abs(a[1])).toBeGreaterThan(0.6);
    expect(b[1]).toBeCloseTo(-a[1]);
  });
  it("keeps away from a wall beside it", () => {
    const wall = (ox: number) => ox >= 1;
    expect(chaseMove(0, 5, 1, 0.3, { keep: [5, 5], avoid: 2 }, false, wall)[0]).toBeCloseTo(-1);
    expect(chaseMove(0, 5, 1, 0.3, { keep: [5, 5], avoid: 2 }, false, () => false)).toEqual([0, 0]);
  });
});
