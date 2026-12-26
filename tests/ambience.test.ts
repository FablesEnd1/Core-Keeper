import { describe, expect, it } from "vitest";
import { AMBIENCE_FILES, ambienceAt } from "../src/ambience";
import { OPTIONAL_FILES } from "../src/config";
describe("the background you hear", () => {
  const top = (type: number, ts: number) => () => [type, ts] as [number, number];
  it("comes from the ground all round you", () => {
    expect([...ambienceAt(top(46, 0))]).toEqual([["ambience_cave_underground_1.ogg", 1]]);
    expect([...ambienceAt(top(46, 26)).keys()]).toEqual(["Desert_Ambience.ogg"]);
    expect(ambienceAt(top(46, 26)).get("Desert_Ambience.ogg")!).toBeLessThan(0.5);
    expect(ambienceAt(top(0, 0)).size).toBe(0);
  });
  it("mixes, the nearer the louder", () => {
    const lake = (at: number) => ambienceAt((dx) => (dx > at ? [126, 0] : [46, 11])), water = AMBIENCE_FILES.find((f) => /Water_ Dripping/.test(f))!;
    expect(lake(1).get(water)!).toBeGreaterThan(lake(5).get(water)!);
    expect(lake(5).get("Clay_Ambience.ogg")).toBeGreaterThan(0.5);
  });
  it("needs none of its files", () => { for (const f of AMBIENCE_FILES) expect(OPTIONAL_FILES).toContain(f); });
});
