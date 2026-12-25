// The alien event terminal, its platforms and the later places' music
import { describe, expect, it } from "vitest";
import { ENEMY, SCENE_OBJECT_TILES } from "../src/config";
import { LATER_ALIASES } from "../src/laterData";
import { ROSTERS, Music, wanted } from "../src/music";
import { CORNERS, DURATION, PLATFORM_MAKES, Platform, TERMINALS, Terminal, type TerminalEvent } from "../src/terminal";

const run = (name = "EventTerminal_EventTerminalCrystal1") => { const log: TerminalEvent[] = [], t = new Terminal(name, 0, 0, (e) => log.push(e)); return { t, log }; };

describe("the event terminal", () => {
  it("is won by staying inside for three quarters of its time, and leaves a chest two seconds on", () => {
    const { t, log } = run(); expect(t.use()).toBe(true); expect(t.use()).toBe(false);
    let s = 0; while (!t.done && s < 200) { t.update(0.05, 1); s += 0.05; }
    expect(s).toBeCloseTo(90, 0); expect(t.on).toBe(0); expect(log.filter((e) => e === "beep").length).toBeGreaterThanOrEqual(10);
    for (let i = 0; i < 50; i++) t.update(0.05, 1);
    expect(log.slice(-4)).toEqual(["complete", "win", "shockwave", "chest"]); expect(t.use()).toBe(false);
  });
  it("counts back up while you're out, is lost after half a minute, and can be tried again", () => {
    const { t, log } = run(); t.use(); let s = 0;
    while (t.active && s < 200) { t.update(0.05, 10); s += 0.05; }
    expect(s).toBeCloseTo(DURATION / 4, 0); expect(log).toEqual(["start", "red", "lost"]); expect(t.use()).toBe(true);
    t.update(0.05, 41); expect(t.active).toBe(false);
  });
  it("holds each of its outputs for two seconds, in its own order", () => {
    for (const name of Object.keys(TERMINALS)) {
      const { t } = run(name), seen: number[] = []; t.use();
      for (let i = 0, was = 0; i < 3000; i++) { t.update(0.05, i % 2 ? 1 : 10); if (t.on !== was) { if (t.on) seen.push(t.on); was = t.on; } }
      const all = TERMINALS[name].seq.filter((q) => q[0] === 3).map((q) => q[1]); expect(seen.slice(0, all.length)).toEqual(all);
      expect(seen[all.length]).toBe(all[2]); // round again from the sixth step
    }
    expect(CORNERS).toHaveLength(8);
  });
  it("is in the world with platforms whose monsters we have", () => {
    const names = new Set(Object.values(LATER_ALIASES));
    for (const n of [...Object.keys(TERMINALS), ...Object.keys(PLATFORM_MAKES)]) expect(SCENE_OBJECT_TILES[n]).toBeGreaterThan(0);
    for (const n of names) if (n.startsWith("EnemySpawnerPlatform")) expect(PLATFORM_MAKES[n]).toBeTruthy();
    for (const k of Object.values(PLATFORM_MAKES)) expect((ENEMY as Record<string, unknown>)[k]).toBeTruthy();
  });
  it("a platform makes one two seconds after a touch of power, and no more while it lives", () => {
    const p = new Platform(); expect(p.update(0.1, false, false)).toBe(false); expect(p.state).toBe("off");
    p.update(0.1, true, false); let n = 0; for (let i = 0; i < 25 && !n; i++) if (p.update(0.1, false, false)) { n++; p.mob = {}; }
    expect(n).toBe(1); expect(p.state).toBe("made");
    for (let i = 0; i < 60; i++) expect(p.update(0.1, true, true)).toBe(false);
    p.update(0.1, true, false); expect(p.state).toBe("making");
  });
});

describe("the later places' music", () => {
  it("each has its own, and an opening comes before the tune that goes on", () => {
    for (const [b, r] of [[9, "crystal"], [10, "passage"], [11, "excavation"]] as const) expect(wanted(null, [], new Map(), b, true)).toBe(r);
    expect(wanted("sea", [], new Map([["city", 200]]), 7, true)).toBe("city");
    let on: string | null = null; const log: [string, boolean][] = [], m = new Music({ playing: () => !!on, play: (f, rep) => { on = f; log.push([f, rep]); }, fade: () => { on = null; }, stop: () => { on = null; } });
    const areas = [{ roster: "terminal", dist: 1 }]; for (let i = 0; i < 30; i++) m.update(0.1, areas, new Map(), 9);
    expect(log).toEqual([[ROSTERS.terminal.intro, false]]); on = null; m.update(0.1, areas, new Map(), 9);
    expect(log[1]).toEqual([ROSTERS.terminal.tracks[0], true]);
  });
});
