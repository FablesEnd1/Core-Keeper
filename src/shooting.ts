// How the enemies that shoot do it [data: RangeAttackStateAuthoring on each one's prefab; decompiled: RangeAttackStateSystem]: they
// stand and take aim, fire for a while, then need a moment before moving on. The rest before the next time starts after that.
// antic / time / end: those three in seconds; gap: between shots (without one it is a single go); n: shots at once; from: not at
// anyone nearer than this; ahead: how far in front the shot starts; near: what it does to whoever stands that close when it fires
export type Shooter = {
  antic: number; time: number; end?: number; gap?: number; n?: number; from?: number; ahead?: number; near?: number; breaks?: boolean;
  spread?: { kind: "random" | "fan" | "sweep"; by: number; max?: number };
};
const CASTER: Shooter = { antic: 0.6, time: 0.3, from: 2, ahead: 0.5 }, TENTACLE: Shooter = { antic: 0.35, time: 0.3, ahead: 0.5 };
export const SHOOTERS: Record<string, Shooter> = {
  CavelingSkirmisher: { antic: 0.5, time: 0.2, ahead: 0.25 },
  CavelingShaman: CASTER, CavelingScholar: CASTER, GhostScholar: CASTER, VoidCavelingShaman: CASTER,
  AncientGolem: { antic: 0.5, time: 0.2, end: 0.3, n: 3, ahead: 0.3, near: 0.75, spread: { kind: "fan", by: 30 } },
  CavelingAssassin: { antic: 0.3, time: 1, gap: 0.35, from: 3, ahead: 0.3, spread: { kind: "random", by: 20 } },
  CavelingHunter: { antic: 1.95, time: 0.3, from: 2, ahead: 0.5 },
  CrabEnemy: { antic: 0.5, time: 1.5, end: 0.5, gap: 0.4, spread: { kind: "random", by: 25 } },
  LavaButterfly: { antic: 0.5, time: 1 / 6, from: 2, ahead: 0.35 },
  MoldTentacle: TENTACLE, SmallTentacle: TENTACLE,
  RobotMiner: { antic: 1, time: 1, end: 1, gap: 0.1, ahead: 0.5, spread: { kind: "sweep", by: 30, max: 75 } },
  OrbitalTurret: { antic: 1 / 3, time: 0.4, gap: 0.35, from: 3, breaks: true },
};
export const SHOOTS: Shooter = { antic: 0.5, time: 0.3 }; // [guess: anyone not in there]

// how far off its aim (radians) each shot of go number `done` flies
export function shotAngles(S: Shooter, done: number, rnd: () => number): number[] {
  const s = S.spread, out: number[] = [], rad = Math.PI / 180;
  for (let i = 0; i < (S.n ?? 1); i++) {
    if (!s) out.push(0);
    else if (s.kind === "random") out.push((rnd() * 2 - 1) * s.by * rad);
    else if (s.kind === "fan") out.push((i === 0 ? 0 : i % 2 ? i : -(i - 1)) * s.by * rad);
    else {
      const max = s.max!, n = Math.floor(max / s.by) + 1, a = (done % n) * s.by; // there and back
      out.push(((Math.floor(done / n) % 2 ? max - a : a) - max / 2) * rad);
    }
  }
  return out;
}
export const shotsIn = (S: Shooter) => (S.gap ? Math.floor(S.time / S.gap + 1e-9) + 1 : 1);
