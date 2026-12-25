import { Container } from "pixi.js";
import { describe, expect, it } from "vitest";
import { HYDRA, HYDRAS, Hydra, facing, lavaLine, neckChain, neckPose, nextShot, sheltered, type HydraKind } from "../src/hydra";
import { type BossHost } from "../src/bosses";
import { NECK_CLIPS } from "../src/hydraClips";
import { parseMesh } from "../src/rig";

const world = (kind: HydraKind, log: string[] = []) => {
  const p = { x: 0, y: 0, alive: true }, w = { p, log, bait: null as { x: number; y: number } | null, dmg: 0, died: 0, hp: 0 };
  const quiet = new Proxy({}, { get: () => () => undefined }) as Record<string, unknown>;
  const host = new Proxy({
    T: 16, layer: new Container(), glow: new Container(), player: () => p, water: () => false, wall: () => false, biome: () => HYDRAS[kind].biome, bait: () => w.bait, smash: () => { w.bait = null; }, tex: () => undefined, file: () => undefined,
    hurt: (d: number) => { w.dmg += d; }, died: () => { w.died++; }, sfx: (n: string) => { log.push(n); },
  } as Record<string, unknown>, { get: (t, k: string) => t[k] ?? quiet[k] }) as unknown as BossHost;
  return { w, host };
};

describe("a model that bends", () => {
  it("is read whether two joints or four move each corner", () => { // (the hydras' tongue has two)
    for (const joints of [2, 4]) {
      const n = 2, b = new DataView(new ArrayBuffer(48 + 16 + n * joints * 8)); // places and normals, then a colour and a spot, then the joints
      b.setFloat32(24, 3, true); b.setUint8(48, 255); b.setUint8(56, 51);
      for (let i = 0; i < n; i++) for (let k = 0; k < joints; k++) { b.setFloat32(64 + i * joints * 8 + k * 4, 1 / joints, true); b.setUint32(64 + i * joints * 8 + joints * 4 + k * 4, k + i, true); }
      const hex = [...new Uint8Array(b.buffer)].map((x) => x.toString(16).padStart(2, "0")).join(""), no = "0/0/0/0";
      const ch = ["0/0/0/3", "0/12/0/3", no, "1/0/2/4", "1/4/1/2", no, no, no, no, no, no, no, `2/0/0/${joints}`, `2/${joints * 4}/10/${joints}`].map((c) => { const [s, o, f, d] = c.split("/"); return `- stream: ${s}\n  offset: ${o}\n  format: ${f}\n  dimension: ${d}\n`; }).join("");
      const m = parseMesh(`${ch}m_VertexCount: ${n}\nm_IndexBuffer: 000001000000\nfirstByte: 0\n indexCount: 3\n_typelessdata: ${hex}\n`)!;
      expect(m.pos[3]).toBe(3); expect(m.ao[0]).toBe(1); expect(m.ao[1]).toBeCloseTo(0.2);
      expect(m.skin![8]).toBe(1); expect(m.skin![9]).toBeCloseTo(1 / joints); expect(m.skin![6 + 1]).toBeCloseTo(joints === 4 ? 0.25 : 0);
    }
  });
});

describe("the hydras", () => {
  it("takes its attacks in the game's order", () => {
    const run = (k: HydraKind, n: number) => Array.from({ length: 6 }, (_, c) => nextShot(k, c, n));
    expect(run("nature", 1)).toEqual(["beam", "rocks", "nili", "beam", "rocks", "nili"]);
    expect(nextShot("nature", 2, 1, "rocks")).toBe("wave"); // always right after the rocks, and not counted [decompiled: HydraBossSystem]
    expect(run("sea", 1)).toEqual(["beam", "beam", "shard", "beam", "beam", "beam"]);
    expect(run("desert", 1)).toEqual(["beam", "beam", "lava", "beam", "beam", "lava"]);
    expect(run("void", 4)).toEqual(["beam", "traps", "beam", "traps", "beam", "traps"]);
    // ghosts don't make the special ones rarer
    expect(run("sea", 2)).toEqual(run("sea", 1)); expect(run("desert", 3)).toEqual(run("desert", 1));
    expect(run("nature", 3)).toEqual(["beam", "rocks", "beam", "beam", "rocks", "beam"]);
  });
  it("lays its lava in a line as long whether you are near or far", () => {
    for (const d of [3, 20]) {
      const l = lavaLine(d, 0, () => 0.9);
      expect(l).toHaveLength(9); expect(l[0].x).toBeCloseTo(2); expect(l[8].x).toBeCloseTo(14);
      expect(l[0].y).toBeCloseTo(0); expect(Math.abs(l[8].y)).toBeCloseTo(16 / 9);
    }
  });
  it("is stopped by what stands between", () => {
    const no = () => false;
    expect(sheltered(0, 0, 10, 0, no, [])).toBe(false);
    expect(sheltered(0, 0, 10, 0, no, [{ x: 7, y: 0.2 }])).toBe(true);
    expect(sheltered(0, 0, 10, 0, no, [{ x: 7, y: 3 }])).toBe(false);
    expect(sheltered(0, 0, 10, 0, (x) => x === 4, [])).toBe(true);
  });
  it("has a whole neck above the ground at rest, the head at the top, and none while under", () => {
    for (const c of Object.keys(NECK_CLIPS)) for (const n of neckChain(neckPose(c, 0.5), 30, 1, 1, 0.1, 0).chain) if (n) for (const v of [...n.at, ...n.rot, n.k]) expect(Number.isFinite(v)).toBe(true);
    const r = neckChain(neckPose("Idle", 0), 0, 1, 0, 0, 0), ys = r.chain.filter((c) => c).map((c) => c!.at[1]);
    expect(ys[0]).toBeGreaterThan(5); expect(ys.filter((y) => y > 0).length).toBeGreaterThan(7);
    expect(Math.max(...neckChain(neckPose("Idle", 0), 0, 0, 0, 0, 0).chain.map((c) => c?.at[1] ?? -9))).toBeLessThan(0);
    const q = facing([0, 0, 1], [0, 1, 0]); expect(Math.abs(q[3])).toBeCloseTo(1);
  });
  it("lives 800 tiles out, comes to its bait, loses its shield before its health, and comes back after dying", () => {
    const { w, host } = world("nature"), h = new Hydra(host, "nature", { hp: 1, damage: 1 });
    h.place(); expect(Math.abs(Math.hypot(h.x, h.y) - HYDRA.ring)).toBeLessThan(HYDRA.deviation);
    const x0 = h.x, y0 = h.y; let far = 0;
    for (let i = 0; i < 3000; i++) { w.p.x = h.x + 100; w.p.y = h.y; h.update(0.1); far = Math.max(far, Math.hypot(h.x - x0, h.y - y0)); }
    expect(far).toBeGreaterThan(50);
    expect(Math.abs(Math.hypot(h.x, h.y) - HYDRA.ring)).toBeLessThan(HYDRA.deviation + 35);
    w.bait = { x: h.x + 20, y: h.y }; w.p.x = h.x + 23; w.p.y = h.y;
    for (let i = 0; i < 300 && h.mode === "roam"; i++) h.update(1 / 30);
    expect(h.mode).toBe("fight"); expect(w.bait).toBe(null);
    for (let i = 0; i < 90; i++) h.update(1 / 30);
    const m = h.main!; expect(h.hit(m.full + 5000, m.x, m.y)).toBe(true);
    expect(h.hp).toBe(h.max); expect(m.st).toBe("weak");
    h.hit(1000, m.x, m.y); expect(h.hp).toBe(h.max - 1000);
    h.hit(1e6, m.x, m.y); expect(h.dying).toBeGreaterThanOrEqual(0);
    for (let i = 0; i < 300; i++) h.update(1 / 30);
    expect(w.died).toBe(1); expect(h.mode).toBe("roam"); expect(h.hp).toBe(h.max);
  });
  it("uses all its attacks and hurts you, and the later ones bring ghosts", () => {
    for (const [kind, n] of [["nature", 1], ["sea", 2], ["desert", 3], ["void", 4]] as const) {
      const { w, host } = world(kind), h = new Hydra(host, kind, { hp: 1, damage: 1 }), seen = new Set<string>();
      h.place(); w.p.x = h.x + 6; w.p.y = h.y + 2; h.engage({ x: h.x, y: h.y });
      for (let i = 0; i < 6000; i++) { h.update(1 / 30); for (const q of h.necks) if (q.st === "shot") seen.add(q.shot); }
      expect(h.necks.length).toBe(n); expect(w.dmg).toBeGreaterThan(0);
      expect([...seen]).toEqual(expect.arrayContaining(kind === "nature" ? ["beam", "rocks", "wave"] : kind === "sea" ? ["beam", "shard"] : kind === "void" ? ["beam", "traps", "lava", "shard", "rocks", "wave"] : ["beam", "lava"]));
    }
  });
  it("Oblidra lives north in the Excavation, and its pools of void chase you, hurt and go away", () => {
    const { w, host } = world("void"), h = new Hydra(host, "void", { hp: 1, damage: 1 });
    expect(h.max).toBe(160092); h.place(); expect(h.y).toBeLessThan(-1300); expect(Math.abs(Math.hypot(h.x, h.y) - 1450)).toBeLessThan(20);
    w.p.x = h.x + 30; w.p.y = h.y; h.engage({ x: h.x, y: h.y });
    for (const n of h.necks) n.shotCd = 1e9;
    h.egg = { x: w.p.x, y: w.p.y, t: 0, traps: 3 }; for (let i = 0; i < 61; i++) h.update(1 / 30);
    expect(h.traps).toHaveLength(3); expect(w.dmg).toBe(338);
    w.p.x += 6; const far = () => Math.min(...h.traps.map((q) => Math.hypot(q.x - w.p.x, q.y - w.p.y))), d0 = far();
    for (let i = 0; i < 250 && w.dmg <= 338; i++) h.update(1 / 30);
    expect(far()).toBeLessThan(d0); expect(w.dmg).toBeGreaterThan(338);
    for (let i = 0; i < 300; i++) h.update(1 / 30);
    expect(h.traps).toHaveLength(0);
  });
});
