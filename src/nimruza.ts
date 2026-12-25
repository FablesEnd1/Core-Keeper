// ===== Nimruza, Queen of the Burrowed Sands [data: GiantCicadaBossEntity, CicadaEnemyEntity, CicadaBossBuzzMortarProjectileEntity,
// her clips; decompiled: CicadaGiantBossSystem, GiantCicadaSlamArmsStateRequest, EnemyStagesStateRequest, GiantCicadaBoss] =====
// She rises out of the sand and stays there, slamming the ground with her arms. Each fifth of her health she screams and calls
// big cicadas; if you stand above her or far away she fills the place with void, but for a few safe spots.
import { Rectangle, Sprite, Texture } from "pixi.js";
import { type Boss, type BossHost, type BossSave, type Mob } from "./bosses";
import { RIGS } from "./rigData";
import { RigPainter } from "./rig";

export const NIMRUZA = {
  hp: 228320, chest: 208, loot: 721, regen: 0.2, regenAfter: 5, spawn: 9, stages: 5, lowest: 0.6, change: 4, far: 40,
  slam: { cd: 0.1, antic: 0.4, time: 4, hit: 1.3, r: 3, sand: 4, damage: 732 },
  void: { cd: 30, time: 12, r: 25, damage: 0.2 },
  nymphs: { most: 14, at: 6 },
  cicada: { damage: 450, buzz: 2.5, buzzR: 8, charge: 381, chargeR: 2, speed: 7, mul: 3.3 },
  die: { head: 8.85, show: 11.5, talk: 14.5, loot: 30, gone: 45 },
};
export const NIMRUZA_FILES = ["cicadaParasite_spawn.png", "cicadaParasite_idle.png"];
// where each arm comes down, and what it looks like [data; decompiled: GiantCicadaAttackPoints] (y down the screen)
const SLAMS = [["AttackLeftFar", -7, 6], ["AttackLeft", -4.3, 4], ["AttackCenter", 0, 3], ["AttackRight", 4.3, 4], ["AttackRightFar", 7, 6], ["AttackCenterFar", 0, 6.5]] as const;
export function slamFor(dx: number, dy: number) {
  const d = dx * dx + dy * dy;
  if (Math.abs(dx) <= 2.5) return d < 30 ? 2 : 5;
  return dx < 0 ? (d < 70 ? 1 : 0) : d < 70 ? 3 : 4;
}
const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
// how wide a safe spot is, some way (0-1) through the void
export function safeSize(moving: boolean, k: number) {
  if (moving) return 10 + (6 - 10) * Math.max(0.1, Math.min(1, k));
  const x = smooth(k), a = 0.3;
  return x < a ? 14 + (3.5 - 14) * smooth(x / a) : 3.5 + (1.5 - 3.5) * (1 - Math.exp((-5 * (x - a)) / (1 - a)));
}
const LINES = ["A fellow conqueror. Thy triumphs have been observed from afar.", "How regrettable."];
type Cicada = { m: Mob; s: "spawn" | "still" | "roam" | "antic" | "charge" | "end"; t: number; on: boolean; buzz: number; ring: number; charge: number; tx: number; ty: number; dx: number; dy: number; hit: boolean };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export class Nimruza implements Boss {
  id = "nimruza"; name = "Nimruza, Queen of the Burrowed Sands";
  hp: number; max: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead = true;
  sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  state: "none" | "spawn" | "idle" | "slam" | "scream" | "block" | "stage" = "none";
  t = 0; stage = NIMRUZA.stages - 1; slams = 0; cicadas: Cicada[] = []; voidT = -1; safe: { x: number; y: number }[] = [];
  private host: BossHost; private scale: { hp: number; damage: number };
  private kind = 0; private step = 0; private stepT = 0; private cd = 0; private farN = 0; private quiet = 0; private healT = 0; private hurtT = 0;
  private voidCd = 30; private moving = false; private voidHit = 0; private nymphCd = 0; private clock = 0; private head = 0; private did = 0; private flashT = 0; private flashWho = 0; private looted = false;
  private rig: RigPainter | null = null; private ghost: Sprite | null = null; private cells = new Map<string, Texture>(); private drawT = 0;
  constructor(host: BossHost, at: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.scale = scale; this.x = at.x; this.y = at.y;
    this.max = Math.round(NIMRUZA.hp * scale.hp); this.hp = this.max;
    if (saved && !saved.dead) { this.dead = false; this.hp = saved.hp ?? this.max; this.stage = this.stageNow(); this.state = "idle"; }
  }
  private stageNow() { return Math.max(0, Math.min(NIMRUZA.stages - 1, Math.ceil((this.hp / this.max) * NIMRUZA.stages) - 1)); }
  private get quick() { return NIMRUZA.lowest + (1 - NIMRUZA.lowest) * (this.stage / (NIMRUZA.stages - 1)); } // [guess: evenly between]
  private set(s: Nimruza["state"]) { this.state = s; this.t = 0; this.did = 0; }
  // the idol is on its sign
  call() {
    if (!this.dead || this.dying >= 0) return;
    this.dead = false; this.hp = this.max; this.stage = NIMRUZA.stages - 1; this.slams = 0; this.voidCd = NIMRUZA.void.cd; this.voidT = -1; this.farN = 0; this.looted = false; this.head = 0;
    this.set("spawn");
    this.breakAll(0, -3);
  }
  private breakAll(ox: number, oy: number) {
    const x = this.x + ox, y = this.y + oy, r = NIMRUZA.slam.sand;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = Math.floor(x) + i, b = Math.floor(y) + j; if ((a + 0.5 - x) ** 2 + (b + 0.5 - y) ** 2 <= r * r && this.host.wall(a, b)) this.host.smash(a, b); }
  }
  // her weak spot takes hits only while she isn't screaming, blocking or rising
  get open() { return this.state === "idle" || this.state === "slam"; }
  parts() { return this.dead || this.dying >= 0 || !this.near || this.state === "spawn" ? [] : [{ x: this.x, y: this.y - 0.3, r: 1 }, { x: this.x, y: this.y - 1.6, r: 1.6 }]; }
  hit(dmg: number) {
    if (this.dead || this.dying >= 0 || !this.open) return false;
    this.hp = Math.max(0, this.hp - dmg); this.quiet = 0; this.hurtT = 0.15;
    if (this.hp <= 0) {
      this.dying = 0; this.did = 0; this.voidT = -1; this.host.shake(1.5, 2.5);
      for (const c of this.cicadas) if (!this.host.gone(c.m)) this.host.remove(c.m);
      this.cicadas = [];
    }
    return true;
  }
  update(dt: number) {
    const P = this.host.player(), dx = P.x - this.x, dy = P.y - this.y, dist = Math.hypot(dx, dy), N = NIMRUZA;
    this.near = dist < 45;
    if (!this.near || this.dead) {
      this.fighting = false;
      if (this.sprites.length) this.clear();
      if (!this.dead && this.dying < 0) this.hp = Math.min(this.max, this.hp + (this.max * N.regen * dt) / 5);
      if (this.dying >= 0) { if (!this.looted) this.host.died(this); this.dead = true; this.dying = -1; } // (you left while she was dying)
      return;
    }
    this.clock += dt; this.hurtT -= dt; this.flashT -= dt; this.t += dt; this.drawT += dt;
    if (this.dying >= 0) { this.fighting = false; this.die(dt); this.draw(P); return; }
    this.fighting = P.alive && dist < N.far;
    if ((this.quiet += dt) >= N.regenAfter && !this.fighting && (this.healT += dt) >= 5) { this.healT = 0; this.hp = Math.min(this.max, this.hp + this.max * N.regen); }
    this.voidCd -= dt; this.nymphCd -= dt; this.cd -= dt;
    this.moveVoid(dt, P); this.moveCicadas(dt, P);
    const st = this.stageNow();
    if (st !== this.stage && this.state !== "stage" && this.state !== "spawn") {
      const down = st < this.stage;
      this.stage = st;
      if (down) {
        this.set("stage"); this.callCicadas(st > 2 ? 2 : 3); this.nymphCd = 30;
        if (this.voidT < 0 && this.voidCd <= 0) this.startVoid(true);
      }
    }
    const ev = (at: number, n: number, f: () => void) => { if (this.t >= at && this.did === n) { this.did++; f(); } };
    switch (this.state) {
      case "spawn":
        if (this.t < 4.5) this.host.loop("nimruzarise", "GiantCicadaBoss/SpawnParticles", this.x, this.y - 1);
        ev(0, 0, () => { this.host.sfx("giantCicadaEmerge", this.x, this.y); this.host.shake(4.4, 1); });
        ev(4.5, 1, () => this.host.sfx("giantCicadaScream", this.x, this.y));
        ev(5, 2, () => this.host.sfx("giantCicadaArmFlex", this.x, this.y));
        ev(5.883, 3, () => this.host.sfx("giantCicadaArmFlex", this.x, this.y));
        ev(8, 4, () => this.host.sfx("giantCicadaActivate", this.x, this.y));
        if (this.t >= N.spawn) { this.set("idle"); this.cd = N.slam.cd; }
        break;
      case "stage": case "scream":
        ev(0.833, 0, () => { this.host.sfx("giantCicadaScream", this.x, this.y); this.host.shake(3.5, 1.5); });
        if (this.t >= (this.state === "stage" ? N.change : 3.917)) { this.set("idle"); this.cd = N.slam.cd * this.quick; }
        break;
      case "block": if (this.t >= 2) { this.set("idle"); this.cd = N.slam.cd * this.quick; } break;
      case "idle": if (this.fighting && this.cd <= 0) this.choose(dx, dy, dist * dist); break;
      case "slam": this.slam(dt, P);
    }
    this.draw(P);
  }
  private choose(dx: number, dy: number, d2: number) {
    const N = NIMRUZA;
    if (this.stage < 1) this.kind = Math.floor(Math.random() * 6);
    else if (d2 >= 130) {
      // too far: she shields herself, and every third time calls nymphs
      if (++this.farN >= 3) { this.farN = 0; this.callNymphs(); this.set("scream"); } else this.set("block");
      return;
    } else if (dy <= 1) {
      if (this.voidCd < 12 && this.voidT < 0) { this.startVoid(false); this.set("scream"); } else this.cd = N.slam.cd;
      return;
    } else this.kind = slamFor(dx, dy);
    this.farN = 0; this.slams++; this.step = 0; this.stepT = N.slam.antic * this.quick; this.set("slam");
  }
  private slam(dt: number, P: { x: number; y: number; alive: boolean }) {
    const S = NIMRUZA.slam, q = this.quick, [, ox, oy] = SLAMS[this.kind], x = this.x + ox, y = this.y + oy;
    this.stepT -= dt;
    if (this.step === 1) {
      this.host.loop("nimruzaaim", "GiantCicadaBoss/AttackAnticipation", x, y);
      if (this.t / q >= 0.85 && !this.did) { this.did = 1; this.flashT = 0.15; this.flashWho = this.kind === 2 || this.kind === 5 ? 2 : this.kind < 2 ? 0 : 1; this.host.sfx("giantCicadaArmSlamAnticipation", this.x, this.y); }
    }
    if (this.step === 2 && this.did === 1 && this.t / q >= 3) { this.did = 2; this.host.puff("GiantCicadaBoss/ClawRelease", x, y, 0); this.host.sfx("sandDestroy", x, y); }
    if (this.stepT > 0) return;
    if (this.step === 0) { this.step = 1; this.t = 0; this.stepT = S.hit * q; }
    else if (this.step === 1) {
      this.step = 2; this.stepT = (S.time - S.hit) * q;
      if (P.alive && Math.hypot(P.x - x, P.y - y) <= S.r + 0.3) this.host.hurt(S.damage * this.scale.damage, x, y, -3);
      this.breakAll(ox, oy);
      this.host.puff("GiantCicadaBoss/SandExplosionParticles", x, y, 0); this.host.sfx("giantCicadaArmSlam", x, y); this.host.shake(0.3, 3.5);
      // every second slam wakes one of the cicadas she called
      if (this.slams % 2 === 0) { const c = this.cicadas.find((v) => !v.on); if (c) { c.on = true; c.buzz = rnd(8, 14); } }
      if (this.slams % 4 === 3 && this.nymphCd <= 0) { if (this.stage === NIMRUZA.stages - 1 && this.slams === 7) this.callCicadas(2); else this.callNymphs(); }
    } else if (this.step === 2) { this.step = 3; this.stepT = 0.3; }
    else {
      this.set("idle"); this.cd = S.cd * q;
      if (this.stage <= 2 && this.slams % 8 === 0 && this.voidT < 0 && this.voidCd <= 0) { this.startVoid(Math.random() <= 0.35); this.nymphCd = NIMRUZA.void.time; }
    }
  }
  private startVoid(moving: boolean) {
    this.voidCd = NIMRUZA.void.cd; this.voidT = 0; this.voidHit = 0.5; this.moving = moving;
    this.safe = moving ? [{ x: this.x, y: this.y + 10 }] : SLAMS.map(([, x, y]) => ({ x: this.x + x, y: this.y + y }));
    this.host.sfx("giantCicadaVoidAttackSpawn", this.x, this.y);
  }
  // the void takes a fifth of your health each second, but not in a safe spot
  private moveVoid(dt: number, P: { x: number; y: number; alive: boolean }) {
    const V = NIMRUZA.void;
    if (this.voidT < 0) return;
    this.voidT += dt;
    if (this.voidT >= V.time) { this.voidT = -1; this.host.sfx("coreBossVoidAttackSpawn", this.x, this.y); return; }
    if (this.moving) this.safe[0].y = Math.max(this.safe[0].y - 0.8 * dt, this.y + 2);
    const r = safeSize(this.moving, this.voidT / V.time);
    if ((this.voidHit -= dt) > 0) return;
    this.voidHit = 1;
    if (P.alive && Math.hypot(P.x - this.x, P.y - this.y) <= V.r && !this.safe.some((s) => Math.hypot(P.x - s.x, P.y - s.y) <= r)) this.host.drain(V.damage);
  }
  private callNymphs() {
    const N = NIMRUZA.nymphs, n = Math.max(0, Math.min(N.at, N.most - this.host.count("CicadaNymph", this.x, this.y, Math.sqrt(500))));
    const at = [[-9.5, 2.5], [-10.5, 7.5], [-9.5, 12.5], [9.5, 2.5], [10.5, 7.5], [9.5, 12.5]].sort(() => Math.random() - 0.5);
    for (const [x, y] of at.slice(0, n)) this.host.spawn("CicadaNymph", this.x + x, this.y + y);
  }
  private callCicadas(n: number) {
    for (const [x, y] of [[-11, 1], [11, 1], [0, 16]].slice(0, n)) {
      const m = this.host.creature("CicadaEnemy", this.x + x, this.y + y); if (!m) continue;
      m.still = true; m.melee = false; m.act = "spawn"; m.actT = 2.2; m.playReset = true;
      this.cicadas.push({ m, s: "spawn", t: 0, on: false, buzz: rnd(2.5, 3.5), ring: -1, charge: 20, tx: this.x, ty: this.y + 6, dx: 0, dy: 1, hit: false });
    }
  }
  // the big cicadas: still at first but buzzing, then flying about and charging [approximation: the game moves them tile by tile, like a snake]
  private moveCicadas(dt: number, P: { x: number; y: number; alive: boolean }) {
    const C = NIMRUZA.cicada, T = this.host.T;
    for (const c of [...this.cicadas]) {
      if (this.host.gone(c.m)) { this.cicadas.splice(this.cicadas.indexOf(c), 1); continue; }
      const x = c.m.x / T, y = c.m.y / T, dx = P.x - x, dy = P.y - y, d = Math.hypot(dx, dy) || 1;
      const act = (a: string, t: number) => { c.m.act = a; c.m.actT = t; c.m.playReset = true; };
      c.t += dt; c.charge -= dt; c.m.still = true;
      const go = (vx: number, vy: number) => { const nx = x + vx * dt, ny = y + vy * dt; if (!this.host.wall(Math.floor(nx), Math.floor(ny))) { c.m.x = nx * T; c.m.y = ny * T; return true; } return false; };
      if (c.s === "spawn") { if (c.t < 2.2) continue; c.s = "still"; c.t = 0; }
      // a buzz that builds up around itself, then bursts
      if (c.ring >= 0) {
        this.host.loop(`nimruzabuzz${this.cicadas.indexOf(c)}`, "CicadaBossBuzzMortarProjectile/AOERingSuck", x, y);
        if ((c.ring += dt) >= C.buzz) { c.ring = -1; this.host.puff("CicadaBossBuzzMortarProjectile/AOERingBlast", x, y, 0); if (P.alive && d <= C.buzzR) this.host.hurt(C.damage * this.scale.damage, x, y, 2); }
      } else if ((c.s === "still" || c.s === "roam") && (c.buzz -= dt) <= 0 && d < 20) { c.ring = 0; c.buzz = c.on ? rnd(8, 14) : rnd(2.5, 3.5); }
      if (c.s === "still" && c.on) { c.s = "roam"; c.t = 0; }
      else if (c.s === "roam") {
        if (d <= 4 && c.charge <= 0 && c.ring < 0) { c.s = "antic"; c.t = 0; act("chargeAnticipation", 1); continue; }
        const ex = c.tx - x, ey = c.ty - y, e = Math.hypot(ex, ey);
        if (e < 1 || c.t > 3) { c.t = 0; const near = Math.random() < 0.6; c.tx = (near ? P.x : this.x) + rnd(-4.5, 4.5); c.ty = (near ? P.y : this.y + 7) + rnd(-3, 3); }
        else if (c.ring < 0) { if (!go((ex / e) * C.speed * 0.5, (ey / e) * C.speed * 0.5)) c.t = 9; }
      } else if (c.s === "antic") { c.dx = dx / d; c.dy = dy / d; if (c.t >= 1) { c.s = "charge"; c.t = 0; c.hit = false; act("charge", 0.6); } }
      else if (c.s === "charge") {
        const on = go(c.dx * C.speed * C.mul, c.dy * C.speed * C.mul);
        if (!c.hit && P.alive && d <= C.chargeR) { c.hit = true; this.host.hurt(C.charge * this.scale.damage, x, y, 5); }
        if (!on || c.t >= 0.6) { c.s = "end"; c.t = 0; act("chargeEnd", 0.8); }
      } else if (c.s === "end" && c.t >= 0.8) { c.s = "roam"; c.t = 0; c.charge = rnd(2, 3); }
    }
  }
  private die(dt: number) {
    const D = NIMRUZA.die, was = this.dying; this.dying += dt;
    const at = (t: number, f: () => void) => { if (was <= t && this.dying > t) f(); }, sfx = (s: string) => this.host.sfx(s, this.x, this.y);
    const boom = (p: string, s: string, x: number, y: number) => { this.host.puff(p, this.x + x, this.y + y, 1, 1); sfx(s); };
    at(0.083, () => boom("GiantCicadaBossDeathBulb", "giantCicadaDeathWeakSpotExplosion", 0, 0.5));
    at(0.117, () => { sfx("giantCicadaDeathScream"); this.host.shake(3.5, 1.5); });
    at(5.167, () => { this.flashT = 0.5; this.flashWho = 0; }); at(5.5, () => { this.flashT = 0.5; this.flashWho = 1; });
    at(5.667, () => boom("GiantCicadaBossDeathArm", "giantCicadaDeathArmExplosion", -4, 1)); at(6.017, () => boom("GiantCicadaBossDeathArm", "giantCicadaDeathArmExplosion", 4, 1));
    at(6.483, () => boom("GiantCicadaBossDeathBody", "giantCicadaDeathBodyExplosion", 0, 0)); at(7, () => { this.host.puff("DirtImpact", this.x, this.y, 1); sfx("giantCicadaDeathExplosion"); });
    // what sat inside her has something to say
    const l1 = D.talk + LINES[0].length * 0.1 + 2, l2 = l1 + LINES[1].length * 0.1 + 2, end = l2 + 1.5;
    at(D.show, () => sfx("giantCicadaDeathParasiteAppear"));
    at(D.talk, () => this.host.say(LINES[0], this.x, this.y - 4.5, l1 - D.talk)); at(l1, () => this.host.say(LINES[1], this.x, this.y - 4.5, l2 - l1));
    at(l2 + 1, () => sfx("giantCicadaDeathParasiteExit")); at(end + 0.567, () => sfx("bossDeathAnticipation"));
    at(end + 1.167, () => boom("GiantCicadaBossDeathHead", "giantCicadaDeathExplosion", 0, -1));
    this.burst = end; this.ghostT = this.dying - D.show; this.ghostEnd = l2 + 1;
    at(D.loot, () => { this.looted = true; this.host.died(this); });
    if (this.dying >= D.gone) { this.dead = true; this.dying = -1; this.state = "none"; this.clear(); }
  }
  private burst = 99; private ghostT = -1; private ghostEnd = 99;
  private draw(P: { x: number; y: number }) {
    const T = this.host.T;
    this.rig ??= new RigPainter(RIGS.nimruza, 512, 416, 256, 256);
    if (!this.rig.load((f) => this.host.file(f), (f) => this.host.tex(f))) return;
    if (!this.sprites.length) {
      const body = new Sprite(this.rig.tex!), glow = new Sprite(this.rig.glow!);
      this.host.layer.addChild(body); this.host.glow.addChild(glow); this.sprites = [body, glow];
      this.drawT = 1;
    }
    const [body, glow] = this.sprites, d = this.dying, q = this.quick;
    for (const s of this.sprites) s.position.set(Math.round(this.x * T) - this.rig.ox, Math.round(this.y * T) - this.rig.oy);
    body.zIndex = this.y * T;
    if (this.drawT >= 1 / 31) {
      const dt = this.drawT; this.drawT = 0;
      let clip = "Idle", t = this.clock;
      if (d >= 0) { if (d < NIMRUZA.die.head) { clip = "Death"; t = d; } else if (d < this.burst) { clip = "DeadHead"; t = 0; } else { clip = "HeadExplode"; t = d - this.burst; } }
      else if (this.state === "spawn") { clip = "Spawn"; t = this.t; }
      else if (this.state === "slam" && this.step > 0) { clip = SLAMS[this.kind][0]; t = this.t / q; }
      else if (this.state === "scream" || this.state === "stage") { clip = "Scream"; t = this.t; }
      else if (this.state === "block") { clip = "Block"; t = 0; }
      // her head follows you, up to 20 degrees, once she's hurt
      const a = (Math.atan2(-(P.x - this.x), P.y - (this.y - 3)) * 180) / Math.PI, want = d < 0 && this.stage > 0 && this.state === "idle" && Math.abs(a) < 20 ? -a : 0;
      this.head += (-want - this.head) * Math.min(1, dt * 1.5);
      const f = this.flashT > 0 ? Math.min(1, this.flashT * 6) : 0, w = this.flashWho, tint = [1, 0.6, 0.7, 0.8, 1, 1][d >= 0 ? 0 : this.stage + 1], red = this.hurtT > 0 ? 0.55 : 1;
      const beat = this.open ? 0.75 + 0.5 * Math.max(0, Math.sin(this.clock * Math.PI)) : 0.5;
      this.rig.draw(clip, t, dt, { turn: { HeadRotator: [0, this.head, 0] }, tint: [1, tint * red, tint * red], pulse: beat, flash: (n, left) => (f && /Arm/.test(n) && (w === 2 || (w === 0) === left) ? f : 0) });
    }
    body.visible = glow.visible = !(d >= 0 && d > this.burst + 1.167);
    // what speaks out of her head
    const on = this.ghostT > 0 && d >= 0 && d < this.ghostEnd;
    if (on && !this.ghost) { this.ghost = new Sprite(); this.host.layer.addChild(this.ghost); }
    if (this.ghost) {
      this.ghost.visible = on;
      const g = this.ghostT, rise = g < 0.6;
      this.ghost.texture = rise ? this.cell("cicadaParasite_spawn.png", 70, 69, Math.floor(g * 10)) : this.cell("cicadaParasite_idle.png", 69, 60, Math.floor(g * 10) % 10);
      this.ghost.anchor.set(rise ? 0.5 : 0.492, 1 - (rise ? 0.464 : 0.542)); this.ghost.position.set(Math.round(this.x * T) - 2, Math.round((this.y - 4.375) * T)); this.ghost.zIndex = this.y * T + 1;
    }
    this.drawVoid();
  }
  private cell(f: string, w: number, h: number, i: number) {
    const k = f + i, was = this.cells.get(k), t = this.host.tex(f); if (was || !t) return was ?? Texture.EMPTY;
    const c = new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, h) }); this.cells.set(k, c); return c;
  }
  // [approximation: a dark cloud with holes and a bright rim; the game's void shader isn't in the export]
  private fogA = 0; private fogPic: { c: HTMLCanvasElement; t: Texture; s: Sprite } | null = null;
  private drawVoid() {
    const T = this.host.T, V = NIMRUZA.void, on = this.voidT >= 0;
    this.fogA = Math.max(0, Math.min(1, this.fogA + (on ? 1 : -1) / 120));
    if (!this.fogA) { if (this.fogPic) this.fogPic.s.visible = false; return; }
    const D = 2, size = (V.r * 2 * T) / D;
    if (!this.fogPic) { const c = document.createElement("canvas"); c.width = c.height = size; const t = Texture.from(c); t.source.scaleMode = "nearest"; const s = new Sprite(t); s.scale.set(D); this.host.glow.addChild(s); this.fogPic = { c, t, s }; }
    const { c, t, s } = this.fogPic, g = c.getContext("2d")!, r = on ? safeSize(this.moving, this.voidT / V.time) : 0, u = T / D, blob = (x: number, y: number, rad: number, k: number) => { g.beginPath(); for (let i = 0; i <= 144; i++) { const a = (i / 144) * Math.PI * 2, q = rad * u + Math.sin(a * 5 + this.clock * 1.7 + k) * 1.6 + Math.sin(a * 9 - this.clock * 2.3 + k) * 1.1; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
    s.visible = true; s.alpha = this.fogA * 0.82; s.position.set(Math.round((this.x - V.r) * T), Math.round((this.y - V.r) * T));
    g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, size, size);
    blob(size / 2, size / 2, V.r - 0.5, 0); g.fillStyle = "#12061f"; g.fill();
    g.fillStyle = "#2b215f"; for (let i = 0; i < 90; i++) { const a = i * 2.4, q = ((i * 37) % 97) / 97 * (V.r - 1) * u, z = 1 + ((i + Math.floor(this.clock * 6)) % 4); g.fillRect(Math.round(size / 2 + Math.cos(a + this.clock * 0.05) * q), Math.round(size / 2 + Math.sin(a + this.clock * 0.05) * q), z, z); }
    if (r > 0) {
      g.fillStyle = "#8539d1"; this.safe.forEach((p, i) => { blob((p.x - this.x + V.r) * u, (p.y - this.y + V.r) * u, r + 0.2, i); g.fill(); });
      g.globalCompositeOperation = "destination-out"; this.safe.forEach((p, i) => { blob((p.x - this.x + V.r) * u, (p.y - this.y + V.r) * u, r, i); g.fill(); });
    }
    t.source.update();
  }
  lights() { return this.near && this.sprites.length && this.state !== "none" ? [{ x: this.x, y: this.y - 1, h: 2, r: 9, s: 0.6, c: [190, 150, 255] as [number, number, number] }] : []; }
  private clear() {
    for (const s of this.sprites) s.destroy();
    this.sprites = []; this.ghost?.destroy(); this.ghost = null;
    if (this.fogPic) { this.fogPic.s.destroy(); this.fogPic.t.destroy(true); this.fogPic = null; }
    for (const c of this.cicadas) if (!this.host.gone(c.m)) this.host.remove(c.m);
    this.cicadas = []; this.voidT = -1; this.fogA = 0;
    if (!this.dead && this.dying < 0) this.set("idle");
  }
  hum(add: (sound: string, x: number, y: number) => void) { if (this.dying > NIMRUZA.die.show && this.dying < this.ghostEnd) add("giantCicadaDeathParasiteLoop", this.x, this.y); }
  save(): BossSave { return this.dead || this.dying >= 0 ? { dead: true } : { hp: this.hp }; }
}
