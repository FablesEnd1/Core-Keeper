import { describe, expect, it } from "vitest";
import { ROLE_FILES, UI_SPRITES } from "../src/config";
import { padNote } from "../src/gamepad";
import { HeldNotes, INST_KEYS, noteAt } from "../src/instrumentUI";
import { MENU_ROLES } from "../src/menuLayout";
import { statLines, type StatsOf } from "../src/statsWindow";
import { BOOST_NAMES, shadeOf, StatusList, statusText } from "../src/status";
import { CONDITIONS } from "../src/conditionData";

describe("effects under the health bar", () => {
  it("darkens from the top in sixteenths as the time goes", () => {
    expect(shadeOf(10, 10)).toBe(0);
    expect(shadeOf(5, 10)).toBe(0.5);
    expect(shadeOf(0, 0)).toBe(0); // no end: never dark
  });
  it("remembers how long one lasts, and starts anew when it is renewed", () => {
    const s = new StatusList(), frame = (left: number) => { s.begin(); s.add("MovementSpeedIncrease", 200, left); return s.end()[0]; };
    expect(frame(10).of).toBe(10);
    expect(frame(4).of).toBe(10);
    expect(frame(20).of).toBe(20);
    s.begin(); s.end();
    expect(frame(3).of).toBe(3);
  });
  it("shows 18 at most, keeping the stacked ones, with God mode last", () => {
    const s = new StatusList(), names = Object.keys(CONDITIONS).filter((n) => n !== "GodMode" && n !== "StackedCritChance").slice(0, 25);
    s.begin(); for (const n of names) s.add(n, 1, 5); s.add("StackedCritChance", 9, 5);
    const l = s.end(true);
    expect(l.length).toBe(18);
    expect(l.find((q) => q.name === "StackedCritChance")?.stacks).toBe(3);
    expect(l[17].name).toBe("GodMode");
  });
  it("has a picture for each boost and writes tenths with a decimal", () => {
    for (const n of Object.values(BOOST_NAMES)) { expect(CONDITIONS[n], n).toBeTruthy(); expect(UI_SPRITES[`cond:${n}`]).toBeTruthy(); }
    expect(statusText({ name: "MovementSpeedIncrease", value: 205 })).toBe("+20.5% movement speed");
  });
});

describe("the keys of an instrument", () => {
  it("has 24 different notes, and a black key lies over the white ones", () => {
    expect(new Set(INST_KEYS.map((k) => k.note)).size).toBe(24);
    for (const k of INST_KEYS) expect(noteAt(k.x, k.y - (k.black ? 0 : k.h / 2 - 0.1)), String(k.note)).toBe(k.note);
    expect(noteAt(40, 0)).toBe(-1);
  });
  it("ends a note when its own key is let go", () => {
    const h = new HeldNotes(), ended: string[] = [];
    h.press("KeyZ", 0, () => ended.push("z")); h.press("KeyX", 2, () => ended.push("x"));
    h.release("KeyZ");
    expect(ended).toEqual(["z"]); expect(h.has(0)).toBe(false); expect(h.has(2)).toBe(true);
    h.press("KeyX", 2, () => {}); expect(ended).toEqual(["z", "x"]);
    h.clear(); expect(h.size).toBe(0);
  });
  it("has a sign for each of the controller's notes", () => { expect(new Set(Array.from({ length: 12 }, (_, i) => padNote(i))).size).toBe(12); });
});

it("has a background picture for each role", () => {
  for (const r of MENU_ROLES) expect(r.title === "Explorer" || ROLE_FILES.includes(`roleBackground_${r.title.toLowerCase()}.png`), r.title).toBe(true);
});

it("lists stats by the game's rules", () => {
  const none = Object.fromEntries("level maxHp regen lifeOnHit petLife minionLife maxMana manaRegen armor barrier dodge bossGuard meleeSpd rangeSpd crit critDmg explosives knock burn thorns bosses maxMinions minionDmg reserve minionSpd minionCrit mining mineSpd speed fishing glow harvest cooked".split(" ").map((k) => [k, 0]));
  const s = { ...none, maxHp: 100, speed: 1000, mining: 20, critDmg: 10, mana: false, minions: false, hit: { kind: "melee", magic: false, damage: 10 } } as unknown as StatsOf;
  const t = statLines(s).map((l) => l.text);
  expect(t).toContain("100 max health"); expect(t).toContain("0 armor"); expect(t).toContain("100.0% movement speed"); expect(t).toContain("9-11 physical damage (melee)"); expect(t).toContain("60% critical hit damage");
  expect(t.some((q) => /mana|minion|dodge/i.test(q))).toBe(false);
  expect(statLines({ ...s, mana: true, minions: true }).filter((l) => l.title).map((l) => l.text)).toEqual(["Health", "Mana", "Defense", "Offense", "Minions", "Adventure"]);
});
