import { describe, expect, it } from "vitest";
import { ITEM_FROM_OBJECT, RECIPES } from "../src/config";
import { wrapText } from "../src/greatWall";
import { SOULS, coreAdvice, wayTo } from "../src/souls";

describe("souls", () => {
  const set = (...ids: string[]) => (id: string) => ids.includes(id);
  it("the Core talks about the first titan you still need", () => {
    expect(coreAdvice(false, set(), set())?.key).toBe("wall");
    expect(coreAdvice(true, set(), set())?.key).toBe("azeos");
    expect(coreAdvice(true, set("azeos"), set())?.key).toBe("azeos"); // beaten, but its soul not taken
    expect(coreAdvice(true, set("azeos"), set("azeos"))?.key).toBe("omoroth");
    expect(coreAdvice(true, set("azeos", "omoroth", "raakar"), set("azeos", "omoroth", "raakar"))?.key).toBe("druidra");
    const all = SOULS.map((s) => s.id);
    expect(coreAdvice(true, set(...all), set(...all))).toBeNull();
  });
  it("its words fit their lines", () => {
    for (let i = 0; i <= 6; i++) {
      const have = set(...SOULS.slice(0, i).map((s) => s.id));
      for (const l of coreAdvice(i > 0, have, have)?.lines ?? []) for (const line of wrapText(l.replace("{0}", "northwest")).split("\n")) expect(line.length).toBeLessThanOrEqual(34);
    }
  });
  it("names eight ways, y down", () => {
    expect([wayTo(5, 0), wayTo(4, 4), wayTo(0, 9), wayTo(-3, -3), wayTo(0, -2), wayTo(-1, 0)]).toEqual(["east", "southeast", "south", "northwest", "north", "west"]);
  });
  it("each titan's statue makes its scanner and what calls it", () => {
    for (const [st, a, b] of [["azeosstatue", "BirdBossScanner", "LargeShinyGlimmeringObject"], ["omorothstatue", "OctopusBossScanner", "BaitOctopusBoss"], ["raakarstatue", "ScarabBossScanner", "Thumper"]])
      expect(RECIPES.filter((r) => r.station === st).map((r) => r.id)).toEqual([ITEM_FROM_OBJECT[a], ITEM_FROM_OBJECT[b]]);
  });
});
