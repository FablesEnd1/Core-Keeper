// The weapons from past the Great Wall: how their shots fly, and what the ones that build up a charge do with it
// [data: each *ProjectileEntity / weapon prefab; decompiled: ProjectileAspect.GetSpeed, ProjectileSystem, RangeWeaponSlot,
// MortarProjectileSystem, ExplosiveSystem (chained blasts), ConditionExtensions (the caps), BeamTargetUpdateSystem, ChainBeamTargetsSystem]
type Key = [t: number, v: number, inSlope: number, outSlope: number];
export type Flight = {
  life?: number; // seconds (10 if not given)
  r?: number; // how far from it things are hit, in tiles
  curve?: Key[]; // its speed over its life
  pingPong?: number; // turns round every so many seconds
  bounces?: number; // off walls and enemies
  walls?: number; // the damage it does to a wall in its way; it flies on if that breaks it
  pull?: number; // draws enemies in from this far
  shards?: { min: number; max: number; mul: number; shot: number }; // what it breaks into when it hits
  cloud?: boolean; // leaves a curse cloud where it ends
  siphon?: boolean; // feeds you mana while enemies are near it
  tint?: number;
};
// by the projectile's number
export const FLIGHT: Record<number, Flight> = {
  9225: { r: 0.3, curve: [[0, 0.5, 6.7557, 6.7557], [0.07033, 0.99912, 0.05848, 0.05848], [0.4, 0, -0.01771, -0.01771], [1, 0, 0, 0]] }, // a bubble: slows, then hangs there
  9253: { life: 6, pingPong: 0.5 }, // the razor flake saws back and forth
  9258: { r: 1, curve: [[0, 0.5, 0.07653, 0.07653], [0.18435, 0.99495, -0.09599, -0.09599]], pull: 3, tint: 0x9a5cff },
  9211: { life: 1.1, r: 0.5, walls: 1000 },
  9282: { life: 0.5 },
  9278: { life: 1 }, 9277: { life: 1 }, 9279: { life: 1 },
  9276: { life: 0.8, shards: { min: 1, max: 3, mul: 0.25, shot: 9290 } },
  9290: { life: 0.6, r: 0.1 },
  9227: { r: 0.8, curve: [[0, 0.5, 6.7557, 6.7557], [0.07033, 0.99912, 0.05848, 0.05848], [0.4, 0, -0.01771, -0.01771], [1, 0, 0, 0]] }, // the Hoppet's bubble
  // the harpoon flies out and back [data: HarpoonLineProjectileEntity speedCurve1, lifetime 0.6; approximation: straight back, not to where you are by then]
  18768: { life: 0.6, r: 0.1, curve: [[0.00098, 1.1, 0, 0], [0.3, 1.1, 0, -5.5], [0.5, 0, 0.0052, 0.0052], [0.7, -1, -5, 0], [0.95, -1, 0, 100], [0.96, 0, 100, 0.44]] },
  9286: { life: 0.8, bounces: 3 },
  9289: { life: 0.5, cloud: true },
  9206: { life: 12, curve: [[0, 1, -3.01449, -3.01449], [0.44845, 0, -0.00252, -0.00252], [1, 0, 0.0002, 0.0002]], siphon: true },
};
// the ones that go through enemies without being charged
export const PIERCES = new Set([9210, 9275, 9258, 9211, 9290, 9206]);
export const SHOT_LIFE = 10;

function curveAt(k: Key[], t: number): number {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) {
    const [t0, v0, , m0] = k[i - 1], [t1, v1, m1] = k[i], d = t1 - t0, u = (t - t0) / d, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * d * m0 + (3 * u2 - 2 * u3) * v1 + (u3 - u2) * d * m1;
  }
  return k[k.length - 1][1];
}
/** What its speed is multiplied by, so many seconds after it was fired (the game reads the curve at 16 points). */
export function speedAt(f: Flight | undefined, age: number): number {
  if (!f) return 1;
  const back = f.pingPong && age % (f.pingPong * 2) >= f.pingPong - 0.005 ? -1 : 1;
  if (!f.curve) return back;
  const p = Math.min(1, Math.max(0, age / (f.life ?? SHOT_LIFE)));
  return back * curveAt(f.curve, Math.round(p * 15) / 15);
}

// ----- what builds up with each hit -----
// blasts: the Legendary Mortar's extra explosions; curse: the Legendary Scepter's burst; beam: % more for the Legendary Staff
export type StackKind = "blasts" | "curse" | "beam" | "pick"; // pick: the Legendary Pickaxe's storm
export const STACKS: Record<StackKind, { max: number; time: number; oneByOne: boolean }> = {
  blasts: { max: 8, time: 5, oneByOne: true }, curse: { max: 5, time: 5, oneByOne: true }, beam: { max: 400, time: 2.5, oneByOne: false }, pick: { max: 10, time: 5, oneByOne: true },
};
export class Stacks {
  private at = new Map<StackKind, { n: number; t: number }>();
  of(k: StackKind) { return this.at.get(k)?.n ?? 0; }
  add(k: StackKind, n = 1) { this.at.set(k, { n: Math.min(STACKS[k].max, this.of(k) + n), t: STACKS[k].time }); }
  take(k: StackKind) { const n = this.of(k); this.at.delete(k); return n; }
  clear() { this.at.clear(); }
  /** When its time is up one is lost and the time starts over; the beam loses all of it. */
  update(dt: number) {
    for (const [k, s] of this.at) if ((s.t -= dt) <= 0) {
      if (STACKS[k].oneByOne && s.n > 1) { s.n--; s.t = STACKS[k].time; } else this.at.delete(k);
    }
  }
}
/** The Legendary Mortar's extra blasts for so many charges: 3 around the first a tile off, then 5 two tiles off. */
export function chained(total: number, turn: () => number = Math.random): { dx: number; dy: number; at: number }[] {
  const out: { dx: number; dy: number; at: number }[] = [];
  let left = total;
  [3, 5].forEach((most, i) => {
    const n = Math.min(most, left), a0 = turn() * Math.PI * 2;
    for (let j = 0; j < n; j++) { const a = a0 + (j / n) * Math.PI * 2; out.push({ dx: Math.cos(a) * (i + 1), dy: Math.sin(a) * (i + 1), at: 0.2 * (i + 1) }); }
    left -= n;
  });
  return out;
}
/** The Legendary Scepter's charged burst by how many curses it saved up: how wide, and what its damage is multiplied by. */
export const CURSE_BURST = [{ r: 3, mul: 2 }, { r: 3, mul: 2.5 }, { r: 3, mul: 3 }, { r: 5, mul: 3.5 }, { r: 5, mul: 4 }, { r: 8, mul: 5 }];
export const CURSE_CLOUD = { life: 6, r: 1.5, first: 0.5, again: 1 }; // [data: CurseTrapEntity]
// [data: LegendaryStaffProjectileEntity; guess: that it is a share of your mana, given while an enemy is in reach: its system isn't in the decompiled code]
export const SIPHON = { every: 0.25, share: 0.2, near: 4, you: 10 };

// ----- charged swings -----
// held with the right button [data: SecondaryUse, LeaveTrail, AOEAttack; decompiled: QueueHitSystem, EquipmentSlot.GetSizeOfHitCollider, PlayerAttackRoutineSystem]
export type Swing = { time: number; tiers: number; area: number; dmg: number; move: number; push: boolean; trail?: { n: number; id: number }; storm?: boolean; orb?: boolean };
export const swingOf = (w: number[]): Swing => ({ time: w[0], tiers: w[1], area: w[2], dmg: w[3], move: w[4], push: !!w[5], trail: w[6] ? { n: w[6], id: w[7] } : undefined });
/** What a swing charged this far (0..1) multiplies the damage by. */
export const swingDamage = (s: Swing, w: number) => 1 + ((1 + w) * s.time * s.dmg - 1) * w;
/** The hit area of a swing charged this far: a spear reaches further, everything else grows. */
export function swingBox<B extends { base: number; extra: number; wide: number }>(b: B, s: Swing, w: number): B {
  const k = 1 + w + (s.area > 0 ? w * (s.area - 1) : 0);
  if (k <= 1) return b;
  return b.extra > 0 ? { ...b, extra: b.extra * k * 1.3 } : { ...b, base: b.base * (k - (k - 1) * (b.wide / 2)) };
}
/** How many crystals (or notes) it leaves in a line: 2, 4, 6 with each step. */
export const trailOf = (s: Swing, w: number) => (s.trail ? Math.floor((s.trail.n * Math.floor(w * s.tiers + 1e-6)) / s.tiers / 2) * 2 : 0);
export const TRAILS: Record<number, { mul: number; life: number; stun?: number; color: number }> = {
  9252: { mul: 0.3, life: 2, color: 0xe58cff }, 9267: { mul: 1, life: 0.5, stun: 25, color: 0x8ff0ff }, 9273: { mul: 0.3, life: 2, color: 0x7a3cff },
};
export const TRAIL_HIT = { r: 0.49, again: 1.25 };
export const STORM = { r: 2.8, each: 0.4, every: 0.25 }; // the legendary pickaxe's: tiles, seconds for each hit saved up, seconds between hits

// ----- beams -----
// end: only the first enemy in the way is hit; sticky: bends to one within a tile of the line; chain: jumps on to so many more, 5 tiles
// at a time; grow: starts this short and takes so long to reach all the way; fire: leaves flames at its end; body: physical, as a melee weapon
export type Beam = { fx?: string; reach: number; move: number; color: number; core: number; end?: boolean; sticky?: boolean; chain?: number; grow?: [number, number]; fire?: boolean; body?: boolean; ramp?: number; wide?: number };
export const CHAIN_REACH = 5;
export const LATER_BEAMS: Record<string, Beam & { mana: number }> = { // [the colours: each prefab's light; the flame's: guess]
  LaserDrillTool: { reach: 5, mana: 0, move: 0.4, color: 0xffa200, core: 0xfff0c0, end: true, sticky: true, body: true },
  LightningGun: { reach: 5, mana: 0, move: 0.4, color: 0xbaede4, core: 0xffffff, end: true, sticky: true, chain: 3, body: true },
  LegendaryStaff: { fx: "MagicBeamFX", reach: 10, mana: 6, move: 0.4, color: 0xce00ff, core: 0xffe0ff, end: true, ramp: 10 },
  Flamethrower: { reach: 4, mana: 0, move: 0.4, color: 0xff7a1a, core: 0xffe08a, grow: [1, 0.5], fire: true, wide: 3 },
};
/** Which enemies a chain jumps to from the first: the closest within reach of the last each time, none twice. */
export function chainFrom<T extends { x: number; y: number }>(first: T, all: T[], n: number, reach: number): T[] {
  const done = new Set<T>([first]), out: T[] = [];
  for (let at = first; out.length < n;) {
    let best: T | null = null, bd = reach;
    for (const q of all) { const d = Math.hypot(q.x - at.x, q.y - at.y); if (!done.has(q) && d <= bd) { bd = d; best = q; } }
    if (!best) break;
    done.add(best); out.push(best); at = best;
  }
  return out;
}
// where an arrow sheet's row for an angle (0 right, clockwise as on the screen) starts: see arrowArt in game.ts
export const arrowRow = (ang: number) => { const up = -Math.sin(ang), o = up * Math.abs(up); return o > 0.75 ? 20 : o > 0.25 ? 30 : o >= -0.25 ? 10 : o >= -0.75 ? 40 : 0; };
