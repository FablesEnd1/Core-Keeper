import { describe, expect, it } from "vitest";
import { ENDING, EndingShow, personAt } from "../src/ending.ts";
const make = (log: string[] = []) => new EndingShow({ click: () => {}, flash: () => log.push("flash"), skip: () => log.push("skip"), scan: () => log.push("scan"), song: () => log.push("song") }, (s) => s.ours ?? "");
const run = (s: EndingShow, secs: number, hold = false, seen?: () => void) => { for (let i = 0; i < secs * 20 && s.state !== "end"; i++) { s.step(0.05, hold); seen?.(); } };
describe("the ending", () => {
  it("goes through every picture in order, with the scan, the flash and the song once each", () => {
    const log: string[] = [], s = make(log), order: number[] = [];
    run(s, 300, false, () => { if (order[order.length - 1] !== s.i) order.push(s.i); });
    expect(s.state).toBe("end"); expect(order).toEqual(ENDING.map((_, i) => i)); expect(log).toEqual(["scan", "flash", "song"]);
  });
  it("keeps the Core's picture up while it talks, and goes white before the first story picture", () => {
    const s = make(); let low = 1, white = 0;
    run(s, 300, false, () => { if (s.i > 0 && s.i < 8) low = Math.min(low, s.pic); if (s.i === 7) white = Math.max(white, s.flash); });
    expect(low).toBe(1); expect(white).toBe(1);
  });
  it("is skipped by holding for a second, fading out from the last picture", () => {
    const log: string[] = [], s = make(log); run(s, 10); run(s, 1.1, true);
    expect(s.skipped).toBe(true); expect(log).toContain("skip"); run(s, 5); expect(s.state).toBe("end");
  });
  it("shows the fifth picture over the sixth for 12 seconds and a second of fading", () => { expect([personAt(-1), personAt(1), personAt(5), personAt(12.5), personAt(20)]).toEqual([0, 0.5, 1, 0.5, 0]); });
});
