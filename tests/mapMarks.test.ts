import { describe, expect, it } from "vitest";
import { BOSS_SITES, CASTS, ECHO_MAPS, ITEM_FROM_OBJECT, MARK_ART } from "../src/config";
import { MAP_COLORS } from "../src/mapColors";

describe("the map's marks", () => {
  it("every scanner and echo map has a picture, and every echo map a place", () => {
    for (const c of Object.values(CASTS)) if (c.scan ?? c.echo) expect(MARK_ART[(c.scan ?? c.echo)!], c.scan ?? c.echo).toBeTruthy();
    const keys = new Set(BOSS_SITES.map((s) => s.key));
    for (const [o, e] of Object.entries(ECHO_MAPS)) {
      expect(CASTS[ITEM_FROM_OBJECT[o]]?.echo, o).toBe(o);
      expect(keys.has(e.site), e.site).toBe(true);
    }
  });
  it("dirt has a colour for everything that is looked up", () => {
    for (const type of [33, 35, 46, 126, 129, 131, 132, 134]) expect(MAP_COLORS[0][type], String(type)).toBeGreaterThan(0);
    expect(MAP_COLORS[4][74]).toBeGreaterThan(0); // the Great Wall
  });
});
