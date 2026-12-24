// The opening: the story pictures' timing, waking up out of the Core and the first hints
import { describe, expect, it } from "vitest";
import { Hints, SLIDES, SlideShow, WAKE_CUES, WAKE_LENGTH, fireFrame, letterTimes, swirlColor, wakeAt } from "../src/opening";

const run = (s: SlideShow, secs: number, hold = false) => { for (let i = 0; i < Math.round(secs * 60); i++) s.step(1 / 60, hold); };
const quiet = { click() {}, flash() {}, skip() {} };

describe("the story", () => {
  it("brings its words up letter by letter, stars being pauses", () => {
    const l = letterTimes("ab,* c.");
    expect(l.text).toBe("ab, c.");
    expect(l.at[1]).toBeCloseTo(1 / 30);
    expect(l.at[4]).toBeCloseTo(3 / 30 + 0.5 + 0.1); // after "ab,", the star and the space
    expect(l.clicks.length).toBe(3); // a, the comma, c
  });
  it("shows five pictures, waits 2 s first and 4 s after each line, and ends in a flash", () => {
    let flashes = 0;
    const s = new SlideShow({ ...quiet, flash: () => flashes++ });
    run(s, 1.9);
    expect(s.alpha).toBe(0);
    let t = 1.9, top = 0;
    const seen = new Set<number>();
    while (s.state !== "end" && t < 120) { run(s, 0.1); t += 0.1; seen.add(s.i); top = Math.max(top, s.flash); }
    expect(seen.size).toBe(SLIDES.length);
    expect(flashes).toBe(1);
    expect(top).toBeGreaterThan(0.95);
    // 2 s, the fades (1 + 1/2 x 6 + 1 + 1... the words of the middle ones start with their fade), the words and 5 x 4 s
    const words = SLIDES.reduce((a, [, x]) => a + letterTimes(x).done, 0);
    expect(t).toBeGreaterThan(2 + words + 5 * 4);
    expect(t).toBeLessThan(2 + words + 5 * 4 + 7);
  });
  it("is skipped by holding for a second, not by a tap", () => {
    const s = new SlideShow(quiet);
    run(s, 4);
    run(s, 0.5, true);
    run(s, 1);
    expect(s.skipped).toBe(false);
    run(s, 1.1, true);
    expect(s.skipped).toBe(true);
    run(s, 1.2);
    expect(s.state).toBe("end");
  });
});

describe("waking up", () => {
  it("lets you out after the shaking and ends at 13.5 s", () => {
    expect(wakeAt(9.3).shown).toBe(false);
    expect(wakeAt(9.4).shown).toBe(true);
    expect(wakeAt(9.4 + 1.8).face).toBe("right");
    expect(wakeAt(9.4 + 2.5).face).toBe("left");
    expect(wakeAt(WAKE_LENGTH).ask).toBe(true);
    for (const c of WAKE_CUES) expect(c.at).toBeLessThan(WAKE_LENGTH);
  });
  it("opens the Core while it glows, and leaves it as it was", () => {
    expect(wakeAt(1)).toMatchObject({ glow: 0, range: 5.5, open: false, fire: -1, eye: -1, bolt: -1, swirl: -1 });
    expect(wakeAt(5)).toMatchObject({ glow: 1, range: 9.5, open: true, eye: 3 });
    expect(wakeAt(4.55).bolt).toBe(0);
    expect(wakeAt(5.6).bolt).toBe(4);
    expect(wakeAt(8.3).swirl).toBe(0);
    expect(wakeAt(WAKE_LENGTH)).toMatchObject({ glow: 0, range: 5.5, open: false, fire: -1, eye: -1, beam: 0, light: 0, flash: 0 });
  });
  it("burns with the clip's pictures", () => {
    expect([0, 5, 6, 9, 10, 73, 74, 81, 82].map((i) => fireFrame((i + 0.5) / 12))).toEqual([0, 5, 5, 8, 5, 8, 10, 17, -1]);
    expect(swirlColor(2)).toEqual([1, 1, 1, 1]);
  });
});

describe("the first hints", () => {
  const make = () => {
    const had = new Set<string>(), said: string[] = [], st = { bag: false, boss: false };
    const h = new Hints({ had: (o) => had.has(o), bossBeaten: () => st.boss, bagOpen: () => st.bag, say: (s) => said.push(s) });
    return { had, said, st, h, run: (secs: number) => { for (let i = 0; i < secs * 10; i++) h.update(0.1); } };
  };
  it("asks for wood after a minute, then once a minute, until you have some", () => {
    const o = make();
    o.run(58);
    expect(o.said.length).toBe(0);
    o.run(5);
    expect(o.said.length).toBe(1);
    o.run(60);
    expect(o.said.length).toBe(2);
    o.had.add("Wood");
    o.run(5);
    expect([...o.h.done]).toEqual([1]);
    expect(o.h.active).toBe(null);
  });
  it("then points at the torch in your bag", () => {
    const o = make();
    o.had.add("Wood");
    o.run(65);
    expect(o.h.active?.want).toBe("Torch");
    expect(o.h.glow()).toEqual({ bag: true, recipe: null });
    o.st.bag = true;
    expect(o.h.glow()).toEqual({ bag: true, recipe: "Torch" });
    o.had.add("Torch");
    o.run(1);
    expect(o.h.glow()).toEqual({ bag: false, recipe: null });
  });
  it("leaves someone who has beaten a boss alone", () => {
    const o = make();
    o.st.boss = true;
    o.run(700);
    expect(o.said).toEqual([]);
    expect(o.h.done.size).toBe(5);
  });
});
