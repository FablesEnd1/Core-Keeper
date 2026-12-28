import { describe, expect, it, vi } from "vitest";
import { BURROW, newSnake, record, snakeStep, wormFollow } from "../src/worm";
import { NILIPEDE } from "../src/wormData";
import { CREATURE_FILES, ENEMY, FIGURINES, OPTIONAL_FILES } from "../src/config";

const run = (seconds: number, you: { x: number; y: number } | null) => {
  const s = newSnake(0, 0, 0), at = { x: 0, y: 0 }, dt = 1 / 60;
  let turned = 0, near = Infinity, touched = 0, far = 0;
  for (let t = 0; t < seconds; t += dt) {
    const a = s.a, [x, y] = snakeStep(s, at, you, BURROW, dt);
    turned = Math.max(turned, Math.abs(Math.atan2(Math.sin(s.a - a), Math.cos(s.a - a))) / dt);
    expect(Math.hypot(x, y)).toBeCloseTo(1, 6);
    at.x += x * 7 * dt; at.y += y * 7 * dt;
    record(s.path, at, 60);
    if (you) { const d = Math.hypot(you.x - at.x, you.y - at.y); if (d < 1 && near >= 1) touched++; near = d; }
    far = Math.max(far, Math.hypot(at.x, at.y));
  }
  return { s, turned, touched, far };
};
describe("the Nilipede and the Clay Burrower", () => {
  it("comes at you again and again, turning at most half a round a second", () => {
    // its rests are up to chance, so: 20 minutes with fixed rolls, on average more than 3 passes in each, and never fewer than 2
    let seed = 1;
    const rolls = vi.spyOn(Math, "random").mockImplementation(() => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; });
    const all = Array.from({ length: 20 }, () => run(60, { x: 12, y: 5 }));
    rolls.mockRestore();
    const passes = all.map((r) => r.touched);
    expect(passes.reduce((a, b) => a + b, 0) / 20, `${passes}`).toBeGreaterThan(3);
    expect(Math.min(...passes), `${passes}`).toBeGreaterThanOrEqual(2);
    expect(Math.max(...all.map((r) => r.turned))).toBeLessThanOrEqual(Math.PI + 1e-6);
  });
  it("roams near its home when you are too far off", () => {
    const r = run(60, { x: 80, y: 0 });
    expect(r.touched).toBe(0);
    expect(r.far).toBeLessThan(45);
  });
  it("lays 12 pieces about 0.55 tiles apart", () => {
    const at = wormFollow(run(5, null).s.path, BURROW.n, BURROW.gap, BURROW.side);
    expect(at.length).toBe(12);
    for (let i = 1; i < 12; i++) {
      const d = Math.hypot(at[i].x - at[i - 1].x, at[i].y - at[i - 1].y);
      expect(d).toBeGreaterThan(0.35);
      expect(d).toBeLessThan(0.6);
    }
  });
  it("has its numbers and pictures, which an older pick of files may lack", () => {
    expect([ENEMY.WormSegment.damage, ENEMY.WormSegment.hp, ENEMY.ClayWormSegment.damage]).toEqual([189, 2670, 45]);
    expect(FIGURINES.Nilipede).toBe("WormSegment");
    for (const n of ["nilipede", "starGrub"]) expect([NILIPEDE[n + "Head"].length, NILIPEDE[n + "Body"].length, NILIPEDE[n + "Tail"].length]).toEqual([11, 6, 11]);
    expect(CREATURE_FILES.some((f) => f.startsWith("nilipede"))).toBe(false);
    expect(OPTIONAL_FILES).toContain("nilipedeHead.png");
  });
});
