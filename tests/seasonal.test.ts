import { expect, test } from "vitest";
import { CASTS, ITEM_FROM_OBJECT, RECIPES, SEASON_TABS, WEAPONS } from "../src/config";
import { seasonalRow } from "../src/merchants";
import { SEASON_NO } from "../src/season";
import { OPENS, SEASON_LOOT, SEASON_TIMES, SEASON_WARES } from "../src/seasonData";

test("creatures drop the season's things, and only then", () => {
  expect(SEASON_LOOT[3000][SEASON_NO.Christmas]).toContainEqual(["Snowball", 1, 0.5]);
  expect(SEASON_LOOT[3050][SEASON_NO.Halloween]).toContainEqual(["HalloweenGoodieBag", 1, 0.1]);
  expect(SEASON_LOOT[3000][SEASON_NO.Halloween]).toBeUndefined();
  for (const seasons of Object.values(SEASON_LOOT)) for (const drops of Object.values(seasons)) for (const [o, , odds] of drops) { expect(ITEM_FROM_OBJECT[o], o).toBeTruthy(); expect(odds).toBeLessThanOrEqual(1); }
});

test("every present opens", () => {
  expect(Object.keys(OPENS)).toHaveLength(5);
  for (const [o, loot] of Object.entries(OPENS)) expect(CASTS[ITEM_FROM_OBJECT[o]]).toMatchObject({ time: 0, loot });
});

test("the seasonal merchant has all 25 wares, each in one season's window", () => {
  const made = RECIPES.filter((r) => r.station === "seasonalmerchant");
  expect(SEASON_WARES).toHaveLength(25);
  expect(made.map((r) => r.slot)).toEqual(Array.from({ length: 25 }, (_, i) => i));
  for (const r of made) { expect(Object.keys(r.cost).length).toBeGreaterThan(0); expect(SEASON_TABS.filter((t) => r.slot! >= t.from && r.slot! <= t.to)).toHaveLength(1); }
});

test("the seasonal merchant is dressed for every season", () => {
  for (const s of Object.values(SEASON_NO)) {
    const clips = seasonalRow(s).clips as Record<string, { stop: number; tracks: Record<string, { keys: number[][] }> }>;
    for (const n of ["idle", "move", "wave"]) for (const side of ["", "_side", "_up"]) expect(clips[n + side].tracks.SR.keys.every((k) => Number.isInteger(k[3])), `${s} ${n}${side}`).toBe(true);
    expect(clips.wave.stop).toBe(SEASON_TIMES[s === 7 ? "wave2" : "wave"][1]);
  }
});

test("a snowball is thrown, and the Easter workbench makes things", () => {
  expect(WEAPONS.snowball).toMatchObject({ damage: 49, cooldown: 0.5, ranged: { speed: 12, wind: { none: true } } });
  expect(RECIPES.filter((r) => r.station === "easterworkbench").length).toBeGreaterThan(5);
});
