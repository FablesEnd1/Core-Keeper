// The powers of the void cavelings. Each one has one of three, picked at random when it is made: electric orbs, a turning magic
// beam or a fire bomb, which it calls up by itself between it and you for as long as it fights
// [decompiled: AffixSystem, ElectricOrbSystem, RayAttackStateSystem, AffixVisualUtilities; data: Affix*Entity, supported by
// VoidCavelingBrute / Miner / Shaman].
import { Graphics, Sprite, Texture, Rectangle } from "pixi.js";
import type { BossHost } from "./bosses";

export const AFFIX_KINDS = new Set(["VoidCavelingBrute", "VoidCavelingMiner", "VoidCavelingShaman"]);
export const AFFIX_FILES = ["electricProjectile_idle.png", "energyProjectile_idle.png"];
export const AFFIX = {
  see: 15, wait: [2, 4] as [number, number],
  // at: how far from it to you the thing comes, of the whole way. cool: added to the wait, half of how long the thing lasts
  orb: { n: 3, apart: 0.25, at: [0.5, 1] as [number, number], start: 3, loop: 10, end: 0.5, hurtAt: 2, cool: 6.75, damage: 288, r: 0.5, every: 0.7, speed: [1.5, 2] as [number, number], turn: Math.PI / 4, waves: 0.5 },
  beam: { at: [0.5, 1] as [number, number], start: 2, on: 21, life: 23.15, cool: 11.575, damage: 315, len: 6, from: 0.25, r: 0.2, grow: 1, every: 0.2, turn: Math.PI / 8 },
  bomb: { at: [0.7, 1] as [number, number], life: 8, start: 0.5, cool: 4, damage: 96, r: 0.75, every: 1.5, blast: 1269, blastR: 3, push: 2, burn: 56, pullR: 3.5, pull: 1.8 }, // [approximation: a force of -60 as 1.8 tiles a second, growing from a fifth]
};
const EFFECTS = ["AffixConditionEffectElectricOrb", "AffixConditionEffectArcaneBeam", "AffixConditionEffectFireBomb"];
const STARTS = ["AffixConditionActiveEffectElectricOrb", "AffixConditionActiveEffectArcaneBeam", "AffixConditionActiveEffectFireBomb"];
const ZAP = [0xffe070, 0xe04cff, 0xff8a30];

export type Bearer = { affix?: number; affixT?: number; affixN?: number; x: number; y: number }; // pixels
type Thing = { k: number; id: number; x: number; y: number; t: number; cd: number; dx: number; dy: number; v: number; sign: number; a: number; len: number; hit: boolean; owner: Bearer | null; spr?: Sprite; g?: Graphics };

const rnd = ([a, b]: [number, number], rand = Math.random) => a + rand() * (b - a);
// how far along the way to you it comes: most often near you
export const affixAt = (range: [number, number], rand = Math.random) => { const q = 1 - rnd(range, rand); return 1 - q * q; };
// how long the beam is, of its full length
export const beamPart = (t: number) => { const B = AFFIX.beam, s = t - B.start; return s <= 0 || s >= B.on ? 0 : Math.min(1, s / B.grow, (B.on - s) / B.grow); };

export class Affixes {
  private things: Thing[] = []; private next = 1; private clock = 0; private tex = new Map<string, Texture>();
  private zaps: { t: number; from: Bearer; to: Thing; g: Graphics }[] = [];
  private host: BossHost; private pull: (x: number, y: number, tiles: number) => void;
  constructor(host: BossHost, pull: (x: number, y: number, tiles: number) => void) { this.host = host; this.pull = pull; }

  get list(): readonly { k: number; x: number; y: number; t: number; a: number; len: number }[] { return this.things; }

  // whether nothing solid stands between
  private clear(ax: number, ay: number, bx: number, by: number) {
    const d = Math.hypot(bx - ax, by - ay);
    for (let s = 0.2; s < d; s += 0.2) if (this.host.wall(Math.floor(ax + ((bx - ax) * s) / d), Math.floor(ay + ((by - ay) * s) / d))) return false;
    return true;
  }
  // one that has a power, every frame
  bear(l: Bearer, fights: boolean, dt: number) {
    const T = this.host.T, P = this.host.player(), x = l.x / T, y = l.y / T, key = (l.affixN ??= this.next++);
    l.affix ??= Math.floor(Math.random() * 3);
    // its power circles it as a small light, twice in a second [data: affixRotatorSpeedAngle 180, 0.75 out, 0.7 up]
    const a = this.clock * Math.PI + key;
    this.host.loop(`affix${key}`, `${EFFECTS[l.affix]}/${EFFECTS[l.affix]}`, x + Math.cos(a) * 0.75, y + Math.sin(a) * 0.75 - 0.2);
    l.affixT = (l.affixT ?? rnd(AFFIX.wait)) - dt;
    if (l.affixT > 0 || !fights || !P.alive) return;
    const d = Math.hypot(P.x - x, P.y - y), A = [AFFIX.orb, AFFIX.beam, AFFIX.bomb][l.affix];
    l.affixT = rnd(AFFIX.wait);
    if (d > AFFIX.see || !this.clear(x, y, P.x, P.y)) return;
    l.affixT += A.cool;
    const q = affixAt(A.at), sx = x + (P.x - x) * q, sy = y + (P.y - y) * q;
    this.host.puff(`${STARTS[l.affix]}/${STARTS[l.affix]}`, x, y, 1, 0.7);
    const make = (m: Partial<Thing>) => { const t: Thing = { k: l.affix!, id: this.next++, x: sx, y: sy, t: 0, cd: 0, dx: 0, dy: 0, v: 0, sign: 1, a: 0, len: 0, hit: false, owner: l, ...m }; this.things.push(t); return t; };
    let first: Thing | null = null;
    if (l.affix === 0) {
      const O = AFFIX.orb, turn = Math.random() * Math.PI * 2;
      for (let i = 0; i < O.n; i++) {
        const b = turn + (i * Math.PI * 2) / O.n, dx = Math.cos(b), dy = Math.sin(b), ox = sx + dx * O.apart, oy = sy + dy * O.apart;
        if (this.host.wall(Math.floor(ox), Math.floor(oy))) continue;
        const t = make({ x: ox, y: oy, dx, dy, v: rnd(O.speed), sign: Math.random() < 0.5 ? -1 : 1 });
        this.host.puff("AffixAnticipationElectric", ox, oy, 1, 1);
        first ??= t;
      }
      if (first) this.host.sfx("electricProjectileSpawnSfx", sx, sy);
    } else if (l.affix === 1) {
      first = make({ a: Math.random() * Math.PI * 2 });
      this.host.puff("AffixAnticipationMagic", sx, sy, 1, 0.75);
      this.host.sfx("magicBeamStartSfx", sx, sy);
    } else { first = make({}); this.host.sfx("affixFireBombSfx", sx, sy); }
    // a bolt from it to what it called up
    if (first) this.zaps.push({ t: 0, from: l, to: first, g: this.host.glow.addChild(new Graphics()) });
  }

  private frame(file: string, i: number, w: number, h: number): Texture | undefined {
    const k = `${file}${i}`, had = this.tex.get(k);
    if (had) return had;
    const base = this.host.tex(file);
    if (!base) return undefined;
    const t = new Texture({ source: base.source, frame: new Rectangle(i * w, 0, w, h) });
    this.tex.set(k, t);
    return t;
  }
  private show(t: Thing, file: string, up: number) {
    const T = this.host.T, base = this.host.tex(file);
    if (!base) return;
    const w = Math.floor(base.width / 12);
    t.spr ??= this.host.glow.addChild(new Sprite());
    t.spr.texture = this.frame(file, Math.floor(t.t * 20) % 12, w, base.height) ?? Texture.EMPTY;
    t.spr.anchor.set(0.5, 1 - 0.545);
    t.spr.position.set(Math.round(t.x * T), Math.round((t.y - up) * T));
  }
  private drop(t: Thing) { t.spr?.destroy(); t.g?.destroy(); this.things.splice(this.things.indexOf(t), 1); }

  update(dt: number) {
    this.clock += dt;
    const P = this.host.player(), T = this.host.T;
    for (const z of [...this.zaps]) {
      z.t += dt;
      if (z.t > 0.5 || !this.things.includes(z.to)) { z.g.destroy(); this.zaps.splice(this.zaps.indexOf(z), 1); continue; }
      z.g.clear();
      const x0 = z.from.x, y0 = z.from.y - 0.7 * T, x1 = z.to.x * T, y1 = (z.to.y - 0.7) * T, d = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(2, Math.round(d / 7));
      for (const [w, a, c] of [[3, 0.35, ZAP[z.to.k]], [1, 1, 0xffffff]] as const) {
        z.g.moveTo(x0, y0);
        for (let i = 1; i <= n; i++) { const j = i < n ? (Math.sin(i * 12.9 + Math.floor(z.t * 20) * 7.7) * 3) : 0; z.g.lineTo(x0 + ((x1 - x0) * i) / n - ((y1 - y0) / d) * j, y0 + ((y1 - y0) * i) / n + ((x1 - x0) / d) * j); }
        z.g.stroke({ width: w, color: c, alpha: a * (1 - z.t / 0.5) });
      }
    }
    for (const t of [...this.things]) {
      t.t += dt; t.cd -= dt;
      const away = Math.hypot(P.x - t.x, P.y - t.y);
      if (t.k === 0) this.orb(t, dt, P, away); else if (t.k === 1) this.beam(t, P, T); else this.bomb(t, dt, P, away);
    }
  }
  private orb(t: Thing, dt: number, P: { x: number; y: number; alive: boolean }, away: number) {
    const O = AFFIX.orb;
    if (t.t >= O.start + O.loop + O.end) { this.host.puff("ImpactElectricProjectileYellow", t.x, t.y, 1, 1); this.drop(t); return; }
    if (t.t >= O.start && t.t < O.start + O.loop) {
      this.show(t, AFFIX_FILES[0], 1);
      this.host.loop(`affixorb${t.id}`, "AffixElectricOrbLoop/AffixElectricOrbLoop", t.x, t.y - 0.5);
      // it swings from side to side as it goes, and comes back off walls
      const a = t.sign * O.turn * Math.sin(O.waves * (t.t - O.start) * Math.PI * 2 + Math.PI / 2), c = Math.cos(a), s = Math.sin(a);
      const mx = t.dx * c - t.dy * s, my = t.dx * s + t.dy * c, nx = t.x + mx * t.v * dt, ny = t.y + my * t.v * dt;
      if (this.host.wall(Math.floor(nx), Math.floor(ny))) {
        const side = this.host.wall(Math.floor(nx), Math.floor(t.y)), flat = this.host.wall(Math.floor(t.x), Math.floor(ny));
        t.dx = side || !flat ? -mx : mx; t.dy = flat || !side ? -my : my;
      } else { t.x = nx; t.y = ny; }
    } else if (t.spr) t.spr.visible = false;
    if (t.t >= O.hurtAt && t.cd <= 0 && P.alive && away <= O.r + 0.3) { t.cd = O.every; this.host.hurt(O.damage, t.x, t.y, 0); this.host.puff("ElectricHit", P.x, P.y, 5); this.host.sfx("electricProjectileImpact", P.x, P.y); } // [data: AffixElectricOrbEntity damageEffectType 1; decompiled: PlayDamageEffectByType]
  }
  private beam(t: Thing, P: { x: number; y: number; alive: boolean }, T: number) {
    const B = AFFIX.beam;
    if (t.t >= B.life) { this.host.puff("ImpactArcaneMedium", t.x, t.y, 1, 0.75); this.host.sfx("magicBeamEndSfx", t.x, t.y); this.drop(t); return; }
    this.host.loop(`affixball${t.id}`, "AffixArcaneOrbLoop/AffixArcaneOrbLoop", t.x, t.y - 0.5);
    if (t.t < 1.5) return;
    this.show(t, AFFIX_FILES[1], 1);
    const part = beamPart(t.t), g = (t.g ??= this.host.glow.addChild(new Graphics()));
    g.clear();
    if (part <= 0) return;
    const a = t.a - (t.t - B.start) * B.turn, dx = Math.cos(a), dy = Math.sin(a), bx = t.x + dx * B.from, by = t.y + dy * B.from; // (against the clock)
    let len = part * B.len;
    t.hit = false;
    for (let s = 0; s < len; s += 0.1) if (this.host.wall(Math.floor(bx + dx * s), Math.floor(by + dy * s))) { len = s; t.hit = true; break; }
    t.len = len;
    const ex = bx + dx * len, ey = by + dy * len;
    if (t.hit) this.host.loop(`affixhit${t.id}`, "AffixArcaneBeam/HitParticleSystem", ex, ey);
    // purple, pink and white, running in waves [data: AffixMagicBeam.mat; approximation: drawn as three lines]
    for (const [w, c, al] of [[7, 0x9c00ff, 0.35], [4, 0xff00fb, 0.7], [1.5, 0xffffff, 1]] as const) {
      const n = Math.max(1, Math.round(len * 4));
      for (let i = 0; i <= n; i++) {
        const s = (len * i) / n, wave = (Math.sin(s * 9 - t.t * 30) * 0.7 + Math.sin(s * 4 - t.t * 25) * 0.5) * Math.min(1, s * 2, (len - s) * 2 + 0.2);
        const x = (bx + dx * s) * T - dy * wave, y = (by + dy * s - 0.5) * T + dx * wave;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke({ width: w, color: c, alpha: al, cap: "round", join: "round" });
    }
    if (t.cd > 0 || !P.alive) return;
    const along = Math.max(0, Math.min(len, (P.x - bx) * dx + (P.y - by) * dy));
    if (Math.hypot(P.x - bx - dx * along, P.y - by - dy * along) <= B.r + 0.3) { t.cd = B.every; this.host.hurt(B.damage, t.x, t.y, 0); }
  }
  private bomb(t: Thing, dt: number, P: { x: number; y: number; alive: boolean }, away: number) {
    const F = AFFIX.bomb;
    if (t.t >= F.life) {
      this.host.puff("Explosion_FieryLarge", t.x, t.y, 1);
      this.host.sfx("fireBombExplosionSfx", t.x, t.y);
      this.host.shake(0.3, 3);
      if (P.alive && away <= F.blastR + 0.3) this.host.hurt(F.blast, t.x, t.y, F.push, F.burn);
      this.drop(t);
      return;
    }
    this.host.loop(`affixbomb${t.id}`, "AffixFireBomb/AffixFireExplosionAnticipation", t.x, t.y + 0.3);
    if (!P.alive) return;
    if (away <= F.pullR && away > 0.1) this.pull(t.x, t.y, F.pull * (0.2 + 0.8 * (t.t / F.life)) * dt);
    if (t.t >= F.start && t.cd <= 0 && away <= F.r + 0.3) { t.cd = F.every; this.host.hurt(F.damage, t.x, t.y, 0); }
  }
  hum(add: (sound: string, x: number, y: number) => void) { for (const t of this.things) if (t.k === 1) add("magicBeamLoopSfx", t.x, t.y); else if (t.k === 0 && t.t >= AFFIX.orb.start) add("azeosBeamLoop", t.x, t.y); }
}