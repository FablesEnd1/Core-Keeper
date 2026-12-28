// What some enemies do besides walking, biting and shooting: rush at you, blow themselves up, call down shells, heal each other,
// hide, plant snares and hold up shields. The numbers are read off each one's prefab [data: ChargeAttackState, ExplodeState,
// ShootMortarProjectileState, HealOtherEntityState, PlaceObjectState, BushState, Shield, SupportsConditions]; how they are used is
// from the systems of the same names [decompiled]. game.ts runs them (foeTurn).

// mul: how many times its walking speed. at: how near you have to be. steer: degrees a second it can turn on the way, until as near
// as the second number. strike: the blow it ends with (once within at, unless it always does; after antic seconds, lunging)
export type Rush = {
  at: number; windup: number; mul: number; time: number; end: number; collide?: number; cd: [number, number]; damage: number; r: number; push: number;
  back?: number; steer?: [number, number]; tile?: number; strike?: { at: number; always?: boolean; antic: number; time: number; lunge: number; tile?: number };
};
// a turn rate of 0 in the data is no limit
const FREE = 100000;
export const RUSH: Record<string, Rush> = {
  BombScarab: { at: 3, windup: 0.5, mul: 8, time: 0.4, end: 0.5, cd: [1, 3], damage: 226, r: 1, push: 1 },
  GoldenBombScarab: { at: 3.5, windup: 0.5, mul: 7, time: 0.8, end: 0.6, cd: [1, 3], damage: 226, r: 1, push: 1, steer: [FREE, 1.5] },
  Mimite: { at: 6, windup: 1, mul: 16, time: 3, end: 0, collide: 1, cd: [1, 1], damage: 270, r: 0.5, push: 1.3, steer: [FREE, 1.5], tile: 1205 },
  CicadaEnemy: { at: 4, windup: 1, mul: 3.3, time: 0.6, end: 0.8, cd: [2, 3], damage: 381, r: 2, push: 5, strike: { at: 2.5, antic: 0, time: 0, lunge: 0, tile: 3629 } },
  CicadaEnemyNature: { at: 6, windup: 1, mul: 3.3, time: 0.6, end: 0.8, cd: [3, 5], damage: 226, r: 2, push: 5, strike: { at: 2.5, antic: 0, time: 0, lunge: 0, tile: 2458 } },
  VoidCavelingBrute: { at: 10, windup: 1, mul: 4, time: 1, end: 0, cd: [3, 5], damage: 884, r: 2, push: 2, strike: { at: 2.5, always: true, antic: 0.56, time: 0.4, lunge: 3, tile: 1386 } },
  RobotMiner: { at: 13, windup: 1, mul: 18, time: 1, end: 0.5, cd: [3, 3], damage: 441, r: 0.5, push: 1.3, back: 0.5, steer: [135, 1], tile: 1526 },
};
// at half its health, with someone within 20 tiles, it lights itself; no loot then
export const BURST: Record<string, { at: number; time: number; damage: number; tile: number; r: number; puff: string }> = {
  BombScarab: { at: 20, time: 1, damage: 646, tile: 998, r: 3, puff: "Explosion_Large" },
  GoldenBombScarab: { at: 20, time: 1, damage: 646, tile: 998, r: 2, puff: "Explosion_Fiery" },
};
// shells from above. line: along the way to you, a little past; scatter: how far from you they land
export type Lob = { n: number; fall: number; r: number; damage: number; scatter: [number, number]; oil?: boolean; fire?: boolean; buzz?: boolean };
export const LOB: Record<string, { range: number; antic: number; time: number; cd: [number, number]; gap: number; line?: number; anim?: string; fights?: boolean; blind?: boolean; self?: boolean; shells: Lob[] }> = {
  CavelingMummy: { range: 15, antic: 0.45, time: 2, cd: [2, 3], gap: 0.1, line: 1.1, anim: "attack", fights: true, blind: true, shells: [{ n: 7, fall: 0.5, r: 0.6, damage: 195, scatter: [0, 0] }] },
  // oil twice, then fire [decompiled: RobotPatrollerBehaviour]
  RobotPatroller: { range: 10, antic: 0.2, time: 0.2, cd: [1, 1], gap: 0.2, anim: "rangedAttack", shells: [
    { n: 3, fall: 1, r: 1.75, damage: 192, scatter: [0.5, 2], oil: true }, { n: 3, fall: 1, r: 1.75, damage: 192, scatter: [0.5, 2], oil: true }, { n: 1, fall: 1.5, r: 1.75, damage: 352, scatter: [0, 0], fire: true }] },
  // a buzz around itself that pulls, then bursts
  CicadaEnemy: { range: 10, antic: 0, time: 4, cd: [8, 14], gap: 0, self: true, blind: true, shells: [{ n: 1, fall: 2.5, r: 8, damage: 450, scatter: [0, 0], buzz: true }] },
  CicadaEnemyNature: { range: 10, antic: 0, time: 4, cd: [10, 18], gap: 0, self: true, blind: true, shells: [{ n: 1, fall: 2.5, r: 8, damage: 240, scatter: [0, 0], buzz: true }] },
};
export const HEAL: Record<string, { at: number; antic: number; time: number; hp: number; cd: [number, number] }> = {
  CavelingScholar: { at: 8, antic: 0.3, time: 4, hp: 338, cd: [4, 5] }, // (the ghost scholar is a minion of yours: see minions.ts)
};
export const PLANT: Record<string, { kind: string; ground: number; time: number; cd: [number, number]; max: number }> = {
  CavelingGardener: { kind: "SnarePlant", ground: 8, time: 0.75, cd: [15, 20], max: 5 },
};
// out of a fight and with nobody looking it sits down as a bush (or digs itself in), and gets up when you come near enough
export const HIDE: Record<string, { go: number; leave: number; near: number; time: [number, number]; peek: number; rest: [number, number] }> = {
  CavelingHunter: { go: 0.17, leave: 0.17, near: 8, time: [13, 16], peek: 2, rest: [3, 4] }, // near: [data: NearbyEntitiesTracker radius 8; decompiled: BushStateSystem.ShouldLeaveState: distance 0 is any player it tracks]
  Mimite: { go: 0.7, leave: 0.6, near: 4, time: [240, 300], peek: 0, rest: [5, 5] },
};
// color: [data: EnergyShield color]; the turret's turns with its aim, the miner's with its body [decompiled: OrbitalTurret, RobotMiner]
export const FOE_SHIELD: Record<string, { arc: number; up: "fight" | "shoot"; color: number; aims?: boolean }> = { RobotMiner: { arc: 270, up: "fight", color: 0x6fd0ff }, OrbitalTurret: { arc: 270, up: "shoot", color: 0xff6a10, aims: true } };
/** How far a shield has unfolded after `dt` more seconds, 0 to 1 [data: deployDuration 0.3]; its arc is that smoothed [decompiled: EnergyShield] */
export const unfold = (was: number, up: boolean, dt: number) => Math.max(0, Math.min(1, was + ((up ? 1 : -1) * dt) / 0.3));
export const unfolded = (x: number) => x * x * (3 - 2 * x);
// what a hit of theirs leaves you with: poison 15 s, a slide 6 s, burning, held fast 4 s [decompiled: EntityUtility.GetConditionsToApply]
export const ON_HIT: Record<string, { poison?: boolean; slip?: boolean; burn?: number; snare?: boolean }> = {
  PoisonSlimeBlob: { poison: true }, InfectedCaveling: { poison: true }, CavelingMummy: { poison: true }, SlipperySlimeBlob: { slip: true }, CrabEnemy: { slip: true },
  LavaSlimeBlob: { burn: 26 }, LavaButterfly: { burn: 24 }, SnarePlant: { snare: true },
};
export const SNARE_TIME = 4, SLIP_TIME = 6;
// whose shots stun you, 2 s [data: MoldTentacleEntity ChanceOnRangeShotToStun 106, so always]
export const SHOT_STUNS = new Set(["MoldTentacle"]);
// shots whose prefab has a plain picture instead of an animated one: file, x, y, width, height, how many side by side, a second
// [data: Spear/Mold/BunnyPoisonDartProjectile.prefab; approximation: turned to where it flies (the game has a picture for each way), the speed]
export const SHOT_PIC: Record<number, [string, number, number, number, number, number, number]> = { 9242: ["Throwing_spear.png", 0, 0, 20, 20, 4, 10], 9222: ["moldProjectile.png", 0, 0, 8, 8, 6, 12], 9205: ["bunny_projectile.png", 12, 6, 8, 3, 1, 1] };
// the stars over someone stunned: 7 pictures, 20 a second, their size over 2.05 s [data: StunEffect.anim, ConditionEffects.prefab]
export const STARS = { file: "StunEffect.png", up: 1.5, frames: 7, fps: 20, size: [[0, 0], [0.05, 0.8], [0.65, 1], [1.05, 0.9], [1.55, 0.4], [2, 0]] as [number, number][] };
export const starSize = (t: number) => { const k = STARS.size; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (t - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); return 0; };
// these only hurt you by what is in this file, not by touch
export const OWN_ATTACK = new Set([...Object.keys(BURST), "Mimite", "CicadaEnemy", "CicadaEnemyNature", "CavelingMummy", "RobotPatroller"]);
// the big cicadas never stand still [approximation: the game sends them along a path tile by tile]
export const ROAMS = new Set(["CicadaEnemy", "CicadaEnemyNature"]);
// the big crystal snail's shell: ten hits, whatever hits it, then it is open [data: ActAsDestructibleWhileAboveHealthThreshold 0.9972]
export const SNAIL = { kind: "CrystalBigSnail", bare: 3500, hits: 10 };
export type ShellState = "healthy" | "cracked" | "damaged" | "none";
export const shellState = (hp: number): ShellState => { const k = (hp - SNAIL.bare) / SNAIL.hits; return k > 0.66 ? "healthy" : k > 0.33 ? "cracked" : k > 0 ? "damaged" : "none"; };
export const SHELL_PIVOT = { down: [0.5, 0.26786], side: [0.61111, 0.45652], up: [0.5, 0.34615] } as const;
export const shellFile = (s: ShellState, dir: "down" | "side" | "up") => `snailShellCrystal${s === "healthy" ? (dir === "down" ? "_healthy" : "") : `_${s}`}${dir === "down" ? "" : `_${dir}`}.png`;
export const FOE_FILES = [...(["healthy", "cracked", "damaged"] as const).flatMap((s) => (["down", "side", "up"] as const).map((d) => shellFile(s, d))), "snarePlant_segment_idle.png", "amoebaBomb_idle.png"];
export const PIC_FILES = ["Throwing_spear.png", "moldProjectile.png", "bunny_projectile.png"];

// where a volley comes down, in tiles
export const lobSpots = (sh: Lob, line: number | undefined, x: number, y: number, tx: number, ty: number, rand = Math.random): [number, number][] =>
  Array.from({ length: sh.n }, (_, i) => {
    if (line) { const k = ((i + 1) / sh.n) * line; return [x + (tx - x) * k, y + (ty - y) * k]; }
    const a = rand() * Math.PI * 2, r = sh.scatter[0] + rand() * (sh.scatter[1] - sh.scatter[0]);
    return [tx + Math.cos(a) * r, ty + Math.sin(a) * r];
  });
// a direction turned towards another, by at most so many degrees
export const turnTo = (dx: number, dy: number, tx: number, ty: number, deg: number): [number, number] => {
  const a = Math.atan2(dy, dx); let d = Math.atan2(ty, tx) - a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  const m = (deg * Math.PI) / 180, b = a + Math.max(-m, Math.min(m, d));
  return [Math.cos(b), Math.sin(b)];
};
// whether a hit from there lands on the shield it holds out where it looks
export const shielded = (arc: number, fx: number, fy: number, hx: number, hy: number) => {
  const d = Math.hypot(hx, hy) || 1;
  return (Math.acos(Math.max(-1, Math.min(1, (hx * fx + hy * fy) / d))) * 180) / Math.PI < arc / 2;
};

// Who idles about a friend: whom, how near and far from it they pick a place, for how long they walk at most, and from how
// far they see it [data: CavelingSkirmisherEntity RandomFollowStateAuthoring, NearbyEntitiesTrackerAuthoring; decompiled: RandomFollowStateSystem]
export const FOLLOWS: Record<string, { whom: string; min: number; max: number; walk: number; sees: number }> = {
  CavelingSkirmisher: { whom: "CavelingSpearman", min: 2, max: 5, walk: 2, sees: 8 },
};
/** The next place to idle to: about the friend, or about itself with none near */
export const followGoal = (f: { min: number; max: number }, self: { x: number; y: number }, friend: { x: number; y: number } | undefined, rnd: () => number = Math.random) => {
  const a = rnd() * Math.PI * 2, d = f.min + rnd() * (f.max - f.min), o = friend ?? self;
  return { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d };
};
// in the larva set the larvae take you for one of theirs, and in the slime king's the slimes [decompiled: UpdateFactionSystem; data:
// factions 1 and 3]. Their bosses are of those factions too, but they fight on here
export const isKin = (kind: string, larvae: boolean, slimes: boolean) =>
  (larvae && /^(larva|BigLarva|AcidLarva|HiveLarva|HiveBigLarva)/.test(kind)) || (slimes && /^(slime$|redslime$|\w*SlimeBlob$)/.test(kind));
// what an aura of yours does to what stands in it: seconds until it hurts next, and whether it does now [decompiled:
// DealDamageFromConditionSystem: after 1 s and then every 2]
export const auraTick = (left: number | undefined, dt: number): [number, boolean] => { const t = (left ?? 1) - dt; return t <= 0 ? [t + 2, true] : [t, false]; };
export const AURA_REACH = 5; // tiles [decompiled: AuraConditionsSystem]
// what the void set keeps: 300 % of each hit, up to a limit [decompiled: EntityUtility 2198; approximation: hits add up, and each starts the 2 s anew]
export const amassed = (had: number, hit: number, limit: number) => Math.min(limit, had + 3 * Math.max(0, hit));
