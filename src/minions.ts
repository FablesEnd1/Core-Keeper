// Summoned minions [data: BatMinionEntity, MinionPickaxeEntity, MinionFireMiteEntity, the Tome*Entity prefabs; decompiled:
// MinionExtensions, SummoningWeaponSlot, MinionSummonAndDismissSystem, MinionHandlerSystem, MoveToPositionFromCommandStateSystem].
// A tome calls one; each keeps back part of your mana for as long as it is out. They follow and fight like a pet does.
// The four other tomes drop only past the Great Wall, so they aren't here.
import { Pet, type PetHost, type PetInfo } from "./pets";

type Attack = { from: number; antic: number; hit: number; cd: number; dealAt?: number; ahead?: number; r?: number };
export type MinionInfo = PetInfo & { atk: Attack; entity: string; word: string; mult: number; burns?: boolean; digs?: boolean };
const fights = { from: 1.5, dealAt: 0.05, ahead: 0.4, r: 0.8, cd: 1 };
// by the tome's object; mult: damageMultiplier, high: how far up it is drawn, word: what the tome's text calls it
export const MINIONS: Record<string, MinionInfo> = {
  TomeOfRange: { entity: "BatMinion", word: "ranged bat", kind: "range", speed: 5, keep: [3, 8], flies: true, high: 0.8125, base: {}, see: 9.5, mult: 1, atk: { from: 8, antic: 0.25, hit: 0.41, cd: 1 } }, // (hit: attackDuration 0.21 + endDuration 0.2)
  TomeOfMining: { entity: "MinionPickaxe", word: "mining spectral-pickaxe", kind: "melee", speed: 5, keep: [1, 1.5], flies: true, base: {}, see: 9.5, mult: 0.6, digs: true, atk: { ...fights, antic: 0.1, hit: 0.65 } },
  TomeOfFire: { entity: "MinionFireMite", word: "melee fire mite", kind: "melee", speed: 5, keep: [1, 1.5], flies: true, base: {}, see: 9.5, mult: 1.1, burns: true, atk: { ...fights, antic: 0.2, hit: 0.53 } },
};
export const TOME = { windup: 0.55, reach: 12, cooldown: 0.1 }; // seconds, tiles [data: windupTime; decompiled: SummoningWeaponSlot]
export const CURSE = { more: 40, time: 8 }; // what a scepter's hit makes minions do more, in %, and for how long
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
    if (this.goal && this.march(dt, h, this.goal)) return;
    super.update(dt, dmg, h, run, haste);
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
