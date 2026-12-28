import { describe, expect, it } from "vitest";
import { AMOEBA, amoebaBody, amoebaSeen, boneAt, pulse, pushAt, swellAt } from "../src/amoeba";
import { CREATURE_BY_ID, ENEMY, OPTIONAL_FILES, REQUIRED_FILES, SFX } from "../src/config";
import { RIGS } from "../src/rigData";
import { newSnake, snakeStep } from "../src/worm";

describe("the Colossal Amoeba", () => {
  it("has the game's numbers", () => {
    expect(CREATURE_BY_ID[3165]).toBe("AmoebaGiantSegment");
    expect(ENEMY.AmoebaGiantSegment).toMatchObject({ mode: "worm", hp: 5535, damage: 351, chase: 7, radius: 2.4, loot: 704 });
    for (const s of ["AmoebaGiantTakeDamage", "amoebaGiantDeath", "amoebaGiantGrowl"]) expect(SFX[s], s).toBeTruthy();
  });
  it("beats between the ends of the game's curves", () => {
    expect([pushAt(0), pushAt(0.3), boneAt(0), swellAt(0)].map((v) => +v.toFixed(3))).toEqual([-0.8, 1.001, -0.5, 1.268]);
    expect(boneAt(0.3144)).toBeCloseTo(1.3, 3);
    for (let t = 0; t < 1; t += 0.05) { const p = pulse(t, -0.2, 0.6); expect(p.swell).toBeGreaterThanOrEqual(0.9999); expect(p.swell).toBeLessThan(1.17); }
  });
  it("is struck anywhere on its three pieces, and seen a little longer than it is", () => {
    const at = [{ x: 0, y: 0 }, { x: -1.6, y: 0 }, { x: -3.2, y: 0 }], body = amoebaBody(at);
    const reach = (x: number, y: number) => Math.min(...body.map((p) => Math.hypot(p.x - x, p.y - y)));
    expect(reach(2.2, 0)).toBeLessThan(0.1); expect(reach(-1.6, 2)).toBeLessThan(0.5); expect(reach(4, 0)).toBeGreaterThan(1.5);
    expect(amoebaSeen(at)[2].x).toBeCloseTo(-3.2 * AMOEBA.size, 3);
  });
  it("swims past you once it is within 3 tiles", () => {
    const s = newSnake(0, 0, 0); snakeStep(s, { x: 0, y: 0 }, { x: 2.5, y: 0 }, AMOEBA, 0.016);
    expect(s.rest).toBeGreaterThan(0.9); expect(s.to.x).toBeGreaterThan(8);
    const w = newSnake(0, 0, 0); snakeStep(w, { x: 0, y: 0 }, { x: 3.5, y: 0 }, AMOEBA, 0.016);
    expect(w.rest).toBeLessThanOrEqual(0); expect(w.to.x).toBeCloseTo(3.5, 3);
  });
  it("asks for its shapes without making an older pick of the game's files useless", () => {
    const files = [...RIGS.amoeba.nodes.flatMap((n) => (n.mesh ? [n.mesh] : [])), "AmoebaBrain.png"];
    expect(files.length).toBe(4);
    for (const f of files) { expect(OPTIONAL_FILES, f).toContain(f); expect(REQUIRED_FILES, f).not.toContain(f); }
  });
});
