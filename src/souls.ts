// The titans' souls: the orb a titan leaves, what each soul does for you, and what the Core has to say on the way.
// [decompiled: SoulOrb, SoulsExtensions, SoulsUIElement, TheCore.OnUse, AttackSystem, PlayerController 7327, EntityUtility 2063-2134;
// data: *SoulOrbEntity, SoulOrb.prefab and its clips, IngameUI > CharacterWindow > SoulsWindow]
import { Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import type { BossHost } from "./bosses";
import { say } from "./hover";

// x, y: its place in the souls window; slot, icon: pictures in soul_ui.png, from its top left
export type Soul = { id: string; name: string; text: string; power: string; x: number; y: number; iconY?: number; slot: [number, number, number]; icon: [number, number, number] };
// What the panel says when you point at one, in the game's words when its file is there, else ours; more: what gear adds to its chance
// [decompiled: SoulsUIElement, SoulsExtensions.GetSoulConditionData; data: I2Languages, ConditionsTable]
const POWERS: [string, string][] = [["ChanceOnCritToSpawnThunderBeam", "10"], ["ChanceOnRangeHitToSpawnOctopusBossProjectile", "3"], ["ChanceOnHitToSpawnScarabBossProjectile", "5"], ["HealthAdditionPercentage", "10"], ["ArmorPercentageIncrease", "10.0"], ["AllDamageIncrease", "10.0"]];
export function soulWords(i: number, on: boolean, more = 0): [title: string, text: string, power: string, click: string] {
  const s = SOULS[i], [term, v] = POWERS[i];
  return [say(`Souls/SoulTitle${i + 1}`, `Soul of ${s.name}`), say(`Souls/SoulDesc${i + 1}`, s.text), say(`Conditions/${term}`, s.power, `+${more ? Number(v) + more : v}`), on ? say("clickToDeactivate", "Click to switch it off") : say("clickToActivate", "Click to switch it on")];
}
// (the words are our own; the numbers are the game's)
export const SOULS: Soul[] = [
  { id: "azeos", name: "Azeos", text: "Old thunder runs through you.", power: "10% chance that a melee critical hit calls up a thunder beam", x: 4.25, y: 4.3125, slot: [83, 0, 18], icon: [120, 18, 18] },
  { id: "omoroth", name: "Omoroth", text: "The pull of the deep is yours.", power: "3% chance that a ranged hit leaves a whirlwind", x: 3.1875, y: 2.625, slot: [101, 14, 18], icon: [138, 18, 18] },
  { id: "raakar", name: "Ra-Akar", text: "The desert's old power is yours.", power: "5% chance that a hit sends out a ball of energy", x: 5.3125, y: 2.6875, iconY: 2.625, slot: [94, 34, 18], icon: [156, 18, 18] },
  { id: "druidra", name: "Druidra", text: "The old woods keep you alive.", power: "+10% max health", x: 2.75, y: 4.125, slot: [176, 24, 12], icon: [200, 24, 12] },
  { id: "crydra", name: "Crydra", text: "The deep sea wraps around you.", power: "+10% armor", x: 5.8125, y: 4.125, slot: [176, 12, 12], icon: [200, 12, 12] },
  { id: "pyrdra", name: "Pyrdra", text: "The heat of molten stone is in you.", power: "+10% damage", x: 4.25, y: 1.5625, slot: [176, 0, 12], icon: [200, 0, 12] },
];
export const SOUL_FILES = ["Soulorb_core.png", "Soulorb_energy.png", "Soulorb_energy2.png"];
export const SOUL = { reach: 5, wait: 3, start: 0.25, take: 2, life: 300, beam: 0.1, wind: 0.03, ball: 0.05, cooldown: 0.1 };

// ===== What the Core says after it has woken =====
// where: which statue room it puts on your map (its site's key); {0}: which way that titan's land lies
export type Advice = { key: string; lines: string[]; where?: string; toward?: string };
const ADVICE: Record<string, Advice> = {
  wall: { key: "wall", lines: ["The titan of the sky lives {0} of here, beyond the Great Wall.", "Go to the Great Wall and put your hand on it."], where: "NatureStatueRoom", toward: "BirdBoss" },
  azeos: { key: "azeos", lines: ["The sky titan's wild lands grow {0} of here.", "Azeos likes things that shine."], where: "NatureStatueRoom", toward: "BirdBoss" },
  omoroth: { key: "omoroth", lines: ["The sunken sea where Omoroth lives is {0} of here.", "Omoroth only comes up for a lure worth having."], where: "SeaStatueRoom", toward: "OctopusBossArea" },
  raakar: { key: "raakar", lines: ["The desert where Ra-Akar lives is {0} of here.", "Ra-Akar sleeps deep in the sand and only comes up when something disturbs it."], where: "DesertStatueRoom", toward: "ScarabBossArea" },
  druidra: { key: "druidra", lines: ["An old song has woken something new in the ancient forest.", "What calls it was made in the crystal halls, far from where it lives."], where: "CrystalStatueRoom" },
  crydra: { key: "crydra", lines: ["Your way leads back to the shrine in the crystal halls.", "The old song has woken something in the cold depths of the sea."], where: "CrystalStatueRoom" },
  pyrdra: { key: "pyrdra", lines: ["Your way leads to the crystal shrine once more. Old tools can still be made there.", "Something answers the old song, out beyond the sands."], where: "CrystalStatueRoom" },
};
// [decompiled: TheCore.OnUse] the first titan you haven't beaten, or whose soul you don't have, is what it talks about
export function coreAdvice(wallDown: boolean, beaten: (id: string) => boolean, has: (id: string) => boolean): Advice | null {
  if (!wallDown) return has("azeos") ? null : ADVICE.wall;
  for (const s of SOULS) if (!beaten(s.id) || !has(s.id)) return ADVICE[s.id];
  return null;
}
// eight ways, y down
export function wayTo(dx: number, dy: number): string {
  return ["east", "southeast", "south", "southwest", "west", "northwest", "north", "northeast"][((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
}

// ===== The orbs =====
type Orb = { id: string; x: number; y: number; left: number; age: number; got: number; end: number; sprites: Sprite[]; shadow: Graphics };
export class SoulOrbs {
  orbs: Orb[] = [];
  private streaks = new Graphics();
  private frames = new Map<string, Texture>();
  private host: BossHost; private has: (id: string) => boolean; private give: (id: string) => void;
  constructor(host: BossHost, has: (id: string) => boolean, give: (id: string) => void) { this.host = host; this.has = has; this.give = give; host.glow.addChild(this.streaks); }
  add(id: string, x: number, y: number, left = SOUL.life) {
    if (this.orbs.some((o) => o.id === id)) return;
    const shadow = new Graphics().ellipse(0, 0, 7, 3).fill({ color: 0, alpha: 0.5 });
    shadow.position.set(x * this.host.T, y * this.host.T); shadow.zIndex = -1e6;
    this.host.layer.addChild(shadow);
    const make = (l: BossHost["layer"]) => { const s = new Sprite(); s.anchor.set(0.5); l.addChild(s); return s; };
    this.orbs.push({ id, x, y, left, age: 0, got: -1, end: this.has(id) ? 9 : -1, sprites: [make(this.host.layer), make(this.host.glow), make(this.host.glow)], shadow });
  }
  save(): [string, number, number, number][] { return this.orbs.map((o) => [o.id, o.x, o.y, Math.round(o.left)]); }
  private frame(file: string, i: number): Texture {
    const k = `${file}#${i}`, was = this.frames.get(k), t = this.host.tex(file);
    if (was || !t || i < 0) return was ?? Texture.EMPTY;
    const f = new Texture({ source: t.source, frame: new Rectangle((i % 7) * 32, Math.floor(i / 7) * 32, 32, 32) });
    this.frames.set(k, f);
    return f;
  }
  update(dt: number) {
    this.streaks.clear();
    const P = this.host.player(), T = this.host.T;
    for (const o of [...this.orbs]) {
      o.left -= dt; o.age += dt;
      if (o.left <= 0) { for (const s of o.sprites) s.destroy(); o.shadow.destroy(); this.orbs.splice(this.orbs.indexOf(o), 1); continue; }
      // it looks for you after 3 s; within 5 tiles its soul comes over to you
      if (o.got < 0 && o.age >= SOUL.wait && P.alive && !this.has(o.id) && Math.hypot(P.x - o.x, P.y - o.y) < SOUL.reach) { o.got = 0; this.host.sfx("soulPowerUp", o.x, o.y); }
      const bob = Math.cos((o.age / 0.929) * Math.PI * 2) * -0.125, cx = o.x, cy = o.y - 2.8 - bob;
      if (o.got >= 0 && o.end < 0) {
        o.got += dt;
        for (let i = 0; i < 36; i++) { // [approximation of its EmitEnergyToPlayer particles: specks that fly over to you]
          const u = (o.got * 1.1 + i / 36) % 1, on = o.got - u / 1.1;
          if (on < 0 || on > SOUL.take - 0.3) continue;
          const k = u * u, a = i * 2.4, r = Math.sin(u * Math.PI) * 0.9;
          const x = cx + (P.x - cx) * k + Math.cos(a) * r, y = cy + (P.y - 0.4 - cy) * k + Math.sin(a) * r;
          this.streaks.rect(Math.round(x * T), Math.round(y * T), 2, 2).fill({ color: i % 3 ? 0x9ff6ff : 0xffffff, alpha: 1 - u * 0.4 });
        }
        if (o.got >= SOUL.take) { this.give(o.id); o.end = 0; }
      } else if (o.end >= 0) o.end += dt;
      const f = Math.floor(o.age * 12) % 7, e = o.end < 0 ? f : o.end < 0.643 ? 7 + Math.floor(o.end * 14) : -1;
      ["Soulorb_core.png", "Soulorb_energy.png", "Soulorb_energy2.png"].forEach((file, j) => {
        const s = o.sprites[j];
        s.texture = this.frame(file, j ? (j === 2 && e > 13 ? -1 : e) : f);
        s.position.set(Math.round(cx * T), Math.round((cy + (j === 1 ? 0.06 : j === 2 ? -0.06 : 0)) * T));
      });
      o.sprites[0].zIndex = o.y * T;
    }
  }
}

// ===== What the first three souls do when you hit something =====
type Host = { boss: BossHost; strike: (x: number, y: number, r: number, dmg: number) => boolean; pull: (x: number, y: number, r: number, dt: number) => void };
type Beam = { id: number; x: number; y: number; dx: number; dy: number; t: number; next: number; dmg: number };
type Wind = { id: number; x: number; y: number; t: number; next: number; dmg: number };
type Ball = { x: number; y: number; dx: number; dy: number; t: number; dmg: number; at: () => { x: number; y: number } | null; spr: Sprite; glow: Sprite };
export class SoulPowers {
  beams: Beam[] = []; winds: Wind[] = []; balls: Ball[] = [];
  private ids = 0; private cd = 0; private frames: Texture[] = [];
  private host: Host;
  constructor(host: Host) { this.host = host; }
  // [data: BirdBossBeamEntity: 1 s to start, 4 s long, 3 tiles a second, hits from 0.7 s on; half the hit's damage]
  beam(x: number, y: number, dx: number, dy: number, dmg: number) {
    this.beams.push({ id: ++this.ids, x: x + dx, y: y + dy, dx, dy, t: 0, next: 0.7, dmg: Math.max(1, Math.round(dmg * 0.5)) });
    this.host.boss.puff("BeamProjectileStart", x + dx, y + dy, 1);
  }
  ready() { return this.cd <= 0; }
  // [data: OctopusBossPlayerProjectileEntity: stays where it is for 10 s, hits everything in 0.4 tiles each 0.5 s, pulls from 3 tiles]
  wind(x: number, y: number, dmg: number) { this.cd = SOUL.cooldown; this.winds.push({ id: ++this.ids, x, y, t: 0, next: 0, dmg }); }
  // [data: ScarabBossPlayerProjectileEntity: speed 10, reached bit by bit over its 10 s; double damage; it goes for what you hit]
  ball(x: number, y: number, dx: number, dy: number, dmg: number, at: Ball["at"]) {
    this.cd = SOUL.cooldown;
    const make = (l: BossHost["layer"]) => { const s = new Sprite(); s.anchor.set(0.5); l.addChild(s); return s; };
    const glow = make(this.host.boss.glow); glow.blendMode = "add";
    this.balls.push({ x, y, dx, dy, t: 0, dmg: dmg * 2, at, spr: make(this.host.boss.layer), glow });
  }
  update(dt: number) {
    const H = this.host.boss, T = H.T;
    this.cd -= dt;
    for (const b of [...this.beams]) {
      b.t += dt;
      if (b.t >= 5) { H.puff("BeamProjectileEnd", b.x, b.y, 1); this.beams.splice(this.beams.indexOf(b), 1); continue; }
      if (b.t < 1) H.loop(`soulbeam${b.id}w`, "BirdBossBeam/BeamProjectileAnticipation", b.x, b.y + 0.5);
      else { b.x += b.dx * 3 * dt; b.y += b.dy * 3 * dt; }
      if (b.t >= 0.5) H.loop(`soulbeam${b.id}`, "BeamProjectileLoop/BeamProjectileLoop", b.x, b.y + 0.5); // [data: loopFXStartDelay]
      if (b.t >= b.next) b.next = b.t + (this.host.strike(b.x, b.y, 0.5, b.dmg) ? 0.5 : 0);
    }
    for (const w of [...this.winds]) {
      w.t += dt;
      if (w.t >= 10) { this.winds.splice(this.winds.indexOf(w), 1); continue; }
      this.host.pull(w.x, w.y, 3, dt);
      if (w.t >= w.next) w.next = w.t + (this.host.strike(w.x, w.y, 0.4, w.dmg) ? 0.5 : 0);
      H.loop(`soulwind${w.id}`, "OctopusBossProjectile/Particles", w.x, w.y);
    }
    for (const b of [...this.balls]) {
      b.t += dt;
      const to = b.at();
      if (to) { const d = Math.max(0.01, Math.hypot(to.x - b.x, to.y - b.y)); b.dx = (to.x - b.x) / d; b.dy = (to.y - b.y) / d; }
      const v = b.t; // 10 tiles a second after 10 s
      b.x += b.dx * v * dt; b.y += b.dy * v * dt;
      const hit = this.host.strike(b.x, b.y, 0.4, b.dmg);
      if (hit || b.t >= 10 || H.wall(Math.floor(b.x), Math.floor(b.y))) { H.puff("SmallEnergyExplosion", b.x, b.y, 10, 0.5); b.spr.destroy(); b.glow.destroy(); this.balls.splice(this.balls.indexOf(b), 1); continue; }
      const f = Math.floor(b.t * 11) % 6, src = H.tex("triangleProjectile_idle.png");
      if (src) this.frames[f] ??= new Texture({ source: src.source, frame: new Rectangle(f * 15, 0, 15, 14) });
      for (const s of [b.spr, b.glow]) { s.texture = this.frames[f] ?? Texture.EMPTY; s.rotation = Math.atan2(b.dy, b.dx); s.position.set(Math.round(b.x * T), Math.round((b.y - 0.5) * T)); }
      b.spr.zIndex = b.y * T;
    }
  }
}
