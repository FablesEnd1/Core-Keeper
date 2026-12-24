import { describe, expect, it } from "vitest";
import { Music, MUSIC_FILES, ROSTERS, wanted } from "../src/music";

const none = new Map<string, number>();
// a pretend player whose tunes last 20 s
const deck = () => { const d = { log: [] as string[], left: 0, rep: false, fades: [] as number[], playing: () => d.left > 0, play: (f: string, r: boolean) => { d.log.push(f); d.left = 20; d.rep = r; }, fade: (s: number) => { d.fades.push(s); }, stop: () => { d.left = 0; } }; return d; };
const run = (m: Music, d: ReturnType<typeof deck>, secs: number, ...a: [Parameters<Music["update"]>[1], Map<string, number>, number, boolean?]) => { for (let t = 0; t < secs; t += 0.1) { if (d.left > 0 && !d.rep) d.left -= 0.1; m.update(0.1, ...a); } };

describe("music", () => {
  it("waits 15 s, then plays the biome's tunes with pauses, never one twice in a row", () => {
    const d = deck(), m = new Music(d);
    run(m, d, 14, [], none, 1);
    expect(d.log).toEqual([]);
    run(m, d, 200, [], none, 1);
    expect(d.log.length).toBeGreaterThan(5);
    d.log.forEach((f, i) => { expect(ROSTERS.slime.tracks).toContain(f); if (i) expect(f).not.toBe(d.log[i - 1]); });
  });
  it("a boss's theme starts close by, keeps on further out, and repeats", () => {
    const d = deck(), m = new Music(d);
    run(m, d, 30, [{ roster: "malugaz", dist: 12 }], none, 3);
    expect(m.now).toBe("stone");
    run(m, d, 2, [{ roster: "malugaz", dist: 9 }], none, 3);
    expect(d.log.at(-1)).toBe(ROSTERS.malugaz.tracks[0]);
    expect(d.rep).toBe(true);
    expect(d.fades.at(-1)).toBe(0.5);
    run(m, d, 2, [{ roster: "malugaz", dist: 19 }], none, 3);
    expect(m.now).toBe("malugaz");
    run(m, d, 1, [{ roster: "malugaz", dist: 21 }], none, 3);
    expect(m.now).toBe("stone");
    expect(d.fades.at(-1)).toBe(3);
  });
  it("the Hive Mother's goes before another boss's", () => {
    expect(wanted(null, [{ roster: "ghorm", dist: 2 }, { roster: "hive", dist: 14 }], none, 2, true)).toBe("hive");
  });
  it("small places need 120 tiles to start and 10 to keep", () => {
    expect(wanted("slime", [], new Map([["meadow", 100]]), 1, true)).toBe("slime");
    expect(wanted("slime", [], new Map([["meadow", 121]]), 1, true)).toBe("meadow");
    expect(wanted("meadow", [], new Map([["meadow", 11]]), 1, true)).toBe("meadow");
    expect(wanted("slime", [], new Map([["moss", 300]]), 1, true)).toBe("slime"); // moss is a stone biome place
  });
  it("is silent while you're dead", () => {
    const d = deck(), m = new Music(d);
    run(m, d, 20, [], none, 1);
    run(m, d, 4, [], none, 1, true);
    expect(d.playing()).toBe(false);
  });
  it("lists each file once", () => expect(new Set(MUSIC_FILES).size).toBe(MUSIC_FILES.length));
});