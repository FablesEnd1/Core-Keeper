// ===== S.A.H.A.B.A.R. [data: RobotBossEntity, RobotBossLegEntity, RobotBossVoidChaserEntity, its shots, its clips;
// decompiled: SpiderRobotSystem, RobotBoss, RobotBossLeg, RobotBossActivatorConsole, RobotBossAnticipationFX] =====
// It sits dead behind a console until that is given a Profane Override, then walks about on four legs. Nothing hurts its body
// while it stands: break all four legs and it falls down for a while.
import { Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import { type Boss, type BossHost, type BossSave, Rest } from "./bosses";
import { RIGS, type Rig } from "./rigData";
import { type Pose, type Q, qmul, euler, RigPainter } from "./rig";

export const SAHABAR = {
  hp: 144414, chest: 229, loot: 734, regen: 0.03, regenAfter: 35, /* 15 s to leave the fight [data: OverrideLeaveCombatTime], then 20 */ enrage: 0.5, calm: 0.7, fight: 40, near: 55,
  leg: { hp: 8741, broken: 22, x: 4.5, z: 2.3, ex: 3.2, ez: 2.2, far: 1.9, ahead: 0.6, cd: 1, speed: 10, lift: 3.5, land: 0.22, late: 2, crush: 2, r: 1.1 },
  speed: 2.2, crush: 4, wake: { all: 17, legs: 10.5, hide: 5, console: 14 },
  down: { open: 1.8, all: 10, up: 5, lost: 0.25, least: 0.08, parts: 0.65, lava: 2000 },
  push: { r: 4.5, force: 4 },
  small: { damage: 315, speed: 12, r: 0.5, tile: 0.2, life: 2.5 }, large: { damage: 315, speed: 16, r: 1, tile: 1.4, life: 2.5, every: 0.35 },
  mortar: { damage: 512, antic: 1.2, every: 0.075, cd: [11, 16], near: 6, far: 20, spread: [4, 8], air: 0.46, more: 0.1, fall: 0.6, fireR: 2, voidR: 0.45 },
  chaser: { hp: 3, speed: 2.5, sees: 10, life: 12, touch: 1, r: 2, damage: 158 },
  chain: 7, die: { clip: 9, loot: 36, gone: 40 },
};
// the sheets of its face, each a row of 32 x 32 pictures
const FACES: Record<string, number> = { blink: 4, blinkEnrage: 1, skimLeft: 4, skimRight: 4, skimLeftEnrage: 4, skimRightEnrage: 4, attack: 9, attackEnrage: 8, rangedAttack: 4, rangedAttackEnrage: 2, wakeUp: 7, enrage: 16, fall: 10, death: 12 };
export const SAHABAR_FILES = [...Object.keys(FACES).map((f) => `robotBossMonitor_${f}.png`), "robotBossLargeProjectile_anim.png", "robotBossLargeProjectile_anim_void.png", "robotBossFireRocketMortarProjectile_state0.png", "robotBossMortar_state0.png",
  "robotBulletSpawner_idle.png", "electricProjectile_idle.png", "robotBossActivatorConsole_opening.png", "sahabarStatic_floorCables_idle.png", "sahabarStatic_idle.png", "sahabarStatic_cableTip_opening.png", "sahabarStatic_screen_opening.png"];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// which ways a burst goes, in degrees [decompiled: ControlRangeAttackPatternsJob, by rangeAttackIndex % 6]
export function burst(index: number): number[] {
  const [n, off] = [[8, 0], [4, 0], [4, 45], [4, 30], [4, 60], [8, 0]][index % 6];
  return Array.from({ length: n }, (_, i) => off + (i * 360) / n);
}
// a burst's times: how long it aims, fires, ends and waits. n: which of the chain it is, from 1
export function burstTimes(n: number, angry: boolean) {
  const last = n >= SAHABAR.chain * (angry ? 2 : 1), d = 0.3;
  return { antic: n === 1 ? 1.2 : d / 2, fire: last ? 1 : d / 3, end: last ? 1 : d / 3, cd: last ? 4 : d, last };
}
export const bigTimes = (angry: boolean, low: boolean) => (angry ? { antic: low ? 1.5 : 2, fire: low ? 1.8 : 3, end: 0.5, cd: 6 } : { antic: 2.4, fire: 2, end: 1, cd: 6 });
export const voidRockets = (index: number, angry: boolean) => angry && (index % 2 === 0 || index % 3 === 0);
// where its legs want to be round its body (y down the screen): 0 back left, 1 back right, 2 front right, 3 front left
export function legSpot(i: number, angry: boolean, broken: boolean) {
  const L = SAHABAR.leg, x = angry ? L.ex : L.x, z = angry ? L.ez : L.z, k = broken ? 0.8 : 1;
  return { x: (i === 0 || i === 3 ? -x : x) * k, y: (i < 2 ? -z : z) * k };
}
// its round: along an arc about the Core and back, 5 tiles nearer or further, 10 degrees to each side
// [data: RoamingStateAuthoring pathType 0; approximation: about its own room, where the game takes the middle of the biome]
export function round(home: { x: number; y: number }, rand: () => number): { x: number; y: number }[] {
  const R = Math.max(80, Math.hypot(home.x, home.y)), a0 = Math.atan2(home.y, home.x), w = (10 * Math.PI) / 180, out: { x: number; y: number }[] = [];
  let a = 0, dir = 1, off = 0, want = 0, back = false;
  for (let n = 0; n < 999; n++) {
    if (n % 5 === 0) want = (rand() * 2 - 1) * 5;
    off += (want - off) * 0.5;
    out.push({ x: Math.cos(a0 + a) * (R + off), y: Math.sin(a0 + a) * (R + off) });
    a += (dir * (11.6 + rand() * 4)) / R;
    if (back && a >= 0) break;
    if (dir > 0 && a > w) { a = w; dir = -1; } else if (dir < 0 && a < -w) { a = -w; dir = 1; back = true; }
  }
  return out;
}

// ----- its shape: the body, and the same leg four times, as one model so that they hide each other rightly -----
const LEG = RIGS.sahabarLeg.nodes, SKIP = LEG.length, BODY = RIGS.sahabar.nodes.length;
const [WHOLE, SHIN, TIP] = ["WholeThing", "RobotBoss_leg", "pointTightEnd"].map((n) => LEG.findIndex((q) => q.n === n));
export function build(): Rig {
  const b = RIGS.sahabar, l = RIGS.sahabarLeg, nodes = b.nodes.map((n) => ({ ...n }));
  for (let i = 0; i < 4; i++) for (const n of LEG) nodes.push({ ...n, up: n.up < 0 ? -1 : BODY + i * SKIP + n.up });
  return { nodes, mats: { ...b.mats, ...l.mats }, clips: b.clips };
}
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3) => Math.hypot(...a);
const D = 180 / Math.PI;
// turned to look along a line, its top up [Unity: Quaternion.LookRotation]
const look = (v: V3): Q => { const l = len(v) || 1; return euler(-Math.asin(clamp(v[1] / l, -1, 1)) * D, Math.atan2(v[0], v[2]) * D, 0); };
// [decompiled: RobotBoss.AnimateLegs] the shoulders reach from the body to the knees, the thighs from there to the legs' elbows.
// pose: of the whole model, in place; feet: x, height, z of each leg from the body's place
export function joinLegs(rig: RigPainter, p: Pose, feet: V3[]) {
  const node = (n: string, from = 0) => rig.rig.nodes.findIndex((q, i) => i >= from && q.n === n), anchor = rig.place(p, node("ShouldAnchorPoint"));
  // legs 0-3 belong to the joints on their own side: far back left, back right, front right, front left
  const own = ["RobotBossThighController_3", "RobotBossThighController_2", "RobotBossThighController", "RobotBossThighController_1"];
  feet.forEach((f, i) => {
    const at = BODY + i * SKIP, c = node(own[i]), ctl = rig.place(p, c);
    p[at] = { ...p[at], pos: f };
    const whole = rig.place(p, at + WHOLE), knee = anchor.map((v, j) => (v + (j === 1 ? 1.8 : 0) + whole[j]) / 2) as V3, to = sub(knee, ctl), out = sub(whole, ctl);
    p[at + WHOLE] = { ...p[at + WHOLE], rot: look(out) };
    p[at + SHIN] = { ...p[at + SHIN], rot: euler(12, 0, 0) }; // (its joint above is turned right round already)
    const tip = rig.place(p, at + TIP), thigh = sub(tip, knee), long = len(to);
    const q = look(to), back = rig.turnOf(p, rig.rig.nodes[c].up), inv = ([x, y, z, w]: Q): Q => [-x, -y, -z, w];
    p[c] = { ...p[c], rot: qmul(inv(back), q) };

    const [sh, jo, th] = kids(rig, c);
    p[sh] = { ...p[sh], sc: [1, 1, long] };
    p[jo] = { ...p[jo], pos: [0, 0, long] };
    p[th] = { ...p[th], pos: [0, 0, long], rot: qmul(inv(q), qmul(look(thigh), euler(0, 180, 0))), sc: [1, 1, len(thigh)] };
  });
}
const kids = (rig: RigPainter, c: number) => rig.rig.nodes.flatMap((n, i) => (n.up === c ? [i] : []));


const LINES = ["So the herald falls, whom they made out of belief and dread. Its holy shell is empty.", "The Mouth at the End is waiting... and now it knows your face."]; // (ours, after the game's)
type Leg = { x: number; y: number; h: number; hp: number; max: number; off: number; to: { x: number; y: number } | null; t: number; was: number; hurt: number; wet?: boolean }; // (wet: it stands in water or lava)
type Shot = { x: number; y: number; dx: number; dy: number; t: number; big: boolean; dark: boolean; spr: Sprite };
type Rocket = { x0: number; y0: number; x: number; y: number; t: number; air: number; dark: boolean; spr: Sprite };
type Chaser = { x: number; y: number; vx: number; vy: number; t: number; hp: number; hurt: number; spr: Sprite };
type State = "none" | "sit" | "wake" | "walk" | "down" | "rise";

export class Sahabar implements Boss {
  id = "sahabar"; name = "S.A.H.A.B.A.R.";
  hp: number; max: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead = false;
  sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  state: State; t = 0; legs: Leg[] = []; angry = false; index = 0; chain = 0; drops = 2;
  shots: Shot[] = []; rockets: Rocket[] = []; chasers: Chaser[] = []; console: { x: number; y: number; t: number } | null = null;
  // the burst or the big shots it is busy with
  gun: { s: "wait" | "antic" | "fire" | "end"; t: number; big: boolean; n: number; dir: number } = { s: "wait", t: 15, big: false, n: 0, dir: 0 };
  tubes: { s: "wait" | "antic" | "fire"; t: number; left: number; n: number } = { s: "wait", t: 14, left: 0, n: 0 };
  private host: BossHost; private scale: { hp: number; damage: number }; private home: { x: number; y: number };
  private path: { x: number; y: number }[] = []; private step = 0; private pair = 0; private stepCd = 0; private stop = 0; private vx = 1; private vy = 0; private moving = false; private last = "";
  private rest = new Rest(SAHABAR.regenAfter); private hurtT = 0; private fellAt = 0; private opened = false; private lava = -1; private clock = 0; private looted = false; private solid = false;
  private rig: RigPainter | null = null; private cells = new Map<string, Texture>(); private drawT = 0; private face: { f: string; t: number; fps: number; dur: number } | null = null; private faceT = 0; private skim = 3;
  private g: Graphics | null = null; private ground: Graphics | null = null; private screen: Sprite | null = null; private props: Sprite[] = []; private sway = 0; private roll = 0; private wave = -1; private beams: { t: number; dirs: number[]; swirl: boolean } | null = null; private volley = 0;
  // home: where it sits at first; saved: undefined for a robot nobody has woken yet
  constructor(host: BossHost, home: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.scale = scale; this.home = home; this.x = home.x; this.y = home.y;
    this.max = Math.round(SAHABAR.hp * scale.hp); this.hp = this.max;
    this.state = "sit";
    if (saved?.dead) { this.dead = true; this.state = "none"; }
    else if (saved && saved.i !== 9) { this.hp = saved.hp ?? this.max; this.x = saved.x ?? home.x; this.y = saved.y ?? home.y; this.drops = saved.i ?? 2; this.angry = this.hp < this.max * SAHABAR.enrage; this.stand(false); this.walk(); }
  }
  private set(s: State) { this.state = s; this.t = 0; }
  private stand(below: boolean) { // [decompiled: CalculateLegPosition]
    const hp = Math.round(SAHABAR.leg.hp * this.scale.hp);
    this.legs = [[-2, 0], [2, 0], [2, 2], [-2, 2]].map(([x, y]) => ({ x: this.x + x, y: this.y + y, h: below ? -15 : 0, hp, max: hp, off: -1, to: null, t: 0, was: 1e9, hurt: 0 }));
  }
  private walk() { this.set("walk"); this.gun = { s: "wait", t: rnd(13, 17), big: false, n: 0, dir: 0 }; this.tubes = { s: "wait", t: rnd(...(SAHABAR.mortar.cd as [number, number])), left: 0, n: 0 }; }
  // the console at a spot has been given its override
  wake(at: { x: number; y: number }) {
    if (this.state !== "sit") return false;
    this.console = { ...at, t: 0 }; this.drops = 4; this.stand(true); this.set("wake");
    this.host.sfx("robotBossPcExplodeSfx", at.x, at.y); this.show("wakeUp", 7, 30);
    return true;
  }
  // called back to its place by another override
  call(at: { x: number; y: number }) {
    if (!this.dead || this.dying >= 0) return;
    this.dead = false; this.looted = false; this.hp = this.max; this.angry = false; this.x = at.x; this.y = at.y; this.drops = 2; this.index = this.chain = 0; this.path = []; this.lava = -1; this.opened = false;
    this.host.crush(at.x, at.y, 6); this.stand(false); this.walk(); this.host.sfx("robotBossAngrySfx", this.x, this.y);
  }
  get sitting() { return this.state === "sit" && !this.dead; }
  get legsOpen() { return this.state === "walk"; }
  get open() { return this.state === "down" && this.opened; }
  parts() {
    if (this.dead || this.dying >= 0 || !this.near) return [];
    const out = this.chasers.map((c) => ({ x: c.x, y: c.y - 0.5, r: 0.6 }));
    if (this.legsOpen) for (const l of this.legs) if (l.hp > 0) out.push({ x: l.x, y: l.y - l.h - 0.6, r: SAHABAR.leg.r });
    if (this.open) out.push({ x: this.x, y: this.y - 0.8, r: 2.4 });
    return out;
  }
  hit(dmg: number, x: number, y: number) {
    if (this.dead || this.dying >= 0) return false;
    this.rest.busy();
    const c = this.chasers.find((q) => Math.hypot(q.x - x, q.y - 0.5 - y) < 0.05);
    if (c) { c.hp--; c.hurt = 0.12; if (c.hp <= 0) { this.host.puff("VoidMortarExplosion", c.x, c.y, 1); this.drop(this.chasers, c); } return true; }
    const l = this.legsOpen ? this.legs.find((q) => q.hp > 0 && Math.hypot(q.x - x, q.y - q.h - 0.6 - y) < 0.05) : undefined;
    if (l) {
      l.hp = Math.max(0, l.hp - dmg); l.hurt = 0.12;
      if (l.hp <= 0) { l.off = 0; this.host.sfx("robotBossDamagedLegSfx", l.x, l.y); this.host.puff("Explosion_FieryLarge", l.x, l.y - 1, 1); this.host.shake(0.3, 2); if (this.legs.every((q) => q.hp <= 0)) this.fall(); }
      return true;
    }
    if (!this.open) return false;
    this.hp = Math.max(0, this.hp - dmg); this.hurtT = 0.12;
    this.rage(); if (this.hp <= 0) this.die0();
    return true;
  }
  private rage() {
    if (!this.angry && this.hp < this.max * SAHABAR.enrage) { this.angry = true; this.pushback(); this.show("enrage", 8, 1000); this.host.sfx("robotEnrage", this.x, this.y); }
    else if (this.angry && this.hp > this.max * SAHABAR.calm) this.angry = false;
  }
  private die0() {
    this.dying = 0; this.fighting = false; this.quietAll(); this.beams = null; this.host.sfx("robotDeathBuild", this.x, this.y); this.host.shake(1, 2); this.show("death", 6, 1000);
  }
  private fall() {
    this.set("down"); this.fellAt = this.hp; this.opened = false; this.lava = -1; this.gun.s = "wait"; this.tubes.s = "wait"; this.beams = null; this.moving = false;
    this.show("fall", 10, 1000); this.host.sfx("robotFall", this.x, this.y);
  }
  private getUp() {
    this.set("rise"); this.opened = false; this.lava = -1; this.show("wakeUp", 7, 1000); this.host.sfx("robotStandUp", this.x, this.y);
    for (const l of this.legs) { l.hp = l.max; l.off = -1; }
  }
  private pushback() {
    const P = this.host.player(), d = Math.hypot(P.x - this.x, P.y - this.y);
    this.wave = 0; this.host.puff(this.angry ? "VoidEnragedPushback" : "Explosion_Stun", this.x, this.y, 1); this.host.shake(0.35, 2.5);
    if (P.alive && d <= SAHABAR.push.r) this.host.shove(this.x, this.y);
  }
  update(dt: number) {
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y), S = SAHABAR;
    this.near = dist < S.near && !this.dead;
    if (!this.near) {
      this.fighting = false;
      if (this.sprites.length || this.props.length || this.shots.length) this.clear();
      if (this.dying >= 0) { if (!this.looted) this.host.died(this); this.dead = true; this.dying = -1; this.state = "none"; return; }
      if (!this.dead) { this.heal(dt); if (this.state === "walk") this.mend(dt); if (this.state === "wake" || this.state === "down" || this.state === "rise") { this.console = null; this.stand(false); this.walk(); } }
      return;
    }
    this.clock += dt; this.t += dt; this.drawT += dt; this.hurtT -= dt; if (this.wave >= 0 && (this.wave += dt * 3) > 1) this.wave = -1;
    for (const l of this.legs) l.hurt -= dt;
    if (this.beams) this.beams.t += dt;
    if (this.dying >= 0) { this.die(dt); this.draw(P); return; }
    this.fighting = P.alive && dist < S.fight && this.state !== "sit" && this.state !== "wake";
    if (this.fighting) this.rest.busy(); else this.heal(dt);
    if (this.console) this.sparks(dt);
    this.block(this.state === "sit" || (this.state === "wake" && this.t < S.wake.hide));
    this.moveShots(dt, P); this.moveChasers(dt, P);
    switch (this.state) {
      case "wake":
        if (this.t - dt < 13 && this.t >= 13) { this.host.sfx("robotBossAngrySfx", this.x, this.y); this.host.shake(2, 2); }
        if (this.t - dt < 10 && this.t >= 10) this.host.sfx("robotStandUp", this.x, this.y);
        if (this.t >= S.wake.legs) this.step1(dt);
        if (this.t >= S.wake.all) this.walk();
        break;
      case "walk": this.mend(dt); this.go(dt); this.step1(dt); if (this.fighting) { this.fire(dt, P, dist); this.launch(dt, P, dist); } break;
      case "down": this.lie(dt); break;
      case "rise": if (this.t >= S.down.up) { this.set("walk"); this.gun.t = 1; this.tubes.t = rnd(2, 5); } // [guess: their waits go on where they were]
    }
    if (this.dying < 0) this.rage();
    this.draw(P);
  }
  private heal(dt: number) { if (this.state !== "sit" && this.state !== "none" && this.rest.due(dt)) this.hp = Math.min(this.max, this.hp + this.max * SAHABAR.regen); }
  private block(on: boolean) { if (on !== this.solid) { this.solid = on; this.host.block(on ? [[this.home.x - 2, this.home.y - 1.4, this.home.x + 2, this.home.y + 0.4]] : []); } }
  private mend(dt: number) { for (const l of this.legs) if (l.off >= 0 && (l.off += dt) >= SAHABAR.leg.broken) { l.off = -1; l.hp = l.max; } }
  // on its back: from 1.8 s it can be hurt, and lava eats at it
  private lie(dt: number) {
    const S = SAHABAR.down, tx = Math.floor(this.x), ty = Math.floor(this.y);
    if (this.t - dt < 0.583 && this.t >= 0.583) { this.host.shake(0.5, 3.5); this.host.puff("DirtImpact", this.x, this.y, 1); }
    if (!this.opened && this.t >= S.open) {
      this.opened = true; this.pushback();
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && this.host.lava?.(tx + i, ty + j)) this.lava = 0;
      if (this.lava === 0) { this.host.puff("SmallLavaSplash", this.x, this.y, 30); this.host.puff("Explosion_FieryLarge", this.x, this.y + 2, 3); this.host.puff("LavaMortarImpact", this.x, this.y, 1); } // once [decompiled: RobotBoss.ManagedLateUpdate]
      if (this.drops > 0 && this.hp < this.max * S.parts) { this.drops--; for (let n = Math.random() < 0.5 ? 2 : 3; n > 0; n--) this.host.item?.(Math.random() < 0.7 ? "MechanicalPart" : "ScrapPart", Math.random() < 0.5 ? 1 : 2, this.x + rnd(-4, 4), this.y + rnd(-4, 4)); }
    }
    if (this.lava >= 0 && (this.lava -= dt) <= 0) { this.lava = 1; this.hp = Math.max(0, this.hp - S.lava); if (this.hp <= 0) return this.die0(); }
    if (this.opened && (this.t >= S.all || (this.hp > this.max * S.least && this.fellAt - this.hp >= this.max * S.lost))) this.getUp();
  }
  // its way round, breaking whatever is near; it stands still while it fires
  private go(dt: number) {
    const S = SAHABAR; this.moving = false;
    if ((this.stop -= dt) > 0) return;
    if (!this.path.length) { this.path = round(this.home, Math.random); this.step = this.path.reduce((b, p, i) => (Math.hypot(p.x - this.x, p.y - this.y) < Math.hypot(this.path[b].x - this.x, this.path[b].y - this.y) ? i : b), 0); }
    const p = this.path[this.step % this.path.length], dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy);
    if (d < 1) { this.step++; return; }
    const k = Math.min(1, dt * 3), vx = this.vx + (dx / d - this.vx) * k, vy = this.vy + (dy / d - this.vy) * k, l = Math.hypot(vx, vy) || 1; // [approximation: its path is a smooth line in the game]
    this.vx = vx / l; this.vy = vy / l; this.x += this.vx * S.speed * dt; this.y += this.vy * S.speed * dt; this.moving = true;
    const at = `${Math.floor(this.x)},${Math.floor(this.y)}`;
    if (at !== this.last) { this.last = at; this.breakAll(this.x, this.y, S.crush); }
  }
  private breakAll(x: number, y: number, r: number) {
    const n = Math.ceil(r); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = Math.floor(x) + i, b = Math.floor(y) + j; if ((a + 0.5 - x) ** 2 + (b + 0.5 - y) ** 2 <= r * r) this.host.smash(a, b); }
  }
  // two legs at a time, across from each other [decompiled: MoveLegsJob]
  private step1(dt: number) {
    const L = SAHABAR.leg, far = L.far * (this.angry ? 0.9 : 1), near = L.land * (this.angry ? 0.9 : 1);
    this.stepCd -= dt;
    if (!this.legs.some((l) => l.to)) this.stepCd = 0;
    if (!this.legs[this.pair].to && !this.legs[this.pair + 2].to && this.stepCd <= 0) {
      this.stepCd = L.cd; this.pair = 1 - this.pair;
      const mx = this.moving ? this.vx : 1, my = this.moving ? this.vy : 0;
      for (const i of [this.pair, this.pair + 2]) {
        const l = this.legs[i], s = legSpot(i, this.angry, l.off >= 0), w = Math.sin(this.clock * 6 + i * 1.37) * 0.08 * (l.off >= 0 ? 1.4 : 1) + L.ahead, to = { x: this.x + s.x + mx * w, y: this.y + s.y + my * w }, d = Math.hypot(to.x - l.x, to.y - l.y);
        if (!l.to && (d >= far || l.h < 0)) { l.to = to; l.was = 1e9; l.t = 0; l.h = Math.max(0, l.h); }
      }
    }
    for (const l of this.legs) {
      if (!l.to) continue;
      const dx = l.to.x - l.x, dy = l.to.y - l.y, d = Math.hypot(dx, dy); l.t += dt;
      if (d <= near || l.t > L.late || (d < L.ahead && d > l.was * 1.025)) { l.x = l.to.x; l.y = l.to.y; l.h = 0; l.to = null; this.land(l); continue; }
      const v = Math.min(d, L.speed * (0.15 + 0.85 * clamp(d / L.ahead)) * (l.off >= 0 ? 1.5 : 1) * dt);
      l.was = d; l.x += (dx / d) * v; l.y += (dy / d) * v; l.h = Math.sin((1 - clamp(d / 20)) * Math.PI) * L.lift;
    }
  }
  private land(l: Leg) {
    const P = this.host.player(), d = Math.hypot(P.x - l.x, P.y - l.y);
    this.breakAll(l.x, l.y, SAHABAR.leg.crush); this.host.sfx("robotBossFootstepLayer1Sfx", l.x, l.y); this.host.puff("DirtImpact", l.x, l.y, 1);
    // into water or lava it splashes and stands 0.6 deeper [decompiled: RobotBossLeg; approximation: the tile under the foot, the game looks a little ahead of it]
    const tx = Math.floor(l.x), ty = Math.floor(l.y), hot = !!this.host.lava?.(tx, ty);
    l.wet = hot || this.host.water(tx, ty);
    if (l.wet) {
      this.host.ripple(l.x, l.y); this.host.sfx("hydraBossLavaShotImpact", l.x, l.y);
      if (hot) { this.host.puff("SmallLavaSplash", l.x, l.y, 30); this.host.puff("LavaDrip", l.x, l.y, 20); this.host.puff("LavaMortarImpact", l.x, l.y, 1); this.host.sfx("robotLavaStep", l.x, l.y); }
      else { this.host.puff("WaterSplash", l.x, l.y, 20); this.host.puff("WaterSplashMist", l.x, l.y, 20); this.host.sfx("omorothArm", l.x, l.y); }
    }
    if (d < 7) this.host.shake(0.15, 2.2 * (1 - d / 7) + 0.4);
  }
  // seven bursts one after another (fourteen when angry), then big shots at you
  private fire(dt: number, P: { x: number; y: number; alive: boolean }, dist: number) {
    const g = this.gun, S = SAHABAR, low = this.hp < this.max * 0.2;
    g.t -= dt;
    if (g.big && g.s !== "wait") { const want = Math.atan2(P.y - this.y, P.x - this.x); g.dir = want; }
    if (g.s === "fire" && g.big && (this.volley -= dt) <= 0) {
      this.volley += S.large.every; this.shoot(g.dir, true); this.host.sfx(this.angry ? "robotBossEnragedBigProjectileAttackSfx" : "robotBossBigProjectileAttackSfx", this.x, this.y);
    }
    if (g.t > 0) return;
    if (g.s === "wait") {
      if (!P.alive || dist > S.fight) { g.t = 0.5; return; }
      g.s = "antic";
      if (g.big) { g.t = bigTimes(this.angry, low).antic; this.beams = { t: 0, dirs: [0, 45, 90, 135, 180, 225, 270, 315], swirl: true }; this.host.sfx("robotBossBigChargeAttackSfx", this.x, this.y); this.show(this.angry ? "attackEnrage" : "attack", 6, 11); }
      else {
        this.chain++; g.n = this.chain; const T = burstTimes(g.n, this.angry); g.t = T.antic; this.tubes.n = this.index;
        this.beams = { t: 0, dirs: burst(this.index), swirl: false };
        if (g.n === 1) { this.host.sfx("robotBossAnticipationLongSfx", this.x, this.y); this.host.sfx("robotBossChargeRangeAttackSfx", this.x, this.y); }
        this.show(this.angry ? "rangedAttackEnrage" : "rangedAttack", 4, 4);
      }
    } else if (g.s === "antic") {
      g.s = "fire"; this.stop = 1;
      if (g.big) { g.t = bigTimes(this.angry, low).fire; this.volley = 0; }
      else {
        const T = burstTimes(g.n, this.angry); g.t = T.fire;
        for (const a of burst(this.index)) this.shoot((a / D) - Math.PI / 2, false);
        this.host.sfx(this.angry ? "robotBossEnragedSmallProjectileAttackSfx" : "robotBossSmallProjectileAttackSfx", this.x, this.y);
        if (T.last) this.pushback();
      }
    } else if (g.s === "fire") { g.s = "end"; g.t = g.big ? bigTimes(this.angry, low).end : burstTimes(g.n, this.angry).end; }
    else {
      this.index++; g.s = "wait"; this.beams = null;
      if (g.big) { g.big = false; g.t = 6; }
      else { const T = burstTimes(g.n, this.angry); g.t = T.cd; if (T.last) { this.chain = 0; g.big = true; } }
    }
  }
  private shoot(a: number, big: boolean) {
    const spr = new Sprite(); this.host.glow.addChild(spr);
    this.shots.push({ x: this.x + Math.cos(a) * 1.2, y: this.y + Math.sin(a) * 1.2, dx: Math.cos(a), dy: Math.sin(a), t: 0, big, dark: this.angry, spr });
  }
  // rockets up out of its shoulders, coming down along the line to you
  private launch(dt: number, P: { x: number; y: number; alive: boolean }, dist: number) {
    const M = SAHABAR.mortar, m = this.tubes, dark = voidRockets(m.n, this.angry);
    m.t -= dt;
    if (m.t > 0) return;
    if (m.s === "wait") { if (!P.alive || dist < M.near || dist > M.far) return; m.s = "antic"; m.t = M.antic; this.host.sfx("robotBossAnticipationSfx", this.x, this.y); this.show(this.angry ? "attackEnrage" : "attack", 8, 5); return; }
    if (m.s === "antic") { m.s = "fire"; m.left = dark ? Math.floor(rnd(4, 7)) : Math.floor(rnd(6, 11)); m.n = this.index; this.volleyN = 0; }
    if (m.left > 0) {
      const i = this.volleyN++, sx = rnd(-1, 1), sy = rnd(-1, 1), l = Math.hypot(sx, sy) || 1, k = rnd(0, M.spread[1] - M.spread[0]), spr = new Sprite();
      this.host.glow.addChild(spr);
      this.rockets.push({ x0: this.x + (i % 2 ? 1.4 : -1.4), y0: this.y - 3.5, x: this.x + ((P.x - this.x) / (dist || 1)) * i + sx * k + (sx / l) * M.spread[0], y: this.y + ((P.y - this.y) / (dist || 1)) * i + sy * k + (sy / l) * M.spread[0], t: 0, air: M.air + (dark ? 0 : i * M.more), dark, spr });
      if (i % 3 === 0) this.host.sfx(dark ? "robotBossMortarAttackLaunchSfx" : "robotBossMortarFireAttackLaunchSfx", this.x, this.y);
      m.left--; m.t = M.every; return;
    }
    m.s = "wait"; m.t = rnd(M.cd[0], M.cd[1]) * (this.angry ? 0.5 : 1);
  }
  private volleyN = 0;
  private drop<T extends { spr: Sprite }>(list: T[], o: T) { o.spr.destroy(); list.splice(list.indexOf(o), 1); }
  private moveShots(dt: number, P: { x: number; y: number; alive: boolean }) {
    const S = SAHABAR, k = this.scale.damage;
    for (const s of [...this.shots]) {
      const K = s.big ? S.large : S.small;
      s.t += dt; s.x += s.dx * K.speed * dt; s.y += s.dy * K.speed * dt;
      const hit = P.alive && Math.hypot(P.x - s.x, P.y - s.y) <= K.r + 0.3, tx = Math.floor(s.x), ty = Math.floor(s.y), wall = this.host.wall(tx, ty);
      if (hit) this.host.hurt(K.damage * k, s.x, s.y, 2);
      if (wall) { if (s.big) this.breakAll(s.x, s.y, K.tile); else this.host.smash(tx, ty); }
      if (hit || wall || s.t >= K.life) { this.host.puff(s.big ? "Explosion_Stun" : "BulletHellProjectileSpawn", s.x, s.y, 1); this.drop(this.shots, s); }
    }
    for (const r of [...this.rockets]) {
      if ((r.t += dt) < r.air + S.mortar.fall) continue;
      const R = r.dark ? S.mortar.voidR : S.mortar.fireR;
      if (P.alive && Math.hypot(P.x - r.x, P.y - r.y) <= R + 0.3) this.host.hurt(S.mortar.damage * k, r.x, r.y, r.dark ? 4 : 1);
      this.host.sfx("EchoExplosion", r.x, r.y); this.host.shake(0.12, 1);
      if (r.dark) { this.host.puff("VoidMortarExplosion", r.x, r.y, 1); if (!this.host.wall(Math.floor(r.x), Math.floor(r.y))) { const spr = new Sprite(); this.host.layer.addChild(spr); this.chasers.push({ x: r.x, y: r.y, vx: 0, vy: 0, t: 0, hp: S.chaser.hp, hurt: 0, spr }); } }
      else { this.host.puff("Explosion_FieryLarge", r.x, r.y, 1); this.host.burn?.(r.x, r.y); }
      this.drop(this.rockets, r);
    }
  }
  private moveChasers(dt: number, P: { x: number; y: number; alive: boolean }) {
    const C = SAHABAR.chaser;
    for (const c of [...this.chasers]) {
      const dx = P.x - c.x, dy = P.y - c.y, d = Math.hypot(dx, dy) || 1, on = P.alive && d < C.sees, k = Math.min(1, dt * 10);
      c.t += dt; c.hurt -= dt; c.vx += ((on ? (dx / d) * C.speed : 0) - c.vx) * k; c.vy += ((on ? (dy / d) * C.speed : 0) - c.vy) * k;
      if (!this.host.wall(Math.floor(c.x + c.vx * dt), Math.floor(c.y))) c.x += c.vx * dt;
      if (!this.host.wall(Math.floor(c.x), Math.floor(c.y + c.vy * dt))) c.y += c.vy * dt;
      if (on && d <= C.touch) { this.host.puff("VoidMortarExplosion", c.x, c.y, 1); this.host.sfx("EchoExplosion", c.x, c.y); this.host.hurt(C.damage * this.scale.damage, c.x, c.y, 2); this.drop(this.chasers, c); }
      else if (c.t >= C.life) this.drop(this.chasers, c);
    }
  }
  private quietAll() { for (const l of [this.shots, this.rockets, this.chasers] as { spr: Sprite }[][]) { for (const o of l) o.spr.destroy(); l.length = 0; } }
  // the cables pop off one by one, smoke hides the shell that sat there, and the console blows up at the end
  private sparks(dt: number) {
    const c = this.console!, was = c.t; c.t += dt;
    const at = (t: number, f: () => void) => { if (was < t && c.t >= t) f(); };
    [0.5, 0.9, 1.2, 1.55, 1.8].forEach((t, i) => at(t, () => { const x = c.x + [-2.5, 2.5, -2, 2, -0.125][i], y = c.y - 1.9; this.host.puff("ElectricSpark", x, y, 6); this.host.puff("SmallWhitePuff", x, y, 6); this.host.sfx("robotBossDamagedLegSfx", x, y); }));
    if (c.t > 3.5 && c.t < SAHABAR.wake.hide + 0.6 && Math.random() < dt * 30) this.host.puff("SmallWhitePuff", this.x + rnd(-2.5, 2.5), this.y - rnd(0, 4), 5, 1);
    at(SAHABAR.wake.console, () => { this.host.puff("Explosion_FieryLarge", c.x, c.y, 1); this.host.sfx("robotBossPcExplodeSfx", c.x, c.y); this.console = null; });
  }
  private die(dt: number) {
    const S = SAHABAR.die, was = this.dying; this.dying += dt;
    const at = (t: number, f: () => void) => { if (was < t && this.dying >= t) f(); };
    if (this.dying < S.clip && Math.random() < dt * 3) { this.host.puff("Explosion_FieryLarge", this.x + rnd(-1.6, 1.6), this.y - rnd(0, 2.4), 1); this.host.sfx("robotBossDamagedLegSfx", this.x, this.y); }
    const l1 = S.clip + 1, l2 = l1 + LINES[0].length * 0.1 + 2.2, end = l2 + LINES[1].length * 0.1 + 2.2;
    at(l1, () => this.host.say(LINES[0], this.x, this.y - 3.5, l2 - l1)); at(l2, () => this.host.say(LINES[1], this.x, this.y - 3.5, end - l2));
    at(end + 0.2, () => this.host.sfx("robotFlare", this.x, this.y));
    this.gone = Math.min(end + 3.2, S.loot - 1);
    at(this.gone, () => { for (const [x, y] of [[0, -1], [-1.4, 0], [1.4, 0], [0, 0.6]]) this.host.puff("Explosion_FieryLarge", this.x + x, this.y + y, 1); this.host.sfx("robotDeathBang", this.x, this.y); this.host.shake(1.2, 4); });
    at(S.loot, () => { this.looted = true; this.host.died(this); });
    if (this.dying >= S.gone) { this.dead = true; this.dying = -1; this.state = "none"; this.legs = []; this.clear(); }
  }
  private gone = 99;
  // ----- drawing -----
  private show(f: string, fps: number, prio: number) { if (this.face && this.face.dur > prio) return; this.face = { f, t: 0, fps, dur: prio }; }
  private cell(f: string, w: number, h: number, i: number) {
    const k = f + i, was = this.cells.get(k), t = this.host.tex(f); if (was || !t) return was ?? Texture.EMPTY;
    const c = new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, h) }); this.cells.set(k, c); return c;
  }
  private pose(): [string, number] {
    if (this.dying >= 0) return ["Death", this.dying];
    if (this.state === "sit") return ["Inactive", 0];
    if (this.state === "wake") return ["GetUp", this.t];
    if (this.state === "down") return ["Fall", this.t];
    if (this.state === "rise" && this.t < 4) return ["BackUp", this.t];
    return this.tubes.s !== "wait" ? ["Rockets", this.tubes.s === "antic" ? this.t % 1.2 : 1.2 + (this.volleyN * 0.075)] : ["Stand", 0];
  }
  private draw(P: { x: number; y: number }) {
    const T = this.host.T, dt = this.drawT, d = this.dying;
    this.rig ??= new RigPainter(build(), 512, 448, 256, 288);
    if (!this.rig.load((f) => this.host.file(f), (f) => this.host.tex(f))) return;
    if (!this.sprites.length) {
      this.ground = new Graphics(); this.ground.zIndex = -1e6; this.g = new Graphics();
      const body = new Sprite(this.rig.tex!), glow = new Sprite(this.rig.glow!); this.screen = new Sprite(); this.screen.anchor.set(0.5);
      this.host.layer.addChild(this.ground, body); this.host.glow.addChild(glow, this.screen, this.g); this.sprites = [body, glow]; this.drawT = 1;
    }
    const [body, glow] = this.sprites, px = Math.round(this.x * T), py = Math.round(this.y * T);
    for (const s of this.sprites) s.position.set(px - this.rig.ox, py - this.rig.oy);
    // the shell in front of the console stands for it until the smoke hides it
    const shell = this.state === "sit" || (this.state === "wake" && this.t < SAHABAR.wake.hide);
    body.visible = glow.visible = !shell && !(d >= 0 && d > this.gone); this.screen!.visible = body.visible;
    body.zIndex = (this.y + 0.5) * T;
    if (body.visible && this.drawT >= 1 / 31) {
      this.drawT = 0;
      const [clip, t] = this.pose(), rig = this.rig, p = rig.poseOf(clip, t, Math.min(dt, 0.1));
      // it sways as it stands and rolls as it walks, and leans to where its legs are broken; five degrees at a time [decompiled: LeanBody]
      const up = this.state === "walk", lost = this.legs.map((l) => +(l.off >= 0)), q = (v: number) => Math.round(v / 5) * 5;
      this.sway = up && !this.moving ? Math.sin(this.clock * 2) * (this.angry ? 12 : 8) : 0;
      this.roll = up ? (this.moving ? Math.sin(this.clock * (this.angry ? 6 : 3)) * (this.angry ? 12 : 14) * 0.5 : 0) + 14 * clamp((lost[0] + lost[3] - lost[1] - lost[2]) / 2, -1, 1) : 0;
      const tilt = up ? 14 * clamp((lost[2] + lost[3] - lost[0] - lost[1]) / 2, -1, 1) : 0;
      p[1] = { ...p[1], rot: euler(-q(tilt), q(this.sway), q(this.roll)) };
      const feet = this.legs.length ? this.legs.map((l) => [l.x - this.x, l.h - (l.wet && !l.to ? 0.6 : 0), -(l.y - this.y)] as V3) : ([[-2, -15, 0], [2, -15, 0], [2, -15, -2], [-2, -15, -2]] as V3[]);
      joinLegs(rig, p, feet);
      const calm: V3 = [0, 1, 1], mad: V3 = [0.62, 0.15, 1], blink = Math.floor(this.clock * 2) % 2 === 0, dim = d >= 0 && d > SAHABAR.die.clip ? 0 : 1, legOf = (i: number) => (i >= BODY ? this.legs[Math.floor((i - BODY) / SKIP)] : null);
      rig.paint(p, {
        shine: (i) => { const l = legOf(i); if (l && l.off >= 0) return blink ? [1, 0.23, 0.29] : [0.12, 0.03, 0.04]; if (this.state === "down" && !l) return [0.25, 0.25, 0.3]; return (this.angry ? mad : calm).map((v) => v * dim) as V3; },
        tone: (i) => { const l = legOf(i), hurt = l ? l.hurt > 0 : this.hurtT > 0; return hurt ? [1, 0.5, 0.5] : l && l.off >= 0 ? [0.62, 0.6, 0.62] : [1, 1, 1]; },
      });
      const m = rig.place(p, rig.rig.nodes.findIndex((n) => n.n === "MonitorSO")), s = this.screen!;
      s.position.set(px + Math.round(m[0] * 16), py - Math.round((m[1] + m[2]) * 16)); s.scale.set(0.78, 0.8); s.visible = m[1] > 0.2; /* (not while it is still under the floor) */
      this.drawFace(Math.min(dt, 0.1), P);
    }
    this.drawConsole(shell); this.drawShots(T, P);
  }
  private drawFace(dt: number, P: { x: number; y: number }) {
    const s = this.screen!, e = this.angry ? "Enrage" : ""; let f = this.face;
    if (f && (f.t += dt) * f.fps >= FACES[f.f] && this.state !== "down" && this.dying < 0) f = this.face = null;
    if (!f) {
      // it glances to your side when you're 3 tiles off to it, else blinks
      if ((this.skim -= dt) <= 0) { this.skim = rnd(2, 5); const dx = P.x - this.x; this.faceT = 0; this.idle = Math.abs(dx) > 3 && Math.abs(dx) < 20 ? (dx < 0 ? "skimLeft" : "skimRight") + e : "blink" + e; }
      this.faceT += dt; const n = FACES[this.idle] ?? 1, i = Math.floor(this.faceT * 8); s.texture = this.cell(`robotBossMonitor_${i < n ? this.idle : "blink" + e}.png`, 32, 32, i < n ? i : 0); return;
    }
    s.texture = this.cell(`robotBossMonitor_${f.f}.png`, 32, 32, Math.min(FACES[f.f] - 1, Math.floor(f.t * f.fps)));
  }
  private idle = "blink";
  // while it wakes the console, its cables and the shell are drawn here, for the object itself is gone by then [data: RobotBossActivatorConsole.prefab]
  private drawConsole(shell: boolean) {
    const c = this.console, T = this.host.T;
    if (!c) { if (this.props.length) { for (const s of this.props) s.destroy(); this.props = []; } return; }
    const put: [string, number, number, number, number, number, number, number][] = [["sahabarStatic_floorCables_idle.png", 1, 0, 0, 2.225, 0.5, 0.5, -3], ["robotBossActivatorConsole_opening.png", 9, Math.min(8, Math.floor(c.t * 8)), 0, -0.375, 0.5, 1, 0], ["sahabarStatic_idle.png", 1, 0, 0, 3.355, 0.5, 1, -3.3], ["sahabarStatic_screen_opening.png", 7, Math.min(6, Math.floor(c.t * 8)), 0, 4.04, 0.5, 0.5, -3.29]];
    [[-0.125, 2.8], [-2.06, 3.17], [-2.56, 3.61], [2.06, 3.1], [2.56, 3.54]].forEach(([x, h], i) => put.push(["sahabarStatic_cableTip_opening.png", 7, clamp(Math.floor((c.t - [1.8, 1.2, 0.5, 1.55, 0.9][i]) * 10), 0, 6), x, h, 0.5, 0.8, -2.9]));
    while (this.props.length < put.length) this.props.push(this.host.layer.addChild(new Sprite()));
    put.forEach(([f, n, i, x, h, ax, ay, z], k) => {
      const s = this.props[k], t = this.host.tex(f); if (!t) return;
      s.texture = this.cell(f, Math.floor(t.width / n), t.height, i); s.anchor.set(ax, ay); s.scale.x = k > 6 ? -1 : 1; s.position.set(Math.round((c.x + x) * T), Math.round((c.y - h) * T)); s.zIndex = (c.y + z) * T; s.visible = !(k === 2 || k === 3) || shell;
    });
  }
  private drawShots(T: number, P: { x: number; y: number }) {
    const g = this.g!, f = this.ground!, S = SAHABAR; g.clear(); f.clear();
    for (const s of this.shots) {
      s.spr.position.set(Math.round(s.x * T), Math.round((s.y - 0.5) * T));
      if (s.big) { s.spr.texture = this.cell(s.dark ? "robotBossLargeProjectile_anim_void.png" : "robotBossLargeProjectile_anim.png", 32, 58, Math.floor(s.t * 12) % 2); s.spr.anchor.set(0.5, 0.62); s.spr.rotation = Math.atan2(s.dy, s.dx) - Math.PI / 2; }
      else { s.spr.texture = this.cell("electricProjectile_idle.png", 12, 11, Math.floor(s.t * 14) % 12); s.spr.anchor.set(0.5); s.spr.scale.set(1.3); s.spr.tint = s.dark ? 0xc070ff : 0x8cc8ff; } // [data: a blue glow, 1.04/2.57/5.11; approximation: as a tint]
    }
    for (const r of this.rockets) {
      const R = r.dark ? S.mortar.voidR : S.mortar.fireR, all = r.air + S.mortar.fall, k = clamp(r.t / all), up = r.t < all - S.mortar.fall, h = up ? (r.t / r.air) * 12 : ((all - r.t) / S.mortar.fall) * 12;
      f.circle(r.x * T, r.y * T, Math.max(0.6, R) * T).stroke({ width: 1, color: r.dark ? 0xb050ff : 0xff3a20, alpha: 0.9 }).circle(r.x * T, r.y * T, Math.max(0.6, R) * T * k).fill({ color: r.dark ? 0x7020c0 : 0xff3a20, alpha: 0.28 });
      r.spr.texture = this.host.tex(r.dark ? "robotBossMortar_state0.png" : "robotBossFireRocketMortarProjectile_state0.png") ?? Texture.EMPTY; r.spr.anchor.set(0.5); r.spr.scale.y = up ? 1 : -1;
      r.spr.position.set(Math.round((up ? r.x0 : r.x) * T), Math.round(((up ? r.y0 : r.y) - h) * T));
    }
    for (const c of this.chasers) { c.spr.texture = this.cell("robotBulletSpawner_idle.png", 23, 25, Math.floor(c.t * 12) % 12); c.spr.anchor.set(0.5, 0.8); c.spr.position.set(Math.round(c.x * T), Math.round(c.y * T)); c.spr.zIndex = c.y * T; c.spr.tint = c.hurt > 0 ? 0xff9090 : 0xffffff; }
    // the lines that show where a burst goes; before the big shots all eight turn to you
    const b = this.beams;
    if (b) {
      const grow = clamp((b.t - 0.1) / 0.3), stay = b.swirl ? 5 : 1, a = 1 - clamp((b.t - 0.4 - stay) / 0.2), to = Math.atan2(P.y - this.y, P.x - this.x) * D + 90;
      if (grow > 0 && a > 0) for (const deg of b.dirs) {
        let r = deg; if (b.swirl) { const away = ((to - deg + 540) % 360) - 180; r = deg + Math.sign(away) * Math.min(Math.abs(away), b.t * 175); }
        const w = r / D - Math.PI / 2, x = this.x + Math.cos(w) * 1.2, y = this.y + Math.sin(w) * 1.2, L = 15 * grow;
        for (const [wide, al] of [[5, 0.2], [1.5, 0.55]]) g.moveTo(x * T, y * T).lineTo((x + Math.cos(w) * L) * T, (y + Math.sin(w) * L) * T).stroke({ width: wide, color: this.angry ? 0xb040ff : 0xff2020, alpha: al * a });
      }
    }
    if (this.wave >= 0) g.circle(this.x * T, this.y * T, S.push.r * T * this.wave).stroke({ width: 3, color: this.angry ? 0xb060ff : 0x80f0ff, alpha: 1 - this.wave });
    // each leg has its own bar; a broken one's fills up as it mends [decompiled: RobotBossLeg health bar]
    if (this.state === "walk" && this.fighting) for (const l of this.legs) {
      const k = l.off >= 0 ? l.off / S.leg.broken : l.hp / l.max; if (k >= 1 && l.off < 0) continue;
      const x = Math.round(l.x * T) - 12, y = Math.round((l.y - l.h - 2.6) * T);
      g.rect(x, y, 24, 3).fill({ color: l.off >= 0 ? 0x4f4f4f : 0x1a1a1a, alpha: 0.8 }).rect(x, y, Math.round(24 * k), 3).fill({ color: l.off >= 0 ? 0x878787 : 0xff3d3d });
    }
  }
  lights() {
    if (!this.near || !this.sprites.length || this.state === "sit" || (this.dying >= 0 && this.dying > this.gone)) return [];
    const c: V3 = this.angry ? [190, 90, 255] : [110, 230, 255], up = this.state !== "wake" || this.t > SAHABAR.wake.legs, out = up ? [{ x: this.x, y: this.y + 1, h: 3, r: 8, s: 0.55, c: (this.angry ? [225, 190, 255] : [225, 245, 255]) as V3 }] : [];
    for (const s of this.shots) if (s.big) out.push({ x: s.x, y: s.y, h: 1, r: 4, s: 0.6, c });
    return out;
  }
  hum(add: (sound: string, x: number, y: number) => void) { if (this.near && this.dying < 0 && (this.state === "walk" || this.state === "rise")) add(this.moving ? "robotMoveLoop" : "robotIdleLoop", this.x, this.y); }
  private clear() {
    for (const s of [...this.sprites, ...this.props]) s.destroy();
    this.sprites = []; this.props = []; this.screen?.destroy(); this.g?.destroy(); this.ground?.destroy(); this.screen = this.g = this.ground = null; this.quietAll(); this.beams = null; this.block(false);
  }
  save(): BossSave {
    if (this.dead || this.dying >= 0) return { dead: true };
    return this.state === "sit" ? { hp: this.hp, i: 9 } : { hp: Math.round(this.hp), x: Math.round(this.x * 10) / 10, y: Math.round(this.y * 10) / 10, i: this.drops };
  }
}
