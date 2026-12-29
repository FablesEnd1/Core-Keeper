import { describe, expect, it } from "vitest";
import { readWords } from "../src/hover";
import { SOULS, soulWords } from "../src/souls";

describe("what the souls panel says", () => {
  it("uses our words without the game's file", () => {
    expect(soulWords(0, true)).toEqual(["Soul of Azeos", SOULS[0].text, SOULS[0].power, "Click to switch it off"]);
  });
  it("uses the game's when it is there, with what gear adds", () => {
    const row = (t: string, w: string) => `    - Term: ${t}\n      TermType: 0\n      Languages:\n      - ${w}\n`;
    readWords(row("Souls/SoulTitle2", "T2") + row("Conditions/ChanceOnRangeHitToSpawnOctopusBossProjectile", "'{0}% tornado'") + row("Conditions/ArmorPercentageIncrease", "'{0}% armor'") + row("clickToActivate", "Click to activate."));
    expect(soulWords(1, false, 4)).toEqual(["T2", SOULS[1].text, "+7% tornado", "Click to activate."]);
    expect(soulWords(4, false)[2]).toBe("+10.0% armor");
  });
});
