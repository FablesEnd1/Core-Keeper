import { describe, expect, it } from "vitest";
import { ITEM_LABEL, ITEM_LOOK, ITEM_OBJECT } from "../src/config";
import { describe as describeItem, effect, HOVER_COLOR, hoverLines, lasting, range, RARITY_TEXT, readWords, say } from "../src/hover";

const show = (id: string, more = {}) => {
  const obj = ITEM_OBJECT[id];
  return hoverLines({ obj, name: ITEM_LABEL[id], ...ITEM_LOOK[obj], ...more });
};

describe("the hover window", () => {
  it("goes by the game's names", () => {
    expect(ITEM_LABEL.copper).toBe("Copper Ore");
    expect(ITEM_LABEL.woodsword).toBe("Wooden Sword");
    expect(ITEM_LABEL.oraclecardcore).toBe('Oracle Card "Entity"');
  });
  it("tells a sword's level, damage, speed and wear in the game's order", () => {
    const l = show("sword", { dur: [10, 100] }).map((x) => x.text);
    expect(l.slice(0, 4)).toEqual(["Copper Sword", "Item level 2", "45-55 physical damage (melee)", "2.5 attacks per second"]);
    expect(l).toContain("Durability: 10/100");
  });
  it("colours the name by how rare it is, and a broken tool's durability red", () => {
    expect(show("sword")[0].color).toBe(RARITY_TEXT[ITEM_LOOK.CopperSword.rarity + 1]);
    expect(show("sword", { dur: [0, 100] }).find((x) => x.text.startsWith("Durability"))?.color).toBe(HOVER_COLOR.broken);
  });
  it("says what food does and for how long", () => {
    const l = show("mushroom", { conds: [{ id: "food", value: 10, dur: 0 }, { id: "melee", value: 50, dur: 90 }] }).map((x) => x.text);
    expect(l[1]).toBe("When eaten:");
    expect(l[2]).toMatch(/^\+10 /);
    expect(l[3]).toMatch(/^\+5\.0% .* for 1 min 30 sec$/);
  });
  it("writes numbers as the game does", () => {
    expect(range(50)).toEqual([45, 55]);
    expect(range(1)).toEqual([1, 2]);
    expect(lasting("x", 60)).toBe("x for 1 min");
    expect(effect("IncreasedMaxHealth", 8)).toMatch(/^\+8 /);
  });
  it("leaves no blank or half-filled line for any item", () => {
    for (const id of Object.keys(ITEM_LABEL)) {
      if (!ITEM_LOOK[ITEM_OBJECT[id]]) continue;
      for (const l of show(id)) { expect(l.text.trim(), id).toBeTruthy(); expect(l.text, id).not.toMatch(/\{\d\}|undefined|NaN/); }
    }
  });
  it("reads words and descriptions from the player's language file", () => {
    expect(describeItem("Test")).toBe("");
    readWords(["    - Term: Items/TestDesc", "      TermType: 0", "      Languages:", "      - 'It''s a long", "        text.'", "      - other", "    - Term: testWord", "      Languages:", "      - \"{0} of {1}\""].join("\n"));
    expect(describeItem("Test")).toBe("It's a long text.");
    expect(say("testWord", "", 1, 2)).toBe("1 of 2");
  });
});
