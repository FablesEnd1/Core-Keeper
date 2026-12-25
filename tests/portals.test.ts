import { describe, expect, it } from "vitest";
import { exitOf, FULL, glow, isOn, middle, newGate, RISE, stepGates, useAnswer, WAITS } from "../src/portals";

describe("waypoints and portals", () => {
  it("a waypoint waits short of full until you're close", () => {
    const w = newGate(10, 10, "waypoint", WAITS), m = middle(w);
    expect(stepGates([w], 100, m.x + 3, m.y)).toEqual([]);
    expect(isOn(w)).toBe(false);
    expect(stepGates([w], 0.1, m.x + 2, m.y)).toEqual([w]);
    expect(isOn(w)).toBe(true);
  });
  it("a placed portal takes six minutes, near or far", () => {
    const p = newGate(0, 0, "portal", 1);
    stepGates([p], 358, 500, 500);
    expect(isOn(p)).toBe(false);
    expect(stepGates([p], 1, 500, 500)).toEqual([p]);
  });
  it("the Core's comes on with the first other one", () => {
    const c = newGate(0, 0, "core", 1), w = newGate(50, 0, "waypoint", WAITS);
    stepGates([c, w], 1000, 0, 0);
    expect(isOn(c)).toBe(false);
    stepGates([c, w], 0.1, 51.5, -0.5);
    stepGates([c, w], 0.1, 51.5, -0.5);
    expect(isOn(c)).toBe(true);
  });
  it("glows up, then settles at half", () => {
    const p = newGate(0, 0, "portal", FULL);
    expect(glow(p)).toBe(0.5);
    p.t = RISE;
    expect(glow(p)).toBe(1);
    expect(glow(newGate(0, 0, "portal", 10))).toBe(0);
  });
  it("says why it won't take you", () => {
    const a = newGate(0, 0, "core", FULL), b = newGate(9, 9, "portal", 180);
    expect(useAnswer([a], a)).toBe("alone");
    expect(useAnswer([a, b], b)).toBe("charging");
    expect(useAnswer([a, b], a)).toBe("go");
    expect(exitOf(a)).toEqual({ x: 1.5, y: -0.5 });
  });
});
