// ===== The Core Commander [data: CoreBossEntity, CoreBossOrbEntity, CoreBossBeamEntity and its projectiles, CrystalMeteorEntity,
// CoreBossVoidImmuneZoneEntity; decompiled: CoreBossSystem, CoreBoss, CoreBossOrb, CrystalMeteor] =====
// It sleeps in a crystal meteor far out. With all six titans' souls you can break it open; it takes their power and fights with
// their attacks: Azeos's beams, Ra-Akar's triangles, Omoroth's whirlwinds, and the void. Three orbs round it keep it from harm.
import { ColorMatrixFilter, AlphaFilter, Container, Rectangle, Sprite, Texture } from "pixi.js";
import { type Boss, type BossHost, type BossPart, type BossSave, Rest } from "./bosses";
import { CLIPS, type Part } from "./commanderData";
import { showHit } from "./flash";
import { say } from "./hover";
import { RIGS } from "./rigData";
import { RigPainter } from "./rig";
import { VoidFog } from "./voidFog";

export const COMMANDER = {
  hp: 465385, chest: 193, loot: 646, regen: 0.1, regenAfter: 3.1, /* 3 s to leave the fight, then 0.1 */ far: 20, shield: 0.3, clear: 2.5,
  meteor: { wake: 60, open: 4, up: 1.25, aura: 49, auraR: 11, rocks: 15 },
  intro: { souls: 5, power: 9, talk: 14, before: 15, orbs: 1.2 }, // before: the talking starts this long after the meteor is touched, for how long it all takes
  float: { height: 1.8, bob: 0.3, speed: 2, fall: 1, rise: 2, first: 4 },
  orb: { n: 3, hp: 26700, near: 6, out: 9, turn: 6, speed: 4, clear: 1.5, back: 0.5, still: 2, first: 1, every: 3.5, shots: 5 },
  bolt: { damage: 270, speed: 13 * 0.15, life: 3, r: 0.3 },
  weak: { pre: 1, antic: 1, open: 10, end: 1, part: 0.25 },
  change: 10, wait: 3, cast: 1.2, after: 1.92,
  beam: { damage: 374 * 1.1, speed: [4, 6], cd: 0.5, r: 0.3, end: 0.5 },
  ball: { damage: 676 * 2, speed: 10, life: 10, r: 0.4, n: 3, every: 1, end: 2 },
  whirl: { damage: 270 * 0.8, n: 15, every: 0.2, out: 8, dev: 4, turn: 24, life: 10, r: 0.4, cd: 0.5, pull: 3, wait: 20, end: 0.5 },
  void: { wait: 30, cast: 2.2, after: 2.92, time: 20, r: 40, damage: 0.2, zones: 3, near: 8, far: 12 },
  die: { talk: 4, flash: 5, loot: 12, gone: 40 },
};
const C = COMMANDER;
/** How white the meteor is, f from 0 to 1. */
export const meteorWhite = (f: number) => { const t = Math.max(0, Math.min(1, f)); return Math.max(0, 0.8 * (3 * t * t - 2 * t ** 3) + 2.6538 * (t ** 3 - t * t)); };
// the cracks that spread over the meteor [data: meteorCracks]: from when, the picture, its frame, that frame's size and pivot
const CRACKS: [number, string, number, number, number, number, number][] = [
  [0, "meteorCracks_crack1.png", 0, 27, 27, 0.5926, 0.5185], [0.1, "meteorCracks_crack1.png", 1, 27, 27, 0.5926, 0.5185],
  [1.6, "meteorCracks_crack2.png", 0, 75, 71, 0.45333, 0.53521], [3.6, "meteorCracks_crack3.png", 0, 75, 102, 0.45333, 0.42157],
];
const lines = {
  intro: () => [say("TheCore/CoreBossIntroSentence1", "So you are the one who broke my sleep."), say("TheCore/CoreBossIntroSentence2", "Six souls, carried all this way."), say("TheCore/CoreBossIntroSentence3", "They were never yours to hold."), say("TheCore/CoreBossIntroSentence4", "I take back what belongs to me."), say("TheCore/CoreBossIntroSentence5", "Now, kneel.")],
  change: () => [say("TheCore/CoreBossPhaseSentence1", "Enough. See what I truly am.")],
  outro: () => [say("TheCore/CoreBossOutroSentence1", "It cannot end like this..."), say("TheCore/CoreBossOutroSentence2", "The Core... will call another.")],
};
const talkTime = (l: string[]) => l.reduce((n, s) => n + s.length * 0.1 + 1, 0);
export const introTime = () => C.intro.before + talkTime(lines.intro());

// which quarter of its health it is in, 0 (full) to 3
export const phaseOf = (hp: number, max: number) => (hp > max * 0.75 ? 0 : hp > max * 0.5 ? 1 : hp > max * 0.25 ? 2 : 3);
export type Attack = "beams" | "balls" | "whirls" | "void";
// what it does next: the void as soon as it may, each fourth time whirlwinds or triangles, else beams
export function nextAttack(phase: number, count: number, sinceVoid: number, sinceWhirl: number): Attack {
  if (phase >= 2 && sinceVoid > C.void.wait) return "void";
  if ((count + 1) % 4 === 0) return phase >= 1 && sinceWhirl > C.whirl.wait ? "whirls" : "balls";
  return "beams";
}
// how wide the void's safe spots are, some way (0-1) through it
export const zoneSize = (k: number) => (k < 0.3 ? 10 - 6 * (k / 0.3) : k < 0.5 ? 4 : 4 - 2 * Math.min(1, (k - 0.5) / 0.5));

// a beam: where it starts, how long it waits before it is there, and its moves one after another
type Step = { time: number; vx: number; vy: number; turn?: { x: number; y: number; speed: number } };
export type Beam = { x: number; y: number; wait: number; start: number; steps: Step[] };
// its four ways with beams, at a spot [decompiled: CoreBossSystem, the beam queue]: a ring with a gap that turns and closes in; two
// rows with a gap that sweep over it; three groups of three that draw back and charge through; one that does so faster
export function commanderBeams(kind: number, at: { x: number; y: number }, speed: number, rand: () => number): Beam[] {
  const out: Beam[] = [], still = (time: number): Step => ({ time, vx: 0, vy: 0 });
  if (kind === 0) {
    const gap = rand() * 360, r = 5;
    for (let i = 0; i < 20; i++) {
      const d = i * 18; if (Math.abs(((d - gap + 540) % 360) - 180) < 22.5) continue;
      const a = (d * Math.PI) / 180, turn = { x: at.x, y: at.y, speed: speed / r }, b = a + turn.speed * 2; // (after turning for 2 s it stands there)
      out.push({ x: at.x + Math.cos(a) * r, y: at.y + Math.sin(a) * r, wait: 0, start: 0.5, steps: [{ time: 2, vx: 0, vy: 0, turn }, still(0.5), { time: r / speed, vx: -Math.cos(b) * speed, vy: -Math.sin(b) * speed }] });
    }
  } else if (kind === 1) for (const s of [-1, 1]) {
    const gap = Math.floor(rand() * 7) - 4;
    for (let i = -4; i <= 4; i++) if (i !== gap && i !== gap + 1) out.push({ x: at.x + i, y: at.y + s * 4, wait: 0, start: 0.5, steps: [still(0.5), { time: 4 / speed, vx: 0, vy: -s * speed }] });
  } else if (kind === 2) {
    const a0 = rand() * Math.PI * 2;
    for (let k = 0; k < 3; k++) {
      const a = a0 + (k * Math.PI * 2) / 3, d = 5 + rand() * 5, x = Math.cos(a), y = Math.sin(a), v = speed * 2;
      for (const j of [-1, 0, 1]) out.push({ x: at.x + x * d - y * j, y: at.y + y * d + x * j, wait: k, start: 0.5, steps: [still(1), { time: 0.3, vx: x * speed * 0.5, vy: y * speed * 0.5 }, { time: (d * 2) / v, vx: -x * v, vy: -y * v }] });
    }
  } else {
    const a = rand() * Math.PI * 2, d = 3 + rand() * 3, x = Math.cos(a), y = Math.sin(a), v = speed * 3;
    out.push({ x: at.x + x * d, y: at.y + y * d, wait: 0, start: 0.5, steps: [{ time: 0.8, vx: x * speed * 0.5, vy: y * speed * 0.5 }, { time: (d * 2) / v, vx: -x * v, vy: -y * v }] });
  }
  return out;
}
// where a beam is t seconds after it is there, or null once it is done
export function beamAt(b: Beam, t: number): { x: number; y: number } | null {
  let { x, y } = b;
  for (const s of b.steps) {
    const d = Math.min(t, s.time);
    if (s.turn) { const c = Math.cos(s.turn.speed * d), n = Math.sin(s.turn.speed * d), dx = x - s.turn.x, dy = y - s.turn.y; x = s.turn.x + dx * c - dy * n; y = s.turn.y + dx * n + dy * c; } else { x += s.vx * d; y += s.vy * d; }
    if ((t -= s.time) < 0) return { x, y };
  }
  return null;
}

type Orb = { x: number; y: number; hp: number; t: number; shots: number; clip: string; clipT: number; rig: RigPainter | null; body: Sprite | null; glow: Sprite | null; hurt: number };
type Shot = { x: number; y: number; dx: number; dy: number; t: number; spr: Sprite; glow: Sprite };
type Look = { part: Part; flip: boolean; x: number; y: number; clip: string; t: number; frame: number; body: Sprite; glow: Sprite; flash: Sprite; hole: Sprite };
// each part's place, tiles right and up, from the back to the front [data: CoreBoss.prefab]
const PARTS: [Part, boolean, number, number][] = [["legs", false, 0, 1.075], ["arm", false, -1, 2.1377], ["arm", true, 1, 2.1377], ["body", false, 0, 1.5751], ["head", false, 0, 2.6375]];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
type State = "none" | "crack" | "intro" | "idle" | "beams" | "balls" | "whirls" | "void" | "weak" | "change";
export type CommanderWorld = { souls: () => boolean; shatter: () => void; rocks: (x: number, y: number, r: number) => void; pull: (x: number, y: number, dt: number) => void };

export class Commander implements Boss {
  id = "commander"; hp: number; max: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead = true;
  sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  state: State = "none"; t = 0; second = false; orbs: Orb[] = []; meteor: boolean;
  beams: { b: Beam; t: number; cd: number; x: number; y: number; id: number }[] = []; balls: Shot[] = []; bolts: Shot[] = [];
  whirls: { x: number; y: number; t: number; cd: number; id: number }[] = []; voidT = -1; zones: { x: number; y: number }[] = [];
  private host: BossHost; private world: CommanderWorld; private scale: { hp: number; damage: number };
  private did = 0; private count = 0; private kind = 0; private wait = 0; private sinceVoid = 99; private sinceWhirl = 99; private weakFrom = 0; private turn = 0; private orbT = 0; private orbBack = 0; private orbStill = 0; private orbsAt = -1;
  private healWait = new Rest(COMMANDER.regenAfter); private auraT = 0; private voidHit = 0; private clearT = 0; private ids = 0; private clock = 0; private looted = false; private spin = 0;
  private lift = 0; private falling = false; private moveT = 0; private liftFrom = 0; private riseTime: number = C.float.rise;
  private looks: Look[] = []; private box: Container | null = null; private boxGlow: Container | null = null; private rune: [Sprite, Sprite] | null = null; private runeA = 0; private runeOn = false; private shadow: Sprite | null = null; private cracks: Sprite | null = null;
  private flashT = 0; private flashFor = 1; private hurtT = 0; private blink = 3; private cells = new Map<string, Texture>(); private fog: VoidFog; private lines: { text: string; at: number; dur: number }[] = []; private lineT = 0; private drawT = 0; private lost = 99;
  constructor(host: BossHost, world: CommanderWorld, at: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.world = world; this.scale = scale; this.x = at.x; this.y = at.y;
    this.max = Math.round(C.hp * scale.hp); this.hp = this.max; this.meteor = !saved?.i;
    this.fog = new VoidFog(host.glow, host.T, C.void.r);
    if (saved && !saved.dead) { this.dead = false; this.hp = saved.hp ?? this.max; this.second = this.hp < this.max / 2; this.set("idle"); this.wait = C.wait; this.lift = C.float.height; this.moveT = 9; this.makeOrbs(); this.runeOn = true; }
  }
  get name() { return this.second ? say("Names/CoreBoss2ndPhase", "Unbound Core Commander") : say("Names/CoreBoss", "Core Commander"); }
  get phase() { return phaseOf(this.hp, this.max); }
  // its shield is as long as the health its orbs have left
  get shield() { return this.dead || this.state === "weak" || !this.orbs.length ? 0 : (C.shield * this.orbs.reduce((n, o) => n + Math.max(0, o.hp), 0)) / (this.orbs.length * this.orbMax); }
  get noBar() { return this.state === "intro" || this.state === "change"; }
  // [data: CoreBossOrb HealthBar: 6.875 - 4 up, always shown]
  pieceBars() { return this.state === "intro" || this.state === "change" ? [] : this.orbs.filter((o) => o.hp > 0).map((o) => ({ x: o.x, y: o.y - 2.875, w: 40, k: o.hp / this.orbMax })); }
  private get orbMax() { return Math.round(C.orb.hp * this.scale.hp); }
  private set(s: State) { this.state = s; this.t = 0; this.did = 0; }
  private play(clip: string, parts: number[] = [0, 1, 2, 3, 4]) { for (const i of parts) { const l = this.want[i]; if (CLIPS[l.part][clip]) { l.clip = clip; l.t = 0; l.frame = -1; } } }
  private want = PARTS.map(([part]) => ({ part, clip: "idle", t: 0, frame: -1 }));
  private speak(l: string[], wait: number) { this.lines = []; let at = wait; for (const text of l) { const dur = text.length * 0.1 + 1; this.lines.push({ text, at, dur }); at += dur; } this.lineT = 0; }
  // it can be broken open when you carry all the souls
  get ready() { return this.meteor && this.state === "none" && this.world.souls(); }
  touch() {
    if (!this.ready) return false;
    this.set("crack"); this.host.puff("MeteorDestroyWarmup", this.x, this.y - 1, 1); return true;
  }
  // later its idol, laid where the meteor was, calls it back [guess: without the talk it gave the first time]
  call() {
    if (!this.dead || this.dying >= 0 || this.meteor) return;
    this.appear(); this.set("idle"); this.wait = C.wait; this.riseTime = C.float.rise; this.play("castAttack", [1, 2]); this.orbsAt = C.intro.orbs; this.runeOn = true;
  }
  private appear() {
    this.dead = false; this.dying = -1; this.hp = this.max; this.second = false; this.count = 0; this.kind = 0; this.sinceVoid = this.sinceWhirl = 99; this.looted = false; this.lift = 0; this.moveT = 0; this.liftFrom = 0; this.falling = false; this.play("idle");
  }
  private makeOrbs() {
    this.orbs = [];
    for (let i = 0; i < C.orb.n; i++) this.orbs.push({ x: this.x, y: this.y, hp: this.orbMax, t: 0, shots: 0, clip: "Idle", clipT: 0, rig: null, body: null, glow: null, hurt: 0 });
  }
  parts(): BossPart[] {
    if (this.dead || this.dying >= 0 || !this.near || this.state === "intro" || this.state === "change") return [];
    const l = this.lift;
    return [...this.orbs.filter((o) => o.hp > 0).map((o) => ({ x: o.x, y: o.y - 0.9, r: 0.8 })), { x: this.x, y: this.y - 0.5, r: 1.1 }, { x: this.x, y: this.y - 1.6 - l * 0.7, r: 1.4 }];
  }
  hit(dmg: number, x: number, y: number) {
    if (this.dead || this.dying >= 0) return false;
    const o = this.orbs.find((q) => q.hp > 0 && Math.hypot(q.x - x, q.y - 0.9 - y) < 0.01);
    this.healWait.busy();
    if (o) {
      o.hp -= dmg; o.hurt = 0.15; this.host.puff("CoreOrbHitDebris", o.x, o.y, 3, 0.9);
      if (o.hp <= 0) { o.hp = 0; o.t = 0; o.shots = 0; o.clip = "Down"; o.clipT = 0; this.host.sfx("coreBossOrbPowerDown", o.x, o.y); this.host.puff("CoreBossOrb/CoreOrbDownZap", o.x, o.y, 0, 0.9); }
      return true;
    }
    if (this.shield > 0) return false; // (the shield is made anew from the orbs all the time, so nothing gets through)
    if (this.state === "change" || this.state === "intro") return false;
    const half = Math.ceil(this.max / 2) - 1;
    this.hp -= dmg; this.hurtT = 0.15;
    if (!this.second && this.hp <= half) { this.hp = half; this.change(); return true; }
    if (this.hp <= 0) { this.hp = 0; this.die(); }
    return true;
  }
  private change() {
    this.set("change"); this.play("phaseTransition1"); this.stopAll(); this.rise(); this.runeOn = false;
  }
  private stopAll() { this.voidT = -1; this.orbBack = 0; }
  private rise() { if (this.falling) this.host.sfx("coreBossRiseFromGroundPowerUp", this.x, this.y); this.falling = false; this.liftFrom = this.lift; this.moveT = 0; this.riseTime = C.float.rise; }
  private fall() { this.falling = true; this.liftFrom = this.lift; this.moveT = 0; this.runeOn = false; this.flash(0.65); this.host.sfx("coreBossFallToGroundPowerDown", this.x, this.y); }
  private flash(s: number) { this.flashT = this.flashFor = s; }
  private die() {
    this.dying = 0; this.fighting = false; this.stopAll(); this.fall(); this.play("death"); this.host.sfx("coreBossDie", this.x, this.y);
    const l = lines.outro(); this.speak(l, C.die.talk); this.lost = C.die.talk + talkTime(l);
    this.dropAll();
    for (const o of this.orbs) { this.host.puff("EnergyExplosion", o.x, o.y, 10, 0.9); this.dropOrb(o); }
    this.orbs = [];
  }
  private dropAll() {
    for (const s of [...this.balls, ...this.bolts]) { s.spr.destroy(); s.glow.destroy(); }
    this.balls = []; this.bolts = []; this.beams = []; this.whirls = [];
  }
  private dropOrb(o: Orb) { o.body?.destroy(); o.glow?.destroy(); o.body = o.glow = null; o.rig?.tex?.destroy(true); o.rig?.glow?.destroy(true); o.rig = null; }

  update(dt: number) {
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y);
    this.near = dist < 45;
    if (this.cracks && (!this.near || !this.meteor)) { this.cracks.destroy(); this.cracks = null; this.whiter?.destroy(); this.whiter = null; }
    if (!this.near) {
      if (this.looks.length || this.orbs.some((o) => o.rig)) this.clear();
      this.fighting = false;
      if (this.dying >= 0) { if (!this.looted) this.host.died(this); this.dead = true; this.dying = -1; this.state = "none"; } // (you left while it was dying)
      else if (!this.dead) this.hp = Math.min(this.max, this.hp + (this.max * C.regen * dt) / 5);
      return;
    }
    this.clock += dt; this.t += dt; this.flashT -= dt; this.hurtT -= dt;
    if (this.meteor) { this.sleep(dt, P, dist); if (this.meteor) return; }
    if (this.dead) { if (this.looks.length) this.clear(); return; }
    this.sinceVoid += dt; this.sinceWhirl += dt; this.turn += dt * C.orb.turn * (1 + this.phase / 2);
    this.float(dt); this.talk(dt);
    if (this.dying >= 0) { this.dies(dt); this.moveVoid(dt, P); this.draw(dt); return; }
    this.fighting = P.alive && dist < C.far && this.state !== "intro";
    if (this.fighting) this.healWait.busy();
    else if (this.state !== "intro" && this.state !== "change" && this.healWait.due(dt)) { this.hp = Math.min(this.max, this.hp + this.max * C.regen); if (this.hp >= this.max && this.second) this.second = false; }
    if (this.orbsAt >= 0 && (this.orbsAt -= dt) < 0) { this.makeOrbs(); this.host.sfx("coreBossOrbSpawn", this.x, this.y); this.host.puff("CoreOrbSpawn", this.x, this.y, 3, 1); }
    this.act(dt, P); this.moveOrbs(dt, P); this.moveBeams(dt, P); this.moveShots(dt, P); this.moveWhirls(dt, P); this.moveVoid(dt, P);
    // whatever stands too near breaks
    if ((this.clearT -= dt) <= 0) { this.clearT = 0.25; this.host.crush(this.x, this.y, C.clear); // [decompiled: CoreBossSystem.DestroyTilesWithinRadiusJob: in every state]
      for (const o of this.orbs) if (o.hp > 0) this.host.crush(o.x, o.y, C.orb.clear); }
    this.draw(dt);
  }
  // the meteor it lies in makes you ill when you are close
  private sleep(dt: number, P: { x: number; y: number; alive: boolean }, dist: number) {
    const M = C.meteor;
    if (P.alive && dist <= M.auraR && (this.auraT -= dt) <= 0) { this.auraT = 1; this.host.hurt(M.aura * this.scale.damage, this.x, this.y, 0); }
    if (this.state !== "crack") { if (dist < M.wake && this.world.souls()) this.host.loop("meteorpulse", "CrystalMeteor/CrystalMeteorPulse", this.x, this.y); return; }
    // three cracks, then it bursts [data: meteorCracks: 2 frames of 1.6 s, then 2 s each; decompiled: CrystalMeteor.HandleAnimationEvent]
    for (const [i, at] of [0, 1.6, 3.6].entries()) if (this.t >= at && this.did === i) { this.did++; this.host.sfx(`meteorCrack${i + 1}`, this.x, this.y); this.host.puff("CrystalMeteor/CrackEffects", this.x, this.y, 0, 2); this.host.shake(i < 2 ? 0.3 : 0.4, i ? 1.5 : 1); }
    if (this.t < M.open) { this.drawCracks(); this.whiten((this.t - 3.6) / 2); return; }
    this.cracks?.destroy(); this.cracks = null; this.whiter?.destroy(); this.whiter = null;
    this.meteor = false; this.world.shatter(); this.world.rocks(this.x, this.y, M.rocks);
    this.host.sfx("meteorShatter", this.x, this.y); this.host.puff("MeteorDestroy", this.x, this.y, 1, 2); this.host.shake(2.8, 0.5);
    this.appear(); this.set("intro"); this.play("weakenedLoop"); this.riseTime = C.float.first; this.flash(4); this.speak(lines.intro(), C.intro.talk);
  }
  private whiter: Sprite | null = null;
  // from the third crack on it turns whiter, over 2 s; it bursts 0.4 s in [data: spawnTime 4], so hardly any of it shows, in the game too [decompiled: PlayBrightFlashEffect(2); data: brightFlashCurve: 0 to 0.8,
  // slopes 0 and 2.654; the meteor's picture 0.1875, 4.5, -0.75 from its middle]
  private whiten(f: number) {
    const t = this.host.tex("crystalMeteor.png"), a = meteorWhite(f), T = this.host.T;
    if (!t || a <= 0) return;
    if (!this.whiter) {
      this.whiter = this.host.layer.addChild(new Sprite(t)); this.whiter.anchor.set(0.5);
      const m = new ColorMatrixFilter(); m.matrix = [0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.whiter.filters = [m]; // all white, as solid as the picture
    }
    this.whiter.alpha = a; this.whiter.position.set(Math.round((this.x + 0.1875) * T), Math.round((this.y + C.meteor.up - 3.75) * T)); this.whiter.zIndex = (this.y + 4) * T + 1;
  }
  private drawCracks() {
    const [, file, col, w, h, px, py] = CRACKS.findLast((q) => this.t >= q[0])!, sheet = this.host.tex(file), T = this.host.T;
    if (!sheet) return; // (an older pick of the game's files)
    const s = (this.cracks ??= this.host.layer.addChild(new Sprite())), k = file + "#" + col;
    let cut = this.cells.get(k); if (!cut) this.cells.set(k, (cut = new Texture({ source: sheet.source, frame: new Rectangle(col * w, 0, w, h) })));
    s.texture = cut; s.anchor.set(px, 1 - py);
    // [data: CrystalMeteor SO Cracks 0.3125, 5.125, -0.751 from its middle]
    s.position.set(Math.round((this.x + 0.3125) * T), Math.round((this.y + C.meteor.up - 4.374) * T)); s.zIndex = (this.y + 4) * T;
  }
  private float(dt: number) {
    const F = C.float; this.moveT += dt;
    this.lift = this.falling ? this.liftFrom * (1 - Math.min(1, this.moveT / F.fall) ** 2) : this.liftFrom + (F.height - this.liftFrom) * smooth(this.moveT / this.riseTime); // [approximation: the curves]
  }
  private talk(dt: number) {
    const was = this.lineT; this.lineT += dt;
    for (const l of this.lines) if (was <= l.at && this.lineT > l.at) this.host.say(l.text, this.x, this.y - 6.2, l.dur, "commander");
  }
  private act(dt: number, P: { x: number; y: number; alive: boolean }) {
    const ev = (at: number, n: number, f: () => void) => { if (this.t >= at && this.did === n) { this.did++; f(); } };
    // with all its orbs down it falls
    if (this.state !== "weak" && this.state !== "change" && this.state !== "intro" && this.orbs.length && this.orbs.every((o) => o.hp <= 0) && !this.orbBack) {
      this.stopAll(); this.weakFrom = this.hp; this.set("weak"); this.fall(); this.play("fall"); return;
    }
    switch (this.state) {
      case "intro": {
        const all = introTime();
        ev(C.intro.souls, 0, () => { this.host.sfx("coreBossSoulPowerUp", this.x, this.y); });
        if (this.t > C.intro.souls && this.t < C.intro.souls + 3 && P.alive && (this.spin += dt) > 0.12) { this.spin = 0; const k = Math.random(); this.host.puff("SmallAncientEnergy", P.x + (this.x - P.x) * k, P.y + (this.y - 3 - P.y) * k, 1, 0.5); } // [approximation: your souls' light streaming over to it]
        ev(C.intro.power, 1, () => this.play("soulPowerup"));
        ev(all, 2, () => { this.play("castAttack", [1, 2]); this.orbsAt = C.intro.orbs; this.runeOn = true; });
        if (this.t >= all + C.intro.orbs) { this.set("idle"); this.wait = C.wait; }
        break;
      }
      case "idle":
        if (!this.fighting || !this.orbs.length || (this.wait -= dt) > 0) break;
        { const a = nextAttack(this.phase, this.count++, this.sinceVoid, this.sinceWhirl); this.set(a); if (a === "void") this.play("voidAttack", [1, 2]); else this.play("castAttack", [Math.random() < 0.5 ? 1 : 2]); }
        break;
      case "beams":
        ev(C.cast, 0, () => this.sendBeams(P));
        if (this.t >= C.cast + C.after) this.rest();
        break;
      case "balls":
        if (this.did < C.ball.n && this.t >= C.cast + this.did * C.ball.every) { this.did++; if (this.did > 1) this.play("castAttack", [Math.random() < 0.5 ? 1 : 2]); const s = this.shot("coreBossTriangleProjectile_idle_0.png", this.x, this.y - 1.5); if (s) this.balls.push(s); this.host.puff("SpawnCoreBossScarabProjectile", this.x, this.y - 1.5, 1, 0.5); }
        if (this.t >= C.cast + 3 + C.ball.end) this.rest();
        break;
      case "whirls": {
        const W = C.whirl;
        while (this.did < W.n && this.t >= C.cast + this.did * W.every) { const a = ((this.did++ * W.turn + this.kind * 40) * Math.PI) / 180, d = W.out + rnd(-W.dev, W.dev); this.whirls.push({ x: this.x + Math.cos(a) * d, y: this.y + Math.sin(a) * d, t: 0, cd: 0, id: ++this.ids }); }
        this.sinceWhirl = 0;
        if (this.t >= C.cast + 3 + W.end) this.rest();
        break;
      }
      case "void":
        ev(C.void.cast, 0, () => { this.voidT = 0; this.voidHit = 1; this.sinceVoid = 0; const a = rnd(0, 6.28); this.zones = [0, 1, 2].map((i) => { const d = rnd(C.void.near, C.void.far), b = a + (i * Math.PI * 2) / C.void.zones; return { x: this.x + Math.cos(b) * d, y: this.y + Math.sin(b) * d }; }); });
        if (this.t >= C.void.cast + C.void.after) this.rest();
        break;
      case "weak": {
        const W = C.weak, open = W.pre + W.antic;
        ev(W.pre, 0, () => { this.play("vulnerable"); this.host.puff("CoreBoss/VulnerableCrashParticles", this.x, this.y, 0); this.host.sfx("coreBossGroundCrashImpact", this.x, this.y); this.host.shake(0.3, 1.5); });
        if (this.did === 1 && (this.t >= open + W.open || this.weakFrom - this.hp >= this.max * W.part)) { this.did = 2; this.t = 0; this.play("endVulnerable"); this.rise(); }
        if (this.did === 2 && this.t >= W.end) { this.orbBack = C.orb.back; this.runeOn = true; this.rest(); }
        break;
      }
      case "change":
        if (this.t >= C.change) { this.orbBack = this.orbs.some((o) => o.hp > 0) ? 0 : C.orb.back; this.runeOn = true; this.rest(); }
    }
    if (this.orbBack > 0 && (this.orbBack -= dt) <= 0) {
      this.orbBack = 0; this.orbStill = C.orb.still;
      for (const o of this.orbs) { o.hp = this.orbMax; o.clip = "Up"; o.clipT = 0; this.host.sfx("coreBossOrbPowerUp", o.x, o.y); }
    }
  }
  private rest() { this.set("idle"); this.wait = C.wait; }
  private moveOrbs(dt: number, P: { alive: boolean }) {
    const O = C.orb; this.orbT += dt; this.orbStill -= dt;
    const d = Math.max(O.near, Math.min(O.out, ((O.out - O.near) / 2) * (Math.sin(this.orbT) + 1) + O.near));
    this.orbs.forEach((o, i) => {
      o.t += dt; o.clipT += dt; o.hurt -= dt;
      if (o.hp > 0) {
        if (this.orbStill > 0) return;
        const a = ((this.turn + (i * 360) / O.n) * Math.PI) / 180, dx = this.x + Math.sin(a) * d - o.x, dy = this.y - Math.cos(a) * d - o.y, l = Math.hypot(dx, dy);
        if (l > 0.001) { const s = (Math.min(O.speed, l) * dt) / l; o.x += dx * s; o.y += dy * s; }
        return;
      }
      // down, it throws sparks all round (not while the Commander changes)
      this.host.loop(`cborb${i}`, "CoreBossOrb/VulnerableParticles", o.x, o.y);
      if (this.state === "change") o.t -= dt;
      else if (P.alive && o.t >= O.first + o.shots * O.every) {
        o.shots++; const a0 = rnd(0, 6.28); this.host.sfx("electricProjectileSpawnSfx", o.x, o.y);
        for (let k = 0; k < O.shots; k++) { const a = a0 + (k * Math.PI * 2) / O.shots, s = this.shot("energyProjectile_idle.png", o.x, o.y - 0.5); if (s) { s.dx = Math.cos(a); s.dy = Math.sin(a); this.bolts.push(s); } }
      }
    });
  }
  private sendBeams(P: { x: number; y: number; alive: boolean }) {
    const v = C.beam.speed[this.phase >= 1 ? 1 : 0], on = this.voidT >= 0, at = on ? this.zones : [P.alive ? P : this];
    for (const p of at) for (const b of commanderBeams(this.kind % (on ? 3 : 4), p, v, Math.random)) this.beams.push({ b, t: -b.wait - b.start, cd: 0, x: b.x, y: b.y, id: ++this.ids });
    this.kind = (this.kind + 1) % 4;
  }
  private moveBeams(dt: number, P: { x: number; y: number; alive: boolean }) {
    const B = C.beam; let fresh = false;
    for (const q of [...this.beams]) {
      const was = q.t; q.t += dt; q.cd -= dt;
      if (q.t < -q.b.start) continue;
      if (was < -q.b.start) this.host.puff("BeamProjectileStart", q.x, q.y, 1);
      if (q.t < 0) { this.host.loop(`cbbeam${q.id}w`, "BirdBossBeam/BeamProjectileAnticipation", q.x, q.y + 0.5); continue; }
      if (was < 0) fresh = true;
      const at = beamAt(q.b, q.t);
      if (!at) { this.host.puff("BeamProjectileEnd", q.x, q.y, 1); this.beams.splice(this.beams.indexOf(q), 1); continue; }
      q.x = at.x; q.y = at.y;
      this.host.loop(`cbbeam${q.id}`, "BeamProjectileLoop/BeamProjectileLoop", q.x, q.y + 0.5);
      const tx = Math.floor(q.x), ty = Math.floor(q.y); if (!this.host.free(tx, ty)) this.host.smash(tx, ty);
      if (q.cd <= 0 && P.alive && Math.hypot(P.x - q.x, P.y - q.y) <= B.r + 0.3) { q.cd = B.cd; this.host.hurt(B.damage * this.scale.damage, q.x, q.y, 0); }
    }
    if (fresh) this.host.sfx("electricProjectileSpawnSfx", P.x, P.y); // (one stands for all that start together)
  }
  private shot(file: string, x: number, y: number): Shot | null {
    if (!this.host.tex(file)) return null;
    const spr = new Sprite(), glow = new Sprite(); spr.anchor.set(0.533, 0.6); glow.anchor.set(0.533, 0.6); if (file[0] === "e") { spr.anchor.set(0.5, 0.4545); glow.anchor.set(0.5, 0.4545); glow.tint = 0x78c7ff; } // [data: emissiveColor 1.07, 1.76, 2.27]
    this.host.layer.addChild(spr); this.host.glow.addChild(glow); return { x, y, dx: 0, dy: 1, t: 0, spr, glow };
  }
  private moveShots(dt: number, P: { x: number; y: number; alive: boolean }) {
    const T = this.host.T, B = C.ball, E = C.bolt;
    const place = (s: Shot, file: string, shine: string, n: number, up: number, fps = 11) => {
      const i = Math.floor(s.t * fps) % n; s.spr.texture = this.cell(file, n, i); s.glow.texture = this.cell(shine, n, i);
      for (const q of [s.spr, s.glow]) { q.rotation = Math.atan2(s.dy, s.dx); q.position.set(Math.round(s.x * T), Math.round((s.y - up) * T)); }
      s.spr.zIndex = s.y * T;
    };
    const drop = (l: Shot[], s: Shot, puff: string) => { this.host.puff(puff, s.x, s.y, 1, 0.5); s.spr.destroy(); s.glow.destroy(); l.splice(l.indexOf(s), 1); };
    for (const s of [...this.balls]) {
      s.t += dt; const dx = P.x - s.x, dy = P.y - s.y, d = Math.max(0.01, Math.hypot(dx, dy)), v = B.speed * (s.t / B.life); // slow at first, faster all the way
      s.dx = dx / d; s.dy = dy / d; s.x += s.dx * v * dt; s.y += s.dy * v * dt;
      const hit = P.alive && d <= B.r + 0.3; if (hit) this.host.hurt(B.damage * this.scale.damage, s.x, s.y, 0);
      if (hit || s.t >= B.life || this.host.wall(Math.floor(s.x), Math.floor(s.y))) drop(this.balls, s, "ImpactCoreBossScarabProjectile"); else place(s, "coreBossTriangleProjectile_idle_0.png", "coreBossTriangleProjectile_idle_emissive.png", 6, 0.5);
    }
    for (const s of [...this.bolts]) {
      s.t += dt; s.x += s.dx * E.speed * dt; s.y += s.dy * E.speed * dt;
      const hit = P.alive && Math.hypot(P.x - s.x, P.y - s.y) <= E.r + 0.3; if (hit) this.host.hurt(E.damage * this.scale.damage, s.x, s.y, 0);
      if (hit || s.t >= E.life || this.host.wall(Math.floor(s.x), Math.floor(s.y))) drop(this.bolts, s, "ImpactCoreBossElectricProjectile"); else place(s, "energyProjectile_idle.png", "energyProjectile_idle.png", 12, 0.5, 20);
    }
  }
  // they stand where they are, pull you in and grind [data: speed 0]
  private moveWhirls(dt: number, P: { x: number; y: number; alive: boolean }) {
    const W = C.whirl;
    for (const w of [...this.whirls]) {
      w.t += dt; w.cd -= dt;
      if (w.t >= W.life) { this.whirls.splice(this.whirls.indexOf(w), 1); continue; }
      this.host.loop(`cbwhirl${w.id}`, "CoreBossWhirlwindProjectile/Particles", w.x, w.y);
      const d = Math.hypot(P.x - w.x, P.y - w.y);
      if (P.alive && d < W.pull && d > 0.2) this.world.pull(w.x, w.y, dt);
      if (P.alive && w.cd <= 0 && d <= W.r + 0.3) { w.cd = W.cd; this.host.hurt(W.damage * this.scale.damage, w.x, w.y, 0); }
    }
  }
  private moveVoid(dt: number, P: { x: number; y: number; alive: boolean }) {
    const V = C.void, on = this.voidT >= 0;
    if (on && (this.voidT += dt) >= V.time) this.voidT = -1;
    const r = zoneSize(Math.max(0, this.voidT) / V.time);
    if (this.voidT >= 0 && (this.voidHit -= dt) <= 0) { this.voidHit = 1; if (P.alive && Math.hypot(P.x - this.x, P.y - this.y) <= V.r && !this.zones.some((z) => Math.hypot(P.x - z.x, P.y - z.y) <= r)) this.host.drain(V.damage); }
    this.fog.draw(this.voidT >= 0, this.x, this.y, this.zones, r, this.clock);
  }
  private dies(dt: number) {
    const D = C.die, was = this.dying, end = this.lost + D.flash; this.dying += dt;
    const at = (t: number, f: () => void) => { if (was <= t && this.dying > t) f(); };
    at(1, () => { this.host.puff("CoreBoss/VulnerableCrashParticles", this.x, this.y, 0); this.host.sfx("coreBossGroundCrashImpact", this.x, this.y); });
    at(D.loot, () => { this.looted = true; this.host.died(this); });
    at(this.lost, () => { this.host.sfx("coreBossDeathAnticipation", this.x, this.y); this.host.puff("CoreBoss/AnticipationParticles", this.x, this.y, 0, 1.5); this.flash(-1); });
    if (this.dying > this.lost && this.dying < end) { this.flashT = 1; this.flashFor = 1 / Math.max(0.01, (this.dying - this.lost) / D.flash); }
    at(end, () => { this.host.sfx("coreBossDeathExplosion", this.x, this.y); this.host.puff("CoreBoss/ExplosionParticles", this.x, this.y, 0, 1.5); this.host.puff("AncientEnergyRing", this.x, this.y, 8, 1.5); this.host.shake(1.5, 2.5); });
    if (this.dying >= Math.max(D.gone, end + 1)) { this.dead = true; this.dying = -1; this.state = "none"; this.clear(); }
  }

  // ----- how it looks -----
  private cell(f: string, n: number, i: number) {
    const k = f + "#" + i, was = this.cells.get(k), t = f ? this.host.tex(f) : undefined; if (was || !t) return was ?? Texture.EMPTY;
    const w = Math.floor(t.width / n), c = new Texture({ source: t.source, frame: new Rectangle(t.frame.x + i * w, t.frame.y, w, t.height) }); this.cells.set(k, c); return c;
  }
  private event(name: string) {
    const s = (n: string) => this.host.sfx(n, this.x, this.y);
    if (name === "castAnticipation") s("coreBossCastAttackAnticipation");
    else if (name === "castAttack") s(this.state === "whirls" ? "coreBossCastAttackOmorothWhirlwinds" : this.state === "balls" ? "coreBossCastAttackRaAkaarTriangles" : "coreBossCastAttackAzeosBeams");
    else if (name === "voidAnticipation") s("coreBossVoidAttackAnticipation"); else if (name === "voidAttack") s("coreBossVoidAttackSpawn");
    else if (name === "vulnerableThud") s("coreBossGroundCrashArmsThud"); else if (name === "soulPowerup") this.flash(2);
    else if (/^crack/.test(name)) { s("coreBossPhaseChangeC" + name.slice(1)); this.host.shake(0.3, 1.5); this.flash(0.65); this.host.puff("CoreBossArmorChunk", this.x, this.y, 4, 3); }
    else if (name === "unleash") { this.second = true; this.host.shake(0.8, 1.5); this.flash(4); s("coreBossPhaseChangeBurst"); this.host.puff("CoreBossArmorChunk", this.x, this.y, 16, 3); this.runeOn = true; this.speak(lines.change(), 8); }
    else if (name === "die") { this.host.shake(0.8, 1.5); this.flash(4); }
  }
  private step(dt: number) {
    if ((this.blink -= dt) <= 0) { this.blink = rnd(2, 6); if (this.want[4].clip === "idle") this.play("blink", [4]); }
    this.want.forEach((w, i) => {
      let c = CLIPS[w.part][w.clip]; w.t += dt * c.fps;
      for (;;) {
        let f = 0, at = 0; while (f < c.n && w.t >= at + 1 + (c.hold[f] ?? 0)) at += 1 + (c.hold[f++] ?? 0);
        // (both arms and the head tell the same moment; the body and legs only follow)
        for (let k = w.frame + 1; k <= Math.min(f, c.n - 1); k++) for (const [n, e] of c.ev ?? []) if (n === k && (i === 4 || i === 1 || (i === 2 && /^cast/.test(e) && this.want[1].clip !== "castAttack"))) this.event(e);
        w.frame = Math.min(f, c.n - 1);
        if (f < c.n) break;
        if (c.loop) { w.t = 0; w.frame = 0; break; }
        if (!c.next) { w.frame = c.n - 1; break; }
        w.clip = c.next; w.t = 0; w.frame = -1; c = CLIPS[w.part][w.clip];
      }
    });
  }
  private draw(dt: number) {
    this.step(dt);
    const T = this.host.T, gone = this.dying >= 0 && this.dying > this.lost + C.die.flash;
    if (!this.looks.length) {
      this.box = new Container(); this.boxGlow = new Container(); this.host.layer.addChild(this.box); this.host.glow.addChild(this.boxGlow);
      this.rune = [new Sprite(this.host.tex("backRune.png") ?? Texture.EMPTY), new Sprite(this.host.tex("backRune_emissive.png") ?? Texture.EMPTY)];
      this.rune.forEach((r) => { r.anchor.set(0.5); r.position.set(0, -Math.round(4.0125 * T)); });
      // it shines, but behind the rest of it: the parts are cut out of its light
      const halo = new Container(); halo.filters = [new AlphaFilter({ alpha: 1 })]; this.rune[1].tint = 0x00ddff; this.box.addChild(this.rune[0]); this.boxGlow.addChild(halo); halo.addChild(this.rune[1]); // [data: emissiveColor 0, 2.98, 3.44]
      this.shadow = new Sprite(); this.shadow.tint = 0; this.shadow.alpha = 0.35; this.host.layer.addChild(this.shadow);
      for (const [part, flip, x, y] of PARTS) {
        const body = new Sprite(), glow = new Sprite(), flash = new Sprite(), hole = new Sprite(); flash.blendMode = "add"; hole.blendMode = "erase"; halo.addChild(hole); this.box.addChild(body); this.boxGlow.addChild(glow, flash);
        for (const s of [body, glow, flash, hole]) { s.position.set(Math.round(x * T), -Math.round(y * T)); s.scale.x = flip ? -1 : 1; }
        this.looks.push({ part, flip, x, y, clip: "", t: 0, frame: 0, body, glow, flash, hole }); this.sprites.push(body);
      }
    }
    const F = C.float, up = this.lift + (Math.sin(this.clock * F.speed) * F.bob) * (this.lift / F.height), px = Math.round(this.x * T), py = Math.round((this.y - up) * T);
    this.box!.position.set(px, py); this.boxGlow!.position.set(px, py); this.box!.zIndex = this.y * T; this.box!.visible = this.boxGlow!.visible = !gone;
    const f = this.flashT > 0 ? Math.min(1, this.flashT / this.flashFor) : 0;
    this.want.forEach((w, i) => {
      const l = this.looks[i], c = CLIPS[w.part][w.clip], k = /^(phaseTransition1|soulPowerup|weakenedLoop)$/.test(w.clip) ? c.a : /^(phaseTransition1End|death|deathLoop)$/.test(w.clip) || this.second ? c.b ?? c.a : c.a ?? c.b;
      if (!k) return;
      l.body.texture = this.cell(k.f, c.n, w.frame); l.glow.texture = this.cell(k.e, c.n, w.frame); l.flash.texture = l.hole.texture = l.body.texture; l.flash.alpha = f; l.flash.visible = f > 0; showHit(l.body, this.hurtT);
      for (const s of [l.body, l.glow, l.flash, l.hole]) s.anchor.set(k.p[0], 1 - k.p[1]);
      if (!i) { const s = this.shadow!; s.texture = l.body.texture; s.anchor.set(k.p[0], 1 - k.p[1]); s.position.set(px, Math.round((this.y - 1) * T)); s.zIndex = (this.y - 3) * T; s.visible = !gone; }
    });
    // the rune behind it grows and shrinks [guess: how fast]
    this.runeA = Math.max(0, Math.min(1, this.runeA + (this.runeOn && this.dying < 0 ? dt : -dt) * 2));
    for (const r of this.rune!) { r.scale.set(0.9 * smooth(this.runeA)); r.rotation = -(this.clock / 2.2833) * Math.PI * 2; r.visible = this.runeA > 0; } // [data: RuneSpin, a turn in 2.28 s]
    if (this.orbs.some((o) => o.hp > 0) && !gone) this.host.loop("cbback", "CoreBoss/BackParticles", this.x, this.y - 3 - up);
    if ((this.drawT += dt) >= 1 / 31) { for (const o of this.orbs) this.drawOrb(o, this.drawT); this.drawT = 0; }
    for (const o of this.orbs) if (o.body && o.glow && o.rig) { for (const s of [o.body, o.glow]) s.position.set(Math.round(o.x * T) - o.rig.ox, Math.round(o.y * T) - o.rig.oy); o.body.zIndex = o.y * T; }
  }
  private drawOrb(o: Orb, dt: number) {
    o.rig ??= new RigPainter(RIGS.coreOrb, 80, 80, 40, 56);
    if (!o.rig.load((f) => this.host.file(f), (f) => this.host.tex(f))) return;
    if (!o.body) { o.body = new Sprite(o.rig.tex!); o.glow = new Sprite(o.rig.glow!); this.host.layer.addChild(o.body); this.host.glow.addChild(o.glow); }
    const len = RIGS.coreOrb.clips[o.clip].len;
    if (o.clip === "Down" && o.clipT >= len) { o.clip = "Off"; o.clipT = 0; } else if (o.clip === "Up" && o.clipT >= len) { o.clip = "Idle"; o.clipT = 0; }
    const r = o.hurt > 0 ? 0.55 : 1; o.rig.draw(o.clip, o.clipT, dt, { tint: [1, r, r], pulse: o.hp > 0 ? 1 : 0.25 });
  }
  lights() {
    if (!this.near || this.dead || !this.looks.length) return [];
    const blue: [number, number, number] = [90, 200, 255], l = [{ x: this.x, y: this.y - 2, h: 2, r: 9, s: 0.9, c: blue }];
    for (const o of this.orbs) if (o.hp > 0) l.push({ x: o.x, y: o.y - 0.5, h: 1, r: 4, s: 0.7, c: blue });
    for (const b of this.beams.slice(0, 24)) if (b.t > 0) l.push({ x: b.x, y: b.y, h: 0.6, r: 3, s: 0.8, c: blue });
    for (const z of this.voidT >= 0 ? this.zones : []) l.push({ x: z.x, y: z.y, h: 1, r: 5, s: 0.7, c: [190, 150, 255] });
    return l;
  }
  private clear() {
    this.dropAll();
    this.box?.destroy({ children: true }); this.boxGlow?.destroy({ children: true }); this.shadow?.destroy(); this.box = this.boxGlow = this.shadow = this.rune = null; this.looks = []; this.sprites = [];
    for (const o of this.orbs) this.dropOrb(o);
    this.fog.clear(); this.voidT = -1;
    if (this.dead) { this.orbs = []; return; }
    if (this.dying >= 0) return;
    // (you went away: it is as if nothing had begun, and its first words are said)
    if (!this.orbs.length || this.state === "intro") this.makeOrbs();
    for (const o of this.orbs) { o.hp = this.orbMax; o.clip = "Idle"; }
    this.orbsAt = -1; this.orbBack = 0; this.runeOn = true; this.lines = []; this.falling = false; this.lift = this.liftFrom = C.float.height; this.play("idle"); this.rest();
  }
  hum(add: (sound: string, x: number, y: number) => void) {
    if (!this.near) return;
    if (this.meteor) { add("meteorGeiger", this.x, this.y); if (this.world.souls()) add("meteorHumming", this.x, this.y); }
    if (this.voidT >= 0) add("coreBossVoidAttackAmbienceLoop", this.x, this.y);
    for (const b of this.beams.slice(0, 4)) if (b.t > 0) add("azeosBeamLoop", b.x, b.y);
    for (const w of this.whirls.slice(0, 4)) add("omorothWind", w.x, w.y);
  }
  // i: the meteor is open; x, y: where it lay
  save(): BossSave { return { ...(this.dead || this.dying >= 0 ? { dead: true } : { hp: this.hp }), ...(this.meteor ? {} : { i: 1, x: this.x, y: this.y }) }; }
}
