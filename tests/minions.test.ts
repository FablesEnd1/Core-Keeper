import { describe, expect, it } from "vitest";
import { heldBack, Minion, minionBase, minionCost, minionDig, type MinionHost, MINIONS } from "../src/minions";
import { HOTBAR_ITEMS, ITEM_FROM_OBJECT, MINION_DEFS, SKILL_CURVE, TOMES, WEAPONS } from "../src/config";

const host = (over: Partial<MinionHost> = {}): MinionHost => ({
  x: 0, y: 0, foes: () => [], free: () => true, strike: () => {}, shoot: () => {}, came: () => {}, wall: () => false, dig: () => {}, ...over,
});
const run = (m: Minion, h: MinionHost, seconds: number) => { for (let t = 0; t < seconds; t += 1 / 60) m.update(1 / 60, 10, h); };

describe("summoned minions", () => {
  it("has each tome, its minion's pictures and the skill", () => {
    for (const o of Object.keys(MINIONS)) if (o !== "Ghost") { // (the Legendary Bow's ghost has no tome)
      const id = ITEM_FROM_OBJECT[o];
      expect(TOMES[id]?.tome, o).toBe(o);
      expect(HOTBAR_ITEMS.has(id)).toBe(true);
      expect(MINION_DEFS[MINIONS[o].entity]?.anims.length, o).toBeGreaterThan(0);
    }
    expect(SKILL_CURVE.summoning.base).toBe(30);
    for (const o of ["BasicScepter", "StoneScepter"]) {
      const w = WEAPONS[ITEM_FROM_OBJECT[o]];
      expect(w?.curse, o).toBe(40);
      expect(w?.mana, o).toBeGreaterThan(0);
    }
  });
  it("counts damage, mana kept back and digging like the game", () => {
    expect([minionBase(1, 2), minionBase(0.6, 5), minionBase(1.1, 7)]).toEqual([33, 25, 53]);
    expect([minionCost(2), minionCost(7), minionCost(12), minionCost(20)]).toEqual([25, 20, 15, 15]);
    expect(minionDig(5)).toBe(151);
    expect(heldBack([25, 22], 0)).toBe(47);
    expect(heldBack([25, 25], 40)).toBe(30);
  });
  it("shoots at an enemy in reach, about once every cooldown", () => {
    let shots = 0;
    const m = new Minion("TomeOfRange", 2, 0, 0);
    run(m, host({ foes: () => [{ x: 5, y: 0 }], shoot: () => { shots++; } }), 5);
    expect(shots).toBeGreaterThanOrEqual(2);
    expect(shots).toBeLessThanOrEqual(5);
  });
  it("digs through a wall on its way, but gives up on one it can't break", () => {
    let hp = 2, digs = 0;
    const m = new Minion("TomeOfMining", 5, 0.5, 0.5);
    m.send(4.5, 0.5);
    run(m, host({ wall: (x) => hp > 0 && Math.floor(x) === 2, dig: () => { hp--; digs++; } }), 6);
    expect(digs).toBe(2);
    const n = new Minion("TomeOfMining", 5, 0.5, 0.5);
    let tries = 0;
    n.send(4.5, 0.5);
    run(n, host({ wall: (x) => Math.floor(x) === 2, dig: () => { tries++; } }), 15);
    expect(tries).toBe(8);
    expect(n.goal).toBeNull();
  });
});
