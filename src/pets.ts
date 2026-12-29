// Pets [data: Pet*Entity prefabs; decompiled: PetExtensions, PetWalkStateRequest, PetWalkStateSystem, PetHandlerSystem]. An egg is
// warmed in the incubator (30 min, with power), the cracked egg opens in your hand, and the pet goes in its own slot. Its experience
// is kept with it on a card of its own, together with its talents, colours and name (the game's InventoryAuxData).
import { PET_POOLS, PET_TALENTS } from "./petsData";
export type PetKind = "melee" | "range" | "buff" | "jump";
// base: what it can do from the start, by condition number (see C): on its own hits, or for you if it is of the buff kind
// [data: the prefabs' initialConditions; decompiled: SummarizeConditionsSystem; they don't grow with its level]
// (see and atk: how far it sees and how it attacks, where that isn't the usual: summoned minions)
export type PetInfo = { kind: PetKind; speed: number; keep: [number, number]; flies?: boolean; high?: number; base: Record<number, number>; see?: number; atk?: Partial<typeof PET_MELEE>;
  bites?: boolean; dmg?: number; happy?: number; id?: number }; // bites: fights up close though its kind is another; dmg: petDamageMultiplier; happy: happyAnimDuration
// the conditions pets use [data: ConditionID]; speeds and damage per mille, the rest %
export const C = { speed: 4, melee: 10, crit: 12, poison: 13, dodge: 15, slow: 18, range: 22, burn: 30, glow: 45, meleeSpd: 51, rangeSpd: 52, slippery: 63, freed: 69, boss: 96, critDmg: 99, allDmg: 150,
  stun: 219, stunLen: 220, onStunned: 221, triple: 222, healthy: 223, eatFire: 224, pierce: 225, mana: 297,
  blue: 1, rangeStun: 102, anyStun: 318, knock: 364, shards: 366, rays: 206, magic: 261, barrier: 263, casting: 269, manaRegen: 286,
  reserve: 257, minions: 259, minionDmg: 260, minionSpd: 277, minionCrit: 287, minionCritDmg: 326, minionBoss: 327 };
// by the entity's name; speed in tiles a second (MovementSpeed / 10), keep: how near it stays to what it fights
export const PETS: Record<string, PetInfo> = {
  PetDog: { kind: "melee", speed: 5, keep: [1, 1.5], base: { 219: 10, 12: 8 } }, PetCat: { kind: "range", speed: 5, keep: [3, 7], base: { 45: 2, 30: 16 } },
  PetBird: { kind: "buff", speed: 5, keep: [0, 0], flies: true, base: { 4: 76, 150: 65 } },
  PetSlimeBlob: { kind: "jump", speed: 3, keep: [1, 1.5], base: { 18: -117, 96: 8 } }, PetSlipperySlimeBlob: { kind: "jump", speed: 3, keep: [1, 1.5], base: { 63: 13, 96: 15 } },
  PetPoisonSlimeBlob: { kind: "jump", speed: 3, keep: [1, 1.5], base: { 13: 12, 96: 15 } }, PetLavaSlimeBlob: { kind: "jump", speed: 3, keep: [1, 1.5], base: { 45: 2, 96: 15 } },
  PetPrinceSlimeBlob: { kind: "jump", speed: 3, keep: [1, 1.5], base: { 96: 30 } }, PetBunny: { kind: "range", speed: 5, keep: [3, 7], base: { 13: 12, 225: 1 } },
  PetMoth: { kind: "buff", speed: 5, keep: [0, 0], flies: true, high: 0.5625, // [data: its MainSprite at y 0.625, the others 0.0625]
    base: { 22: 126, 15: 7 } }, PetTardigrade: { kind: "melee", speed: 6, keep: [1, 1.5], base: { 297: 15 } },
  PetWarlock: { kind: "buff", speed: 5, keep: [0, 0], flies: true, high: 0.625, base: { 259: 1, 260: 72 } }, // [data: PetWarlockEntity; guess: that it flies over things]
  // [data: PetFrogEntity, PetBirdBossEntity, PetDaveEntity, PetElectricEntity, PetMagicEntity, PetMeleeCatEntity, PetMomoEntity]
  PetFrog: { kind: "range", speed: 5, keep: [1, 4], base: { 63: 17, 364: 100 }, atk: { from: 5, antic: 0.35, hit: 1 }, happy: 1.4 },
  PetBirdBoss: { kind: "range", speed: 5, keep: [3, 7], flies: true, base: { 102: 10, 366: 2 }, atk: { antic: 0.33, hit: 0.6 } },
  PetDave: { kind: "range", speed: 5, keep: [2, 4], base: { 13: 6, 318: 2, 225: 4 }, atk: { antic: 0.01, hit: 0.5 }, dmg: 0.5, happy: 1.4 },
  PetElectric: { kind: "melee", speed: 5, keep: [1, 1.5], base: { 219: 20 }, happy: 1.3 },
  PetMagic: { kind: "buff", speed: 5, keep: [0, 0], flies: true, base: { 263: 28, 269: 11 } },
  PetMeleeCat: { kind: "melee", speed: 5, keep: [1, 1.5], base: { 219: 4, 12: 12 }, atk: { from: 2.5, antic: 0.1, hit: 0.1, ahead: 0.2, r: 0.8, cdMax: 3, lunge: 10 }, happy: 1.3, id: 1267 },
  PetMomo: { kind: "range", speed: 5, keep: [1, 1.5], bites: true, base: { 12: 24 }, happy: 1.3 },
};
export const PET_TREATS: Record<string, number> = { PetCandy: 50, PetCandyRare: 500, PetCandyEpic: 5000 }; // [data: PetCandy xp]
export const HATCH_SECONDS = 1800; // [data: the cracked eggs' craftingTime]
export const PET_SLOT = 9; // among the equipment slots
export const PET_MAX = 10;
export const PET = { follow: 2.5, near: 2, lost: 20, stuck: 1, see: 8 }; // tiles, seconds
// what each kind of attack does [data: MeleeAttackState, RangeAttackState, JumpAttackState]
// lunge: it throws itself at its target, tiles/s x min(distance, 1), dying down tenfold a second; not within half a tile
// [data: moveForceForward; decompiled: MeleeAttackStateSystem, as with the creatures]
export const PET_MELEE = { from: 1.5, antic: 0.3, hit: 0.53, dealAt: 0.05, ahead: 0.5, r: 1, cd: 1, cdMax: 1, lunge: 15 };
export const PET_RANGE = { from: 7, antic: 0.33, hit: 0.5, cd: 1, speed: 13 };
export const PET_JUMP = { from: 2, antic: 0.55, air: 0.45, speed: 10, mult: 0.65, r: 1, cd: 1 };

const MUL = 1.993, BASE = 200;
export const petLevel = (xp: number) => Math.min(1 + Math.floor(Math.log(1 - (xp * (1 - MUL)) / BASE) / Math.log(MUL)), PET_MAX);
export function petXpFor(level: number): number {
  let xp = Math.round((BASE * (1 - MUL ** (level - 1))) / (1 - MUL));
  while (petLevel(xp) < Math.min(level, PET_MAX)) xp++;
  return xp;
}
export const petDamage = (xp: number, kind: PetKind, mult = 1) => Math.round(petLevel(xp) ** 1.7 * (kind === "melee" || kind === "jump" ? 11.5 : 10) * mult);
export const petXpFrom = (damage: number) => Math.floor(Math.min(Math.max(1, damage / 20), 250));

// Its card. Talents [decompiled: PetInitSystem, PetExtensions, PetTalentUIElement]: nine, each picked at random from its kind's
// pool, in rows of three; a point every 2 levels, one per talent, and a row opens with as many points spent as rows above it
export type PetCard = { xp: number; talents: string[]; on: number; skin: number; name?: string };
export const PET_RESET = 200; // ancient coins [decompiled: PetTalentsWindow.resetCost]
export function newCard(name: string, xp = 0, rnd: () => number = Math.random): PetCard {
  const p = PET_POOLS[name];
  return { xp, talents: Array.from({ length: 9 }, () => p.talents[Math.floor(rnd() * p.talents.length)]), on: 0, skin: Math.floor(rnd() * p.skins.length) };
}
export const hasTalent = (c: PetCard, i: number) => ((c.on >> i) & 1) === 1;
export const spentPoints = (c: PetCard) => c.talents.filter((_, i) => hasTalent(c, i)).length;
export const freePoints = (c: PetCard) => Math.floor(petLevel(c.xp) / 2) - spentPoints(c);
export const canTake = (c: PetCard, i: number) => i < c.talents.length && !hasTalent(c, i) && freePoints(c) > 0 && spentPoints(c) >= Math.floor(i / 3);
export const talentType = (name: string) => (PETS[name].kind === "buff" ? "Buff" : PETS[name].kind === "range" ? "Range" : "Melee");
// (some talents count for less on some pets [data: PetTalentDataBlock multiplierOverrides])
export const talentValue = (name: string, talent: string) => { const t = PET_TALENTS[talent], v = PETS[name].kind === "buff" ? t.buff : t.value, m = t.mults?.[PETS[name].id ?? 0]; return m === undefined ? v : Math.round(v * m); };
// everything it has, added up by condition
export function petSums(name: string, card: PetCard): Record<number, number> {
  const out: Record<number, number> = { ...PETS[name].base };
  card.talents.forEach((t, i) => { if (hasTalent(card, i) && PET_TALENTS[t]) out[PET_TALENTS[t].cond] = (out[PET_TALENTS[t].cond] ?? 0) + talentValue(name, t); });
  return out;
}
// one hit's damage before burning is added [decompiled: EntityUtility 1720-1760]; health: how much of its health the target has, 0..1
export function petHit(dmg: number, s: Record<number, number>, ranged: boolean, target: { health: number; boss?: boolean; stunned?: boolean }, critMul: number, rnd: () => number = Math.random): { dmg: number; crit: boolean } {
  const v = (k: number) => s[k] ?? 0, more = Math.round(v(C.healthy) * target.health) + (target.boss ? v(C.boss) : 0) + (target.stunned ? v(C.onStunned) : 0);
  const crit = rnd() * 100 < v(C.crit), triple = rnd() * 100 < v(C.triple);
  return { dmg: Math.max(1, Math.round(dmg * (1 + v(ranged ? C.range : C.melee) / 1000) * (1 + more / 100) * (crit ? critMul + v(C.critDmg) / 100 : 1) * (triple ? 3 : 1))), crit };
}
export const BURN = { first: 1, every: 2, time: 8.4 }; // seconds [decompiled: DealDamageFromConditionSystem]
export const PET_STUN = 2;
// the game's own words [data: I2Languages, Conditions/*]
const mille = (v: number) => `${v > 0 ? "+" : ""}${v / 10}%`;
export const petEffect = (cond: number, v: number): string => ({
  [C.speed]: `${mille(v)} movement speed`, [C.melee]: `${mille(v)} physical melee damage`, [C.range]: `${mille(v)} physical range damage`, [C.allDmg]: `${mille(v)} damage`, [C.crit]: `+${v}% critical hit chance`,
  [C.critDmg]: `+${v}% critical hit damage`, [C.dodge]: `+${v}% dodge chance`, [C.poison]: `${v}% chance to apply poison on hit, which reduces enemy healing received by 75%`, [C.burn]: `${v} burn damage applied on hit`,
  [C.slow]: `Reduces the target's movement speed by ${-v / 10}% for 4 sec`, [C.glow]: `+${v} glow`, [C.meleeSpd]: `${mille(v)} melee attack speed`, [C.rangeSpd]: `${mille(v)} range attack speed`,
  [C.slippery]: `${v}% chance on hit to apply slippery movement`, [C.freed]: `Snare and stun durations reduced by ${v}%`, [C.boss]: `+${v}% damage against bosses`, [C.stun]: `${v}% chance to stun targets on melee hit`,
  [C.stunLen]: `${v}% longer stun durations`, [C.onStunned]: `+${v}% damage against stunned targets`, [C.triple]: `${v}% chance on hit to deal triple amount of damage`,
  [C.healthy]: `Deal up to ${v}% more damage based on targets remaining health`, [C.eatFire]: `${v}% chance on hit to consume target's burning effect and deal the total burning damage immediately`,
  [C.pierce]: `${v} target(s) pierced by projectiles`, [C.mana]: `${v}% chance to gain mana on hit`,
  [C.minions]: `+${v} max minions`, [C.minionDmg]: `${mille(v)} minion damage`, [C.minionSpd]: `${mille(v)} minion attack speed`, [C.minionCrit]: `+${v}% minion critical hit chance`,
  [C.blue]: `+${v} blue glow`, [C.rangeStun]: `${v}% chance to stun targets on ranged hit`, [C.anyStun]: `${v}% chance to stun targets on hit`, [C.knock]: `${v}% chance to knockback on range hit`,
  [C.shards]: `+${v} projectile shards on hit`, [C.rays]: `All nearby enemies take ${v} radioactive damage every other sec`, [C.magic]: `${mille(v)} magic damage`, [C.barrier]: `+${v} magic barrier`,
  [C.casting]: `+${v}% mana regeneration while casting`, [C.manaRegen]: `+${v / 10} mana every sec`,
  [C.minionCritDmg]: `+${v}% minion critical hit damage`, [C.minionBoss]: `+${v}% minion damage against bosses`, [C.reserve]: `Minions keep back ${v}% less mana`,
})[cond] ?? "";

// what each one says as it winds up, as it strikes and when it is petted [data: the pets' graphical prefabs, their animations' events
// anticipation, attack and petting; approximation: played as each part starts]
const slimeVoice = ["slimeAnticipation", "slimeAttack", "slimeHappy"];
export const PET_VOICE: Record<string, (string | null)[]> = {
  PetDog: ["dogGrowl", "dogBite", "dogPetting"], PetCat: ["catAnticipation", "catAttack", "catPetting"], PetBird: [null, null, "birdHappy"], PetBunny: ["bunnyAnticipation", "bunnyAttack", "bunnyHappy"],
  PetMoth: [null, null, "mothHappy"], PetTardigrade: ["tardigradeAnticipation", "tardigradeAttack", "tardigradePetting"], PetWarlock: [null, null, "batPetting"],
  PetFrog: ["petFrogAnticipationSfx", "petFrogAttackSfx", "petFrogEmoteSfx"], PetBirdBoss: ["petAzeosAnticipationSfx", null, "petAzeosEmoteSfx"], PetDave: ["DtDSfxDaveAnticipation", "DtDSfxHarpoonShoot", "DtDSfxDavePetting"],
  PetElectric: ["AFSFXPestAnticipation", "AFSFXPestAttack", "AFSFXPestPetted"], PetMagic: [null, null, "arcaneSymbioteWingFlap"], PetMeleeCat: [null, "petCattivaAttackSwingSfx", "petCattivaEmoteSfx"],
  PetMomo: ["momoPetAnticipationSfx", "momoPetAttackSfx", "momoPetEmoteSfx"],
  PetSlimeBlob: slimeVoice, PetSlipperySlimeBlob: slimeVoice, PetPoisonSlimeBlob: slimeVoice, PetLavaSlimeBlob: slimeVoice, PetPrinceSlimeBlob: slimeVoice,
};

export type Foe = { x: number; y: number };
export type PetHost = {
  x: number; y: number; // its owner
  foes: () => Foe[]; // what fights its owner
  free: (x: number, y: number, flies: boolean) => boolean;
  strike: (x: number, y: number, r: number, dmg: number) => void; // everything within r tiles of a spot takes dmg
  shoot: (x: number, y: number, ang: number, dmg: number) => void;
  came: (x: number, y: number) => void; // it jumped to its owner
  say?: (part: 0 | 1, x: number, y: number) => void; // it winds up (0) or strikes (1)
};
export class Pet {
  dir: "down" | "up" | "side" = "down"; left = false; anim = "idle"; restart = false; lift = 0;
  shown = { want: "", on: "", queued: "" }; // for its drawing: what is asked for, what is on the screen, and what follows that
  protected state: "idle" | "walk" | "fight" | "antic" | "hit" = "idle";
  private t = 0; private cd = 0; private stuck = 0; private best = 0; private dealt = false; private aim = { x: 0, y: 0 };
  name: string; x: number; y: number;
  readonly own?: PetInfo;
  constructor(name: string, x: number, y: number, own?: PetInfo) { this.name = name; this.x = x; this.y = y; this.own = own; }
  get info(): PetInfo { return this.own ?? PETS[this.name]; }
  private get fights(): PetKind { return this.info.bites ? "melee" : this.info.kind; } // how it attacks, whatever its talents are for
  protected face(dx: number, dy: number) {
    if (Math.abs(dx) >= Math.abs(dy)) { this.dir = "side"; this.left = dx < 0; } else this.dir = dy < 0 ? "up" : "down";
  }
  protected play(name: string, again = false) { this.anim = name; if (again) this.restart = true; }
  // while it has nothing to do: now and then it sits, stretches, rolls... [data: IdleEmoteStateAuthoring; decompiled: IdleEmoteStateRequest, IdleEmoteStateSystem]
  emotes?: { cd: number[]; anims: { name: string; pre: number[]; dur: number; walkable?: number }[] };
  private emote: { name: string; pre: number; t: number } | null = null; private emoteIn = -1;
  private rest(dt: number, h: PetHost) {
    const E = this.emotes, some = (r: number[]) => r[0] + Math.random() * (r[1] - r[0]);
    this.play("idle");
    if (!E) return;
    if (this.emote) {
      if (this.emote.pre > 0) { this.emote.pre -= dt; return; }
      if ((this.emote.t -= dt) > 0) { this.play(this.emote.name); return; }
      this.emote = null; this.emoteIn = -1;
    }
    if (this.emoteIn < 0) this.emoteIn = some(E.cd);
    if ((this.emoteIn -= dt) > 0) return;
    const e = E.anims[Math.floor(Math.random() * E.anims.length)];
    this.emoteIn = -1;
    if (!e.walkable || h.free(this.x, this.y, false)) this.emote = { name: e.name, pre: some(e.pre), t: e.dur };
  }
  protected go(dx: number, dy: number, step: number, h: PetHost) {
    const d = Math.hypot(dx, dy);
    if (d < 1e-4) return;
    this.face(dx, dy);
    const mx = (dx / d) * step, my = (dy / d) * step, f = !!this.info.flies, inside = !h.free(this.x, this.y, f);
    if (inside || h.free(this.x + mx, this.y, f)) this.x += mx;
    if (inside || h.free(this.x, this.y + my, f)) this.y += my;
  }
  // petted: it turns to its owner and is happy for a while [decompiled: TriggerPetPetSystem; data: PetAuthoring.happyAnimDuration]
  private happy = 0;
  get busy() { return this.state === "fight" || this.state === "antic" || this.state === "hit" || this.happy > 0; }
  // (a treat makes it happy, a hand pets it [decompiled: EatableSlot.FeedPet, TriggerPetPetSystem])
  pat(h: { x: number; y: number }, how: "petting" | "happy" = "petting") {
    this.state = "idle"; this.lift = 0; this.emote = null;
    this.happy = ({ PetDog: 1.3, PetCat: 1.4, PetTardigrade: 1.3 } as Record<string, number>)[this.name] ?? this.info.happy ?? 1;
    this.face(h.x - this.x, h.y - this.y);
    this.play(how, true);
  }
  // next to its owner, a little to the south-east
  come(h: PetHost) {
    this.x = h.x + 0.2; this.y = h.y + 0.2;
    this.stuck = this.best = this.lift = 0;
    this.state = "idle"; this.play("idle");
    h.came(this.x, this.y);
  }
  // run: how much faster it moves and haste: attacks than usual
  update(dt: number, dmg: number, h: PetHost, run = 1, haste = 1) {
    const info = this.info, speed = info.speed * run, own = Math.hypot(h.x - this.x, h.y - this.y);
    this.cd -= dt * haste;
    if (own > PET.lost) { this.happy = 0; this.come(h); return; }
    if (this.happy > 0) { this.happy -= dt; return; }
    if (this.state === "antic" || this.state === "hit") { this.attack(dt * haste, dmg, h); return; }
    const see = info.see ?? PET.see;
    let foe: Foe | null = null, fd: number = see;
    if (info.kind !== "buff" && own < PET.follow + see)
      for (const f of h.foes()) { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < fd) { fd = d; foe = f; } }
    if (foe) {
      this.emote = null;
      const dx = foe.x - this.x, dy = foe.y - this.y, how = this.fights, from = info.atk?.from ?? (how === "range" ? PET_RANGE.from : how === "jump" ? PET_JUMP.from : PET_MELEE.from);
      this.state = "fight";
      if (fd <= from && this.cd <= 0) {
        this.face(dx, dy);
        this.aim = { x: foe.x, y: foe.y };
        this.state = "antic"; this.t = 0; this.dealt = false;
        this.play(how === "jump" ? "jump" : how === "range" ? "rangedAttack" : "attack", true);
        h.say?.(0, this.x, this.y);
        return;
      }
      const way = fd > info.keep[1] ? 1 : fd < info.keep[0] ? -1 : 0;
      if (way) this.go(dx * way, dy * way, speed * dt, h);
      this.play(way ? "move" : "idle");
      return;
    }
    if (own <= PET.near || (this.state !== "walk" && own < PET.follow)) { this.state = "idle"; this.stuck = this.best = 0; this.rest(dt, h); return; }
    this.emote = null;
    // [approximation: it hurries the further off you are; the game's own curve isn't in the decompiled code]
    if (this.state !== "walk") { this.state = "walk"; this.stuck = 0; this.best = own; }
    this.go(h.x - this.x, h.y - this.y, speed * Math.min(2.2, Math.max(0.6, own / PET.follow)) * dt, h);
    this.play("move");
    const now = Math.hypot(h.x - this.x, h.y - this.y);
    if (now < this.best - 0.1) { this.best = now; this.stuck = 0; } else if ((this.stuck += dt) > PET.stuck && now > PET.follow) this.come(h);
  }
  private attack(dt: number, dmg: number, h: PetHost) {
    const k = this.fights;
    this.t += dt;
    if (k === "jump") {
      if (this.state === "antic") { if (this.t >= PET_JUMP.antic) { this.state = "hit"; this.t = 0; h.say?.(1, this.x, this.y); } return; }
      const dx = this.aim.x - this.x, dy = this.aim.y - this.y, d = Math.hypot(dx, dy);
      if (d > 0.1) this.go(dx, dy, Math.min(d, PET_JUMP.speed * dt), h);
      this.lift = Math.sin(Math.min(1, this.t / PET_JUMP.air) * Math.PI) * 0.6; // [approximation: how high it hops]
      if (this.t < PET_JUMP.air) return;
      h.strike(this.x, this.y, PET_JUMP.r, Math.max(1, Math.round(dmg * PET_JUMP.mult)));
      this.lift = 0; this.cd = PET_JUMP.cd; this.state = "fight";
      return;
    }
    const s = { ...PET_MELEE, ...(k === "range" ? PET_RANGE : {}), ...this.info.atk };
    if (this.state === "antic") { if (this.t >= s.antic) { this.state = "hit"; this.t = 0; h.say?.(1, this.x, this.y); } return; }
    if (k === "melee") {
      const dx = this.aim.x - this.x, dy = this.aim.y - this.y, d = Math.hypot(dx, dy);
      if (d > 0.5) this.go(dx, dy, Math.min(d, s.lunge * Math.min(d, 1) * Math.exp(-10 * this.t) * dt), h);
    }
    if (!this.dealt && (k === "range" || this.t >= s.dealAt)) {
      this.dealt = true;
      const a = Math.atan2(this.aim.y - this.y, this.aim.x - this.x);
      if (k === "range") h.shoot(this.x + Math.cos(a) * 0.5, this.y + Math.sin(a) * 0.5, a, dmg);
      else h.strike(this.x + Math.cos(a) * s.ahead, this.y + Math.sin(a) * s.ahead, s.r, dmg);
    }
    if (this.t >= s.hit) { this.cd = s.cd + Math.random() * Math.max(0, s.cdMax - s.cd); this.state = "fight"; }
  }
}
