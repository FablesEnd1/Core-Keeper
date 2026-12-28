import { describe, expect, it } from "vitest";
import { BEAM_X, beamQuads, dustAlpha, hiderMap } from "../src/sunbeams";

describe("sun beams", () => {
  it("finds a place in the picture of whoever stands in front, mirrored ones too", () => {
    const s = { x: 100, y: 50, z: 0, rotation: 0, sx: 1, sy: 1, ax: 0.5, ay: 1, px: 0, py: 0, frame: [32, 16, 16, 32] as [number, number, number, number], w: 64, h: 64 };
    const at = (q: typeof s, x: number, y: number) => { const [a, b, c, d, u, v] = hiderMap(q), dx = x - q.x, dy = y - q.y; return [(u + a * dx + b * dy) * q.w, (v + c * dx + d * dy) * q.h]; };
    expect(at(s, 92, 18)).toEqual([32, 16]);
    expect(at({ ...s, sx: -1 }, 108, 18)).toEqual([32, 16]);
    const r = at({ ...s, rotation: Math.PI / 2 }, 132, 42); // turned a quarter: the top left corner is now at the right
    expect(r[0]).toBeCloseTo(32); expect(r[1]).toBeCloseTo(16);
  });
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
