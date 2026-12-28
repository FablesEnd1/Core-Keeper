// The shortcuts window: what it says and how its lines follow one another
import { describe, expect, it } from "vitest";
import { shortcutLayout, shortcutLines, SHORTCUTS } from "../src/shortcuts";

describe("the shortcuts window", () => {
  it("lists each thing you can do with its keys below it", () => {
    const l = shortcutLines("");
    expect(l.length).toBe(10);
    expect(l.filter((_, i) => i % 2).every((q) => q.color === SHORTCUTS.keys && q.before === SHORTCUTS.gap)).toBe(true);
    expect(l[8].before).toBe(SHORTCUTS.last);
  });
  it("lists the buttons on a controller, which can drop things too", () => {
    const l = shortcutLines("", true);
    expect(l.length).toBe(12);
    expect(l.filter((_, i) => i % 2).every((q) => q.text.length === 1)).toBe(true);
  });
  it("tells about locking and removing while you do that", () => {
    expect([shortcutLines("lock").length, shortcutLines("trash").length]).toEqual([3, 3]);
  });
  it("goes down line by line and grows with them, and moves up when it gets too tall", () => {
    const one = (s: string) => [s], a = shortcutLayout(shortcutLines(""), one, 0.5), b = shortcutLayout(shortcutLines(""), (s) => [s, s, s, s], 0.5);
    for (let i = 1; i < a.rows.length; i++) expect(a.rows[i].y).toBeLessThan(a.rows[i - 1].y);
    expect(a.h).toBeCloseTo(4 * 0.375 + 0.5 + 5 * 0.0625 + 10 * 0.5 + 0.5 + 0.25);
    expect([a.up, b.up > 0]).toEqual([0, true]);
  });
});
