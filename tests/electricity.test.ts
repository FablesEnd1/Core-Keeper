// The electricity port against the game's rules [decompiled: PugElectricitySystem]
import { describe, it, expect } from "vitest";
import { update, newConn, amountOf, powered, connFor, BY_DIR, NONE, CROSS, ALL, E, N, type Conn } from "../src/electricity";

const wire = () => newConn({ mode: BY_DIR });
const line = (n: number, src: Conn) => {
  const m = new Map<string, Conn>([["0,0", src]]);
  for (let x = 1; x <= n; x++) m.set(`${x},0`, wire());
  return m;
};

describe("electricity", () => {
  it("loses 1 a tile and powers while more than 1 is left", () => {
    const m = line(30, newConn({ source: 25 }));
    update(m);
    expect(amountOf(m.get("1,0")!)).toBe(25);
    expect(amountOf(m.get("24,0")!)).toBe(2);
    expect(powered(m.get("24,0")!)).toBe(true);
    expect(amountOf(m.get("25,0")!)).toBe(1);
    expect(powered(m.get("25,0")!)).toBe(false);
    expect(amountOf(m.get("26,0")!)).toBe(0);
  });
  it("stops at things that block (mode none) but still powers them", () => {
    const m = line(3, newConn({ source: 13 }));
    m.set("2,0", newConn({ mode: NONE }));
    update(m);
    expect(powered(m.get("2,0")!)).toBe(true);
    expect(amountOf(m.get("3,0")!)).toBe(0);
  });
  it("a switched-off source sends nothing", () => {
    const m = line(3, newConn({ source: 0 }));
    update(m);
    expect(amountOf(m.get("1,0")!)).toBe(0);
  });
  it("keeps the strongest of two sources", () => {
    const m = line(10, newConn({ source: 5 }));
    m.set("11,0", newConn({ source: 13 }));
    update(m);
    expect(amountOf(m.get("10,0")!)).toBe(13);
    expect(amountOf(m.get("2,0")!)).toBe(5); // the 5 reaches it first-hand
  });
  it("a cross piece passes power straight through, not to the sides", () => {
    const m = line(1, newConn({ source: 10 }));
    m.set("2,0", newConn({ mode: CROSS }));
    m.set("3,0", wire());
    m.set("2,1", wire());
    update(m);
    expect(amountOf(m.get("3,0")!)).toBe(8);
    expect(amountOf(m.get("2,1")!)).toBe(0);
  });
  it("a delay sends one less, one update later, out of its side only", () => {
    const m = line(1, newConn({ source: 10 }));
    m.set("2,0", connFor({ source: 0, blocks: true, circuit: 1, mode: 0, dir: [1, 0] }));
    m.set("3,0", wire());
    update(m);
    expect(amountOf(m.get("3,0")!)).toBe(0);
    update(m);
    expect(amountOf(m.get("3,0")!)).toBe(8); // the delay got 9, sends 8
  });
  it("a logic circuit passes power on only with exactly two inputs", () => {
    // inputs from the west and south, output north
    const m = new Map<string, Conn>();
    m.set("0,0", connFor({ source: 0, blocks: true, circuit: 2, mode: 0, dir: [0, 1] }));
    m.set("0,1", wire());
    m.set("-1,0", newConn({ source: 10, dir: ALL }));
    update(m); update(m);
    expect(amountOf(m.get("0,1")!)).toBe(0);
    m.set("0,-1", newConn({ source: 10, dir: ALL }));
    update(m); update(m);
    expect(amountOf(m.get("0,1")!)).toBeGreaterThan(1);
    expect(m.get("0,0")!.dir).toBe(N);
  });
  it("props become connections", () => {
    expect(connFor({ source: 25, blocks: true, circuit: 0, mode: 0, dir: [0, 0] }).mode).toBe(NONE);
    expect(connFor({ source: 0, blocks: false, circuit: 0, mode: 0, dir: [0, 0] }).mode).toBe(BY_DIR);
    expect(connFor({ source: 0, blocks: false, circuit: 0, mode: 2, dir: [0, 0] }).mode).toBe(CROSS);
    expect(connFor({ source: 0, blocks: true, circuit: 1, mode: 0, dir: [1, 0] }).dir).toBe(E);
  });
});
