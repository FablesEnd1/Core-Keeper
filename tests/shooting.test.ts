import { describe, expect, it } from "vitest";
import { SHOOTERS, shotAngles, shotsIn } from "../src/shooting";
import { ENEMY } from "../src/config";

const deg = (a: number[]) => a.map((x) => Math.round((x * 180) / Math.PI * 10) / 10);

describe("enemy shots", () => {
  it("fires as often as in the game", () => {
    expect(shotsIn(SHOOTERS.CrabEnemy)).toBe(4);
    expect(shotsIn(SHOOTERS.CavelingAssassin)).toBe(3);
    expect(shotsIn(SHOOTERS.OrbitalTurret)).toBe(2);
    expect(shotsIn(SHOOTERS.CavelingShaman)).toBe(1);
  });
  it("spreads them", () => {
    expect(deg(shotAngles(SHOOTERS.AncientGolem, 0, Math.random))).toEqual([0, 30, -30]);
    expect([0, 1, 2, 3, 4, 5, 6].map((i) => deg(shotAngles(SHOOTERS.RobotMiner, i, Math.random))[0])).toEqual([-37.5, -7.5, 22.5, 37.5, 7.5, -22.5, -37.5]);
    for (let i = 0; i < 50; i++) expect(Math.abs(deg(shotAngles(SHOOTERS.CrabEnemy, i, Math.random))[0])).toBeLessThanOrEqual(25);
  });
  it("knows every enemy that shoots", () => {
    const own = /^(Pet|ShamanBoss|BatMinion|MinionPoison)/;
    for (const [kind, e] of Object.entries(ENEMY)) if (e.gen?.ranged && !own.test(kind)) expect(SHOOTERS[kind], kind).toBeDefined();
  });
});
