// Summoned minions [data: BatMinionEntity, MinionPickaxeEntity, MinionFireMiteEntity, the Tome*Entity prefabs; decompiled:
// MinionExtensions, SummoningWeaponSlot, MinionSummonAndDismissSystem, MinionHandlerSystem, MoveToPositionFromCommandStateSystem].
// A tome calls one; each keeps back part of your mana for as long as it is out. They follow and fight like a pet does.
// The jellyfish and the hand circle you instead and hurt what they touch [decompiled: MinionOrbitStateSystem].
import { Pet, type PetHost, type PetInfo } from "./pets";

type Attack = { from: number; antic: number; hit: number; cd: number; dealAt?: number; ahead?: number; r?: number };
export type MinionInfo = PetInfo & { atk: Attack; entity: string; word: string; mult: number; burns?: boolean; digs?: boolean;
  shots?: number; spread?: number; poison?: number; // so many shots at once, degrees apart; its chance to poison for each point of (5 + level)
  orbit?: { r: number; speed: number; hit: number; wait: number }; rays?: boolean }; // tiles, radians a second, tiles, seconds; rays: hurts all that's near over time
const fights = { from: 1.5, dealAt: 0.05, ahead: 0.4, r: 0.8, cd: 1 };
// by the tome's object; mult: damageMultiplier, high: how far up it is drawn, word: what the tome's text calls it
// what each plays as it appears [data: MinionBase.spawnSound of its prefab; a ghost has none]
export const MINION_SOUNDS: Record<string, string> = {
  BatMinion: "spawnBatMinion", MinionExplosive: "spawnSkeletonMinion", MinionFireMite: "spawnFireMiteMinion", MinionMelee: "spawnSkeletonMinion",
  MinionOrbiting: "spawnJellyFishMinion", MinionPickaxe: "spawnPickaxeMinionSfx", MinionPoison: "spawnPoisonMinion", MinionRadiation: "spawnHandMinion",
};
// what flies behind each, and how high [data: the ParticleEffectSpawners of their prefabs; decompiled: FireMiteMinion: the last only over pits and water]
export const MINION_TRAILS: Record<string, [string, number, "pit"?][]> = {
  BatMinion: [["MinionTrailOrange", 0.875]], MinionPickaxe: [["MinionTrailWhite", 0.622]], MinionMelee: [["MinionTrailGreen", 0.5]], MinionExplosive: [["MinionTrailGreen", 0.5]],
  MinionFireMite: [["MinionTrailOrange", 0.5], ["FireSmokeSmallTrail", 0.5], ["FireMitePitWalk", 0.125, "pit"]], MinionPoison: [["MinionTrailPink", 0.875], ["PoisonEffect", 0.375]],
  MinionOrbiting: [["MinionTrailBlue", 0.622], ["Sparks", 0.622]], MinionRadiation: [["MinionTrailGreen", 0.622], ["RadiationEffect", 0.0625]],
};
// the soft light each throws on the ground: half the size of its picture [data: IndirectLightSprite, emissiveColor]
export const MINION_LIGHT: [number, number, number] = [0.44118, 0.15619, 0.84906];
export const MINIONS: Record<string, MinionInfo> = {
  TomeOfRange: { entity: "BatMinion", word: "ranged bat", kind: "range", speed: 5, keep: [3, 8], flies: true, high: 0.8125, base: {}, see: 9.5, mult: 1, atk: { from: 8, antic: 0.25, hit: 0.41, cd: 1 } }, // (hit: attackDuration 0.21 + endDuration 0.2)
  TomeOfMining: { entity: "MinionPickaxe", word: "mining spectral-pickaxe", kind: "melee", speed: 5, keep: [1, 1.5], flies: true, base: {}, see: 9.5, mult: 0.6, digs: true, atk: { ...fights, antic: 0.1, hit: 0.65 } },
  TomeOfFire: { entity: "MinionFireMite", word: "melee fire mite", kind: "melee", speed: 5, keep: [1, 1.5], flies: true, base: {}, see: 9.5, mult: 1.1, burns: true, atk: { ...fights, antic: 0.2, hit: 0.53 } },
  TomeOfMelee: { entity: "MinionMelee", word: "melee skeleton", kind: "melee", speed: 5, keep: [1, 1.5], base: {}, see: 9.5, mult: 1.3, atk: { ...fights, antic: 0.3, hit: 0.53 } },
  TomeOfPoison: { entity: "MinionPoison", word: "ranged plant", kind: "range", speed: 5, keep: [3, 8], base: {}, see: 9.5, mult: 0.9, shots: 3, spread: 20, poison: 3.55, atk: { from: 8, antic: 0.25, hit: 0.41, cd: 1 } },
  TomeOfOrbit: { entity: "MinionOrbiting", word: "orbiting jellyfish", kind: "buff", speed: 5, keep: [0, 0], flies: true, base: {}, mult: 1, orbit: { r: 2, speed: 2.5, hit: 0.75, wait: 0.5 }, atk: { ...fights, antic: 0, hit: 0 } },
  TomeOfRadiation: { entity: "MinionRadiation", word: "orbiting, radioactive spectral-hand", kind: "buff", speed: 5, keep: [0, 0], flies: true, base: {}, mult: 0.65, rays: true, orbit: { r: 2, speed: 2.5, hit: 0.75, wait: 0.5 }, atk: { ...fights, antic: 0, hit: 0 } },
};
// the ghost the Legendary Bow calls up from what it kills: on your side for 15 s [data: GhostScholarEntity; decompiled: UpdateHealthFromBufferSystem]
export const GHOST = { life: 15, dmg: 184 };
MINIONS.Ghost = { entity: "GhostScholar", word: "ghost", kind: "range", speed: 3, keep: [4, 6], base: {}, see: 8, mult: 1, atk: { from: 8, antic: 0.6, hit: 0.3, cd: 2.5 } };
export const RAYS = { reach: 5, every: 1 }; // [approximation: how far, like the other auras]
export const poisonOf = (k: MinionInfo, level: number) => (k.poison ?? 0) * (5 + level); // % [decompiled: GetChanceToApplyPoison]
export const TOME = { windup: 0.55, reach: 12, cooldown: 0.1 }; // seconds, tiles [data: windupTime; decompiled: SummoningWeaponSlot]
export const CURSE = { more: 40, time: 8 }; // what a scepter's hit makes minions do more, in %, and for how long
export const OIL = 69, OIL_FIRE = { life: 7, r: 0.49, every: 0.2 }; // burning oil [data: OilFireTrapEntity; decompiled: FireSpreadingSystem]
export const FIRE_FLOOR = { life: 5, r: 1, wait: 1, again: 0.5 }; // burning ground [data: NapalmEntity]

export const minionBase = (mult: number, level: number) => Math.round((27 + level * 3) * mult);
export const minionCost = (level: number) => 27 - Math.round(Math.min(level, 12)); // the mana each keeps back
// what a tool of a level mines, x 1.2 [decompiled: ConditionExtensions.GetMiningDamage, DamageObjectStateAuthoring.LevelToTileDamage]
export const minionDig = (level: number) => {
  const n = level / 2 + 0.5;
  return Math.round(Math.round(Math.round(5 * (4 + 3 * n + 3 * n ** 2) - 20) * 0.7) * 1.2);
};
export const burnOf = (level: number) => 10 + level * 3; // [decompiled: ConditionExtensions.GetApplyBurning]
// the mana one, or all of them, keep back with so many % off: each rounded, and at least 1
export const heldBack = (costs: number[], off: number) => costs.reduce((a, b) => a + Math.max(1, Math.round(b * (1 - Math.max(0, Math.min(100, off)) / 100))), 0);

export type MinionHost = PetHost & {
  wall: (x: number, y: number) => boolean;
  dig: (m: Minion, x: number, y: number, ux: number, uy: number) => void;
  ring?: { x: number; y: number; i: number; n: number; t: number }; // you, which of how many that circle you it is, the time
  touch?: (x: number, y: number, r: number, dmg: number) => boolean; // like strike: whether there was anything
};
const TRIES = 8;
let made = 0;
export class Minion extends Pet {
  readonly n = made++; // which came first
  age = 0;
  goal: { x: number; y: number } | null = null; // where it was sent
  target: object | null = null; // the enemy it was sent at
  private wait = 0; private swinging = false; private tries = 0; private still = 0;
  readonly tome: string; readonly level: number;
  constructor(tome: string, level: number, x: number, y: number) { super(MINIONS[tome].entity, x, y, MINIONS[tome]); this.tome = tome; this.level = level; }
  get kind() { return MINIONS[this.tome]; }
  send(x: number, y: number) { this.goal = { x, y }; this.tries = this.still = 0; }
  update(dt: number, dmg: number, h: MinionHost, run = 1, haste = 1) {
    this.age += dt;
    if (this.kind.orbit) return this.circle(dt, dmg, h, haste);
    if (this.goal && this.march(dt, h, this.goal)) return;
    super.update(dt, dmg, h, run, haste);
  }
  private hitIn = 0; private showT = 0;
  private circle(dt: number, dmg: number, h: MinionHost, haste: number) {
    const o = this.kind.orbit!, g = h.ring!, a = (g.i / Math.max(1, g.n)) * Math.PI * 2 + g.t * o.speed;
    this.x = g.x + Math.cos(a) * o.r; this.y = g.y + Math.sin(a) * o.r;
    this.goal = null;
    this.hitIn -= dt * haste;
    this.showT -= dt;
    if (this.hitIn <= 0 && h.touch?.(this.x, this.y, o.hit, dmg)) { this.hitIn = o.wait; this.showT = 0.6; this.play("attack", true); }
    else if (this.showT <= 0) this.play("idle");
  }
  // on its way to where it was sent; a pickaxe digs through the walls in between
  private march(dt: number, h: MinionHost, g: { x: number; y: number }): boolean {
    const dx = g.x - this.x, dy = g.y - this.y, d = Math.hypot(dx, dy), a = MINIONS[this.tome].atk;
    if (this.wait > 0) {
      if ((this.wait -= dt) > 0) return true;
      if (this.swinging) { this.swinging = false; this.wait = a.hit; h.dig(this, this.x + (dx / d) * 0.5, this.y + (dy / d) * 0.5, dx / d, dy / d); }
      return true;
    }
    if (d < 0.3) return this.stop();
    if (this.kind.digs && h.wall(this.x + (dx / d) * 0.5, this.y + (dy / d) * 0.5)) {
      if (this.tries++ >= TRIES) return this.stop();
      this.face(dx, dy); this.play("attack", true);
      this.swinging = true; this.wait = a.antic;
      return true;
    }
    const was = { x: this.x, y: this.y };
    this.go(dx, dy, Math.min(d, this.info.speed * dt), h);
    const went = Math.hypot(this.x - was.x, this.y - was.y);
    if (went > 1e-4) this.tries = 0;
    this.still = went < this.info.speed * dt * 0.2 ? this.still + dt : 0;
    if (this.still > 0.5) return this.stop();
    this.play("move");
    return true;
  }
  private stop() { this.goal = null; this.wait = 0; this.swinging = false; this.play("idle"); return false; }
}
