// The few room objects that stand between tiles keep how far off they are, mirrored with their room
import { describe, expect, it } from "vitest";
import { stamp, type PlacedArea } from "../src/scenes";

const scene = { name: "x", cx: 10, cz: 5, tiles: [{ x: 10, z: 5, type: 1, set: 0 }], objects: [{ address: "a", x: 14.25, z: 3.9375 }, { address: "b", x: 12, z: 6 }] };
const at = (fx: number, fz: number) => stamp({ x: 100, z: 200, r: 5, scene, fx, fz } as unknown as PlacedArea, () => ({ size: [1, 1], corner: [0, 0] })).objects;

describe("objects off the grid", () => {
  it("keeps what rounding to a tile leaves over", () => {
    const [a, b] = at(1, 1);
    expect([a.x, a.z, a.dx, a.dz]).toEqual([104, 199, 0.25, -0.0625]);
    expect([b.dx, b.dz]).toEqual([0, 0]);
  });
  it("mirrors it with the room", () => {
    const [a] = at(-1, -1);
    expect(a.x + a.dx).toBeCloseTo(100 - 4.25);
    expect(a.z + a.dz).toBeCloseTo(200 + 1.0625);
  });
});
