import { describe, expect, it } from "vitest";
import { arrowRow } from "../src/laterWeapons";
import { SHOT_GLOW } from "../src/shotGlow";
import { MINION_TRAILS, MINIONS } from "../src/minions";
import data from "../src/particlesData.json";

describe("shots", () => {
  it("show an arrow by the way it flies", () => {
    const at = (deg: number) => arrowRow((deg * Math.PI) / 180);
    expect([0, 45, 90, -45, -90, 180, 135, -135].map(at)).toEqual([10, 40, 0, 30, 20, 10, 40, 30]);
    expect([25, 35, 55, 65].map(at)).toEqual([10, 40, 40, 0]);
  });
  it("have every trail they name", () => {
    const puffs = (data as unknown as { puffs: Record<string, unknown[]> }).puffs, names = [...Object.values(SHOT_GLOW).flatMap((g) => g.trail ?? []), ...Object.values(MINION_TRAILS).flat()].map((t) => t[0]);
    expect(names.length).toBeGreaterThan(50);
    expect(names.filter((n) => !puffs[`${n}/${n}`]?.length)).toEqual([]);
    expect(Object.values(MINIONS).map((m) => m.entity).filter((e) => e !== "GhostScholar" && !MINION_TRAILS[e])).toEqual([]);
  });
});
