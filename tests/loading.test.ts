import { describe, expect, it } from "vitest";
import { GAME_SUBTITLE, GAME_TITLE } from "../src/config";
import { dotsOf, hourglassFill } from "../src/loading";

describe("loading", () => {
  it("has a letter for all it writes", () => {
    for (const ch of `${GAME_TITLE}${GAME_SUBTITLE}Choose folder0123456789%`.toUpperCase().replace(/ /g, "")) {
      expect(dotsOf(ch), ch).toHaveLength(7);
      expect(dotsOf(ch).every((r) => r >= 0 && r < 32), ch).toBe(true);
    }
  });
  it("fills the hourglass in 32 steps and never past its ends", () => {
    expect([hourglassFill(-1), hourglassFill(0), hourglassFill(0.5), hourglassFill(2)]).toEqual([0, 0, 0.5, 1]);
    expect(new Set(Array.from({ length: 1001 }, (_, i) => hourglassFill(i / 1000))).size).toBe(33);
  });
});
