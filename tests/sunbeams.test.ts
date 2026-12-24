import { describe, expect, it } from "vitest";
import { BEAM_X, beamQuads, dustAlpha } from "../src/sunbeams";

describe("sun beams", () => {
  const at = (left: boolean, right: boolean, wallBelow = false) => beamQuads([{ x: 2, y: 20, left, right, wallBelow }], 0, 16, 336, 416);
  it("picks the piece by the holes left and right", () => {
    expect(Math.round(at(false, false)[2] * 336)).toBe(BEAM_X[0]);
    expect([at(false, true), at(true, false), at(true, true)].map((q) => Math.round(q[2] * 336))).toEqual([80, 112, 96]);
  });
  it("stands 9 tiles tall, its foot 0.2 into the tile, or at the tile's top over a wall", () => {
    const q = at(false, false), w = at(false, false, true);
    expect(q[1] / 16).toBeCloseTo(11.2); expect(q[17] / 16).toBeCloseTo(20.2); expect(w[17] / 16).toBeCloseTo(20);
  });
  it("dust fades in and out", () => { expect([0, 0.4, 1].map(dustAlpha)).toEqual([0, 1, 0]); });
});
