import { describe, expect, it } from "vitest";
import { ENEMY } from "../src/config";
import { GROUPS, pickGroup, SCENT, Trail, TRACKERS } from "../src/scent";

const open = () => false;
describe("your trail", () => {
  it("leads from where you were to where you are", () => {
    const t = new Trail();
    for (let x = 0; x <= 10; x++) t.walk(x, 0, 0.3);
    let x = 0, y = 0;
    for (let i = 0; i < 20; i++) { const w = t.step(x, y, open); if (!w) break; x += w[0]; y += w[1]; }
    expect([x, y]).toEqual([10, 0]);
    expect(t.sense(5, 1)).toEqual([1, -1]);
    expect(t.sense(5, 3)).toBeUndefined();
  });
  it("stops at walls and between two corners, and forgets a tile it can't get to", () => {
    const t = new Trail();
    t.walk(0, 0, 1); t.walk(1, 1, 1);
    expect(t.step(0, 0, open)).toEqual([1, 1]);
    expect(t.step(0, 0, (x, y) => x + y === 1)).toBeUndefined();
    expect(t.step(0, 0, (x, y) => x === 1 && y === 0)).toEqual([1, 1]);
    expect(t.step(0, 0, (x, y) => x === 1 && y === 1)).toBeUndefined();
    t.lose(0, 0);
    expect(t.sense(0, 0)).toBeUndefined();
  });
  it("fades after about 55 minutes and is kept in a save", () => {
    const t = new Trail();
    t.walk(0, 0, 1); t.walk(1, 0, 60);
    const back = new Trail();
    back.load(JSON.parse(JSON.stringify(t.save())));
    expect(back.sense(0, 0)).toEqual([1, 0]);
    back.walk(50, 50, SCENT.lasts - 30);
    expect(back.size).toBe(2);
    back.walk(50, 50, 31);
    expect(back.size).toBe(1);
  });
});
describe("the group that comes along", () => {
  it("only holds kinds this game has", () => {
    for (const g of Object.values(GROUPS).flat()) for (const k of [g.need, ...g.who.map((w) => w[0])]) expect(ENEMY[k], k).toBeDefined();
    for (const k of Object.keys(TRACKERS).filter((k) => !/Hive|ScarabBoss/.test(k))) expect(ENEMY[k], k).toBeDefined();
  });
  it("needs a kill, and falls back to one you did kill", () => {
    expect(pickGroup(2, new Set())).toBeUndefined();
    expect(pickGroup(9, new Set(["CavelingMummy"]))).toBeUndefined();
    expect([...pickGroup(2, new Set(["Caveling"]), () => 0.99)!]).toEqual([["Caveling", 3]]);
    expect([...pickGroup(2, new Set(["Caveling", "CavelingBrute"]), () => 0.99)!]).toEqual([["Caveling", 3], ["CavelingBrute", 1]]);
  });
});
