import { describe, expect, it } from "vitest";
import { AFFIX, affixAt, beamPart } from "../src/affixes";
import { ENEMY, OPTIONAL_FILES } from "../src/config";
import { ITEM_OF_OID } from "../src/config";
import { CATTLE, HONKS, MOUNT_OF } from "../src/livestock";
import { SEA_WORM, stayWet } from "../src/worm";
import { BURST, FOE_FILES, FOE_SHIELD, HEAL, HIDE, LOB, lobSpots, ON_HIT, PLANT, RUSH, shellFile, shellState, shielded, turnTo } from "../src/foes";

describe("what enemies do besides biting", () => {
  it("is about enemies that exist and fight", () => {
    for (const t of [RUSH, BURST, LOB, HEAL, HIDE, PLANT, FOE_SHIELD, ON_HIT]) for (const k of Object.keys(t)) {
      expect(ENEMY[k], k).toBeTruthy();
      expect(ENEMY[k].damage, k).toBeGreaterThan(0);
    }
  });
  it("never needs pictures an older pick of the files lacks", () => { for (const f of FOE_FILES) expect(OPTIONAL_FILES).toContain(f); });
  it("throws the mummy's shells in a line past you", () => {
    const s = lobSpots(LOB.CavelingMummy.shells[0], LOB.CavelingMummy.line, 0, 0, 10, 0);
    expect(s.length).toBe(7);
    expect(s[6][0]).toBeCloseTo(11);
    expect(s.every(([, y]) => y === 0)).toBe(true);
  });
  it("scatters oil within its distances", () => {
    for (const [x, y] of lobSpots(LOB.RobotPatroller.shells[0], undefined, 0, 0, 5, 5)) { const d = Math.hypot(x - 5, y - 5); expect(d).toBeGreaterThanOrEqual(0.499); expect(d).toBeLessThanOrEqual(2.001); }
  });
  it("turns no faster than it may, the short way round", () => {
    const [x, y] = turnTo(1, 0, 0, 1, 30);
    expect((Math.atan2(y, x) * 180) / Math.PI).toBeCloseTo(30);
    const [a, b] = turnTo(-1, 0.01, -1, -0.01, 90);
    expect(a).toBeLessThan(-0.99); expect(b).toBeLessThan(0);
  });
  it("stops hits from three sides", () => {
    expect(shielded(270, 1, 0, 1, 0)).toBe(true);
    expect(shielded(270, 1, 0, 0, 1)).toBe(true);
    expect(shielded(270, 1, 0, -1, 0)).toBe(false);
  });
  it("cracks the snail's shell step by step", () => {
    expect([3510, 3506, 3502, 3500, 100].map(shellState)).toEqual(["healthy", "cracked", "damaged", "none", "none"]);
    expect(shellFile("healthy", "down")).toBe("snailShellCrystal_healthy.png");
    expect(shellFile("healthy", "side")).toBe("snailShellCrystal_side.png");
    expect(shellFile("cracked", "up")).toBe("snailShellCrystal_cracked_up.png");
  });
  it("puts a void caveling's power on the way to you", () => {
    for (const r of [0, 0.5, 0.999]) { const q = affixAt(AFFIX.orb.at, () => r); expect(q).toBeGreaterThan(0); expect(q).toBeLessThanOrEqual(1); }
    expect(beamPart(0)).toBe(0); expect(beamPart(AFFIX.beam.start + 5)).toBe(1); expect(beamPart(AFFIX.beam.start + AFFIX.beam.on)).toBe(0);
  });
  it("lets the Drohmble and the Orex be kept, saddled and honked", () => {
    for (const id of [1311, 1313]) { expect(CATTLE[CATTLE[id].baby!].adult).toBe(id); expect(ITEM_OF_OID[CATTLE[id].gives!]).toBeTruthy(); expect(HONKS[MOUNT_OF[id]]).toBeTruthy(); }
    for (const m of Object.values(MOUNT_OF)) { const e = Object.values(ENEMY).find((q) => q.gen?.id === m); expect(e?.gen?.parts?.some((p) => /Saddle$/.test(p.sprite))).toBe(true); expect(HONKS[m]).toBeTruthy(); }
    expect(OPTIONAL_FILES).toContain("camelMountSaddle_idle.png");
  });
  it("keeps the Searpent in the water", () => {
    expect(ENEMY.SerpentWormSegment).toMatchObject({ mode: "worm", aggressive: false });
    expect(SEA_WORM.n).toBe(18);
    expect(stayWet(1, () => true)).toBe(1);
    expect(stayWet(0, () => false)).toBe(null);
    const a = stayWet(0, (q) => Math.abs(q) > 1)!; expect(Math.abs(a)).toBeGreaterThan(1); expect(Math.abs(a)).toBeLessThan(1.4);
    expect(OPTIONAL_FILES.some((q) => q.startsWith("serpent"))).toBe(true);
  });
});