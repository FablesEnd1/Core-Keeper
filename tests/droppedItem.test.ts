import { describe, expect, it } from "vitest";
import { droppedPose, pickupStep, SPAWN_TIME } from "../src/droppedItem";

describe("items on the ground", () => {
  it("float between two heights", () => {
    expect(droppedPose(0, false).y).toBeCloseTo(0.8125);
    expect(droppedPose(0.8333333, false).y).toBeCloseTo(0.6375);
    expect(droppedPose(1.67 + 0.8333333, false).y).toBeCloseTo(0.6375);
  });
  it("pop up and squash when dropped, then float from the top", () => {
    expect(droppedPose(0, true)).toEqual({ y: 0.3925, sx: 0.7, sy: 0.7 });
    expect(droppedPose(0.182 * SPAWN_TIME, true).y).toBeCloseTo(1.1);
    expect(droppedPose(0.3962 * SPAWN_TIME, true).sx).toBeCloseTo(1.2);
    expect(droppedPose(SPAWN_TIME, true)).toEqual({ y: 0.8125, sx: 1, sy: 1 });
  });
  it("wait 0.3 s, then come faster and faster", () => {
    expect(pickupStep(0.3, 0.1)).toBe(0);
    let d = 0;
    for (let i = 1; i <= 80; i++) d += pickupStep(i / 100, 0.01);
    expect(d).toBeCloseTo(8 * 0.5 ** 2);
  });
});
