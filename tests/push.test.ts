import { expect, test } from "vitest";
import { ALL, BY_DIR, newConn, powered, update } from "../src/electricity";
import { addPush, pushStep, useWeight } from "../src/push";

const run = (o: { kbx: number; kby: number }, dt: number, n: number) => { let x = 0; for (let i = 0; i < n; i++) x += pushStep(o, dt)[0]; return x; };

test("a push of 1 is one tile in 0.1 s, half of it in the first quarter, at any frame rate", () => {
  for (const fps of [30, 60, 144]) expect(run({ kbx: 100, kby: 0 }, 1 / fps, fps)).toBeCloseTo(1, 5);
  expect(run({ kbx: 100, kby: 0 }, 0.025, 1)).toBeCloseTo(0.5, 5);
});

test("the same push again after the first has ended works again", () => {
  const o = { kbx: 130, kby: 0 };
  run(o, 1 / 60, 20);
  expect(o.kbx).toBe(0);
  o.kbx = 130;
  expect(run(o, 1 / 60, 20)).toBeCloseTo(1.3, 5);
});

test("pushes during a push don't pile up", () => {
  const o = { kbx: 0, kby: 0 };
  for (let i = 0; i < 50; i++) addPush(o, 100, 0);
  expect(o.kbx).toBeCloseTo(100, 5);
});

test("reach: near enough and aimed at, or very near", () => {
  expect(useWeight(1.1, 0, [5, 0], 1.2)).toBeGreaterThan(0);
  expect(useWeight(1.3, 0, [5, 0], 1.2)).toBe(-1);
  expect(useWeight(1, 0, [-5, 0], 1.3, 0.3)).toBe(-1);
  expect(useWeight(0.3, 0, [-5, 0], 1.3, 0.3)).toBeGreaterThanOrEqual(0);
  expect(useWeight(1, 0, [1, 0], 2)).toBeGreaterThan(useWeight(1, 0, [1, 1], 2));
});

test("a delay circuit passes power on only when its clock steps", () => {
  const conns = new Map([["0,0", newConn({ source: 13 })], ["1,0", newConn({ circuit: 1, dir: 1 })], ["2,0", newConn({ mode: BY_DIR, dir: ALL })]]);
  for (let i = 0; i < 5; i++) update(conns, false);
  expect(powered(conns.get("1,0")!)).toBe(true);
  expect(powered(conns.get("2,0")!)).toBe(false);
  update(conns, true);
  expect(powered(conns.get("2,0")!)).toBe(true);
});
