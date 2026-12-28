import { describe, expect, it } from "vitest";
import { wantsFill } from "../src/fullscreen";
import { ROAMERS, roam, type RoamHost } from "../src/roamers";

const host = (o: Partial<RoamHost> = {}): RoamHost => ({ near: () => 0, you: { x: 0, y: 0 }, fits: () => true, inside: () => true, ...o });
const [giant] = ROAMERS;

describe("the Passage's worms", () => {
  it("come up 21 to 50 tiles off, two and then a long wait", () => {
    const s = { t: 0, came: 0 }, r = () => 0.7;
    const at = roam(giant, s, 0.1, host(), r)!;
    expect(Math.hypot(at[0] + 0.5, at[1] + 0.5)).toBeGreaterThan(21); expect(s.t).toBeCloseTo(9.4);
    expect(roam(giant, s, 1, host(), r)).toBeNull();
    expect(roam(giant, s, 9, host(), r)).not.toBeNull();
    expect(roam(giant, s, 10, host(), r)).toBeNull(); expect(s.t).toBeCloseTo(120 + 0.7 * 180); expect(s.came).toBe(0);
  });
  it("don't come too near, outside the Passage, or while enough are about", () => {
    const go = (o: Partial<RoamHost>, r = 0.7) => { const s = { t: 0, came: 0 }; return [roam(giant, s, 0.1, host(o), () => r), s.came]; };
    expect(go({}, 0.2)).toEqual([null, 0]); expect(go({ fits: () => false })).toEqual([null, 0]);
    expect(go({ inside: () => false })).toEqual([null, 0]); expect(go({ near: () => 2 })).toEqual([null, 0]);
  });
});
describe("filling the screen", () => {
  it("happens at a press, unless it is off, already so, or they went out of it", () => {
    const s = { on: true, can: true, filled: false, left: false };
    expect(wantsFill(s)).toBe(true); expect(wantsFill({ ...s, key: "e" })).toBe(true);
    for (const o of [{ on: false }, { can: false }, { filled: true }, { left: true }, { key: "Escape" }, { key: "F11" }, { key: "Alt" }]) expect(wantsFill({ ...s, ...o }), JSON.stringify(o)).toBe(false);
  });
});
