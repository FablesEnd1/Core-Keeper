import { beforeAll, describe, expect, it, vi } from "vitest";

// a controller made of plain values, read a frame at a time
const RT = 7, X = 2, B = 1, UP = 12, DOWN = 13;
const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
const log: string[] = [];
let mode = "windows", read: (ms: number) => void, now = 1000;
const canvas = { tagName: "CANVAS", dispatchEvent: (e: { type: string; shiftKey?: boolean }) => { if (e.type === "pointerdown") log.push(e.shiftKey ? "shift-click" : "click"); return true; } };
const frame = (...down: number[]) => { buttons.forEach((b, i) => { b.pressed = down.includes(i); b.value = +b.pressed; }); read((now += 50)); };
const did = () => log.splice(0);

beforeAll(async () => {
  class Ev { type: string; constructor(type: string, o: object = {}) { this.type = type; Object.assign(this, o); } }
  const el = { style: {}, getContext: () => ({ fillRect() {} }) };
  const g: Record<string, unknown> = {
    innerWidth: 800, innerHeight: 600, PointerEvent: Ev, MouseEvent: Ev, KeyboardEvent: Ev, WheelEvent: Ev, addEventListener() {}, requestAnimationFrame: () => 0,
    dispatchEvent: (e: { type: string; key: string }) => { if (e.type === "keydown") log.push(`key ${e.key}`); return true; },
    document: { createElement: () => el, body: { appendChild() {} }, elementFromPoint: () => canvas },
    navigator: { getGamepads: () => [{ connected: true, id: "test", axes: [0, 0, 0, 0], buttons }] },
  };
  for (const k in g) vi.stubGlobal(k, g[k]);
  vi.stubGlobal("window", globalThis);
  const pads = await import("../src/gamepad");
  const quiet = () => {};
  pads.setPadHost({ canvas, mode: () => mode, middle: () => ({ x: 400, y: 300 }), tile: () => 48, reach: () => 1, spots: () => [], driving: () => false, slot: quiet, torch: quiet, sort: quiet, drop: quiet, note: quiet, stopMusic: quiet, pan: quiet, zoom: quiet, mapKey: quiet,
    row: (d: number) => log.push(`row ${d}`), stack: () => log.push("stack") } as never);
  pads.startPad();
  read = (globalThis as unknown as { __pad: { read: (ms: number) => void } }).__pad.read;
  frame(0); frame(); did();
});

describe("controller buttons", () => {
  it("stacks with R2 and X or B, also pressed at once, and puts nothing on", () => {
    for (const b of [X, B]) {
      frame(RT); frame(RT, b); frame(RT); frame();
      expect(did()).toEqual(["stack"]);
      frame(RT, b); frame();
      expect(did()).toEqual(["stack"]);
    }
  });
  it("moves a thing with a short R2, not with a long one", () => {
    frame(RT); frame(RT); frame();
    expect(did()).toEqual(["shift-click"]);
    for (let i = 0; i < 12; i++) frame(RT);
    frame();
    expect(did()).toEqual([]);
    for (let i = 0; i < 6; i++) frame(RT);
    frame(RT, X); frame();
    did();
    frame(RT); frame(RT); frame(RT); frame();
    expect(did()).toEqual(["shift-click"]);
  });
  it("goes to the row above with up and the one below with down", () => {
    for (const m of ["windows", "play"]) {
      mode = m; frame(); did();
      frame(UP); frame(); frame(DOWN); frame();
      expect(did()).toEqual(["row -1", "row 1"]);
    }
  });
});
