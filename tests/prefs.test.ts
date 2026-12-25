import { beforeEach, describe, expect, it } from "vitest";
import { ACTIONS, changePref, gameKey, keyName, keyOf, marks, PAGES, prefs, readPrefs, resetKeys, ROWS, setKey } from "../src/prefs";

describe("options", () => {
  const first = { ...prefs };
  beforeEach(() => { Object.assign(prefs, first); resetKeys(); });
  it("has every option on just one page, and every page can be reached", () => {
    expect(ROWS.map((r) => r.k).sort()).toEqual(Object.keys(prefs).sort());
    expect(PAGES.main.rows.flatMap((r) => r.go ?? []).sort()).toEqual(Object.keys(PAGES).filter((p) => p !== "main").sort());
  });
  it("starts as the game does", () => {
    expect([prefs.master, prefs.music, prefs.sfx, prefs.minigame, prefs.bloom, prefs.light, prefs.vibration]).toEqual([1, 0.5, 0.5, false, 2, 2, 1]);
  });
  it("turns switches over, goes round the choices and moves sliders by a mark, never past the ends", () => {
    changePref("minimap", 0); expect(prefs.minimap).toBe(false);
    changePref("minimap", 1); expect(prefs.minimap).toBe(true);
    changePref("bloom", 1); expect(prefs.bloom).toBe(0);
    changePref("bloom", -1); expect(prefs.bloom).toBe(2);
    changePref("music", 1); expect(prefs.music).toBe(0.625);
    changePref("master", 1); expect(prefs.master).toBe(1);
    for (let i = 0; i < 12; i++) changePref("brightness", 1);
    expect(prefs.brightness).toBe(0.5);
    changePref("brightness", 0); expect(prefs.brightness).toBe(0.5);
  });
  it("a pressed volume goes off and comes back as it was", () => {
    changePref("sfx", 1); changePref("sfx", 0); expect(prefs.sfx).toBe(0);
    changePref("sfx", 0); expect(prefs.sfx).toBe(0.625);
    expect(marks(ROWS.find((r) => r.k === "sfx")!)).toBe(5);
  });
  it("reads what was saved and leaves out what makes no sense", () => {
    readPrefs('{"v":2,"shake":false,"sfx":7,"music":"loud","bloom":9,"nonsense":1}');
    expect([prefs.shake, prefs.sfx, prefs.music, prefs.bloom, "nonsense" in prefs]).toEqual([false, 1, 0.5, 2, false]);
    readPrefs("not json"); expect(prefs.shake).toBe(false);
    readPrefs("null"); expect(prefs.shake).toBe(false);
  });
  it("old volumes stay as loud as they were", () => {
    readPrefs('{"sfx":1,"music":0.5}'); expect([prefs.sfx, prefs.music]).toEqual([0.5, 0.25]);
  });
});

describe("keys", () => {
  beforeEach(resetKeys);
  it("starts with one key each", () => { expect(new Set(ACTIONS.map((a) => a[2])).size).toBe(ACTIONS.length); for (const [, , k] of ACTIONS) expect(gameKey(k)).toBe(k); });
  it("a new key does the old one's work, and the old one nothing", () => {
    expect(setKey("ObjectInteract", "f")).toBe(true);
    expect([gameKey("f"), gameKey("e"), gameKey("g"), keyName("ObjectInteract")]).toEqual(["e", "", "g", "F"]);
  });
  it("swaps with whoever had the key", () => {
    setKey("ObjectInteract", "m");
    expect([keyOf("ToggleMap"), gameKey("e"), gameKey("m")]).toEqual(["e", "m", "e"]);
    setKey("ObjectInteract", "e"); expect([keyOf("ToggleMap"), keyOf("ObjectInteract")]).toEqual(["m", "e"]);
  });
  it("leaves Escape and the like alone", () => { for (const k of ["escape", "shift", "f9", ""]) expect(setKey("MoveUp", k)).toBe(false); });
});
