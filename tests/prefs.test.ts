import { beforeEach, describe, expect, it } from "vitest";
import { changePref, OPTIONS, prefs, readPrefs } from "../src/prefs";

describe("options", () => {
  const first = { ...prefs };
  beforeEach(() => { Object.assign(prefs, first); });
  it("starts as the game does: everything on", () => {
    for (const [k] of OPTIONS) expect(prefs[k]).toBe(typeof prefs[k] === "number" ? 1 : true);
    expect(OPTIONS.map((o) => o[0]).sort()).toEqual(Object.keys(prefs).sort());
  });
  it("turns switches over and moves volumes by a tenth, never past the ends", () => {
    changePref("minimap", 0); expect(prefs.minimap).toBe(false);
    changePref("minimap", 1); expect(prefs.minimap).toBe(true);
    changePref("music", 1); expect(prefs.music).toBe(1);
    changePref("music", -1); expect(prefs.music).toBe(0.9);
    changePref("music", 0); changePref("music", 0); expect(prefs.music).toBe(0);
    changePref("music", -1); expect(prefs.music).toBe(0);
  });
  it("reads what was saved and leaves out what makes no sense", () => {
    readPrefs('{"shake":false,"sfx":7,"music":"loud","nonsense":1}');
    expect([prefs.shake, prefs.sfx, prefs.music, "nonsense" in prefs]).toEqual([false, 1, 1, false]);
    readPrefs("not json"); expect(prefs.shake).toBe(false);
  });
});
