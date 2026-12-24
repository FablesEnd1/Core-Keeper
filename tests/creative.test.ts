import { describe, expect, it } from "vitest";
import { CREATIVE_CATS } from "../src/creativeData";
import { GEN_ITEM_FILES, ICON_SHEETS, ICON_SHEET_PREFIXES, ITEM_ICONS, ITEM_LABEL, ITEM_OF_OID, OPTIONAL_FILES, OPTIONAL_ICON_PREFIXES } from "../src/config";

describe("creative item browser", () => {
  it("has the game's 13 tabs in order, each with smaller tabs", () => {
    expect(CREATIVE_CATS.map((c) => c[0][0])).toEqual(["Building", "Environment", "Technology", "Tool", "Weapon", "Equipment", "Material",
      "Consumable", "Creature", "Music", "Valuable", "Seasonal", "Other"]);
    for (const [, subs] of CREATIVE_CATS) expect(subs.length).toBeGreaterThan(0);
  });
  it("nearly every object is an item here, with a name and an icon that loads", () => {
    const ids = [...new Set(CREATIVE_CATS.flatMap((c) => c[1].flatMap((s) => s[1])))];
    const items = ids.map((i) => ITEM_OF_OID[i]).filter(Boolean);
    expect(ids.length - items.length).toBeLessThanOrEqual(3);
    const files = new Set([...ICON_SHEETS, ...ICON_SHEET_PREFIXES, ...OPTIONAL_ICON_PREFIXES, ...GEN_ITEM_FILES, ...OPTIONAL_FILES]);
    for (const i of items) { expect(ITEM_LABEL[i], i).toBeTruthy(); expect(files.has(ITEM_ICONS[i][0]), i).toBe(true); }
  });
});
