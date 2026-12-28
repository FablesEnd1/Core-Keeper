// Things that happen around you now and then: a cave-in, larvae bursting out of clay walls, bomb scarabs out of the desert
// [decompiled: EnvironmentEvents EnvironmentEventSystem, EnvironmentEventBaseCaveIn, EnvironmentEventSpawnLarvas,
// EnvironmentEventSpawnBombScarabs; data: Resources/EnvironmentEventsTable]. Every 15 to 30 minutes the game looks at the 11 x 11 tiles
// around you and starts one that fits the place; each kind then waits 30 to 60 minutes. Nothing comes of it if you don't move
// for 10 s after it starts. In the Sunken Sea up to four tentacles come out of the water [decompiled: EnvironmentEventSpawnOmorothTentacles].
export type Kind = "caveIn" | "larvas" | "scarabs" | "arms";
export type Tile = { type: "wall" | "ground" | "water" | ""; set: number };
export const EVENT_WAIT = [900, 1800], KIND_WAIT = [1800, 3600], AFK = 10;
type Need = { biomes: number[]; core: number; things: number; total: number; tiles: { type: Tile["type"]; sets: number[]; min: number }[] };
export const NEEDS: Record<Kind, Need> = {
  caveIn: { biomes: [1, 2, 3, 11], core: 90, things: 5, total: 70, tiles: [{ type: "wall", sets: [0, 11, 1, 71], min: 20 }, { type: "ground", sets: [0, 11, 1, 71], min: 20 }] },
  larvas: { biomes: [2], core: 0, things: 0, total: 0, tiles: [{ type: "wall", sets: [11], min: 30 }] },
  scarabs: { biomes: [8], core: 0, things: 0, total: 0, tiles: [{ type: "ground", sets: [26], min: 30 }] },
  arms: { biomes: [7], core: 0, things: 0, total: 0, tiles: [{ type: "water", sets: [10], min: 50 }] },
};
export type EventHost = {
  player: () => { x: number; y: number; alive: boolean }; // tiles
  tile: (tx: number, ty: number) => Tile; // what is on top there
  biome: (tx: number, ty: number) => number; // the game's Biome
  things: (tx: number, ty: number) => number; // creatures and solid objects within 5 tiles
  boss: (tx: number, ty: number) => boolean; // one within 30 tiles
  empty: (tx: number, ty: number) => boolean; // nothing at all stands there
  shake: (dur: number, amp: number) => void;
  sfx: (name: string, x: number, y: number) => void;
  puff: (name: string, x: number, y: number, n: number) => void;
  loop: (key: string, effect: string, x: number, y: number) => void;
  hurt: (dmg: number, x: number, y: number, push: number) => void;
  spawn: (kind: string, x: number, y: number) => void;
  crack: (tx: number, ty: number) => void; // a wall takes a third of its health
  smash: (tx: number, ty: number) => void; // it breaks and drops nothing
  roof: (tx: number, ty: number) => void; // a hole in the ceiling
  arm: (x: number, y: number) => void; // a tentacle comes up
  rock: (r: Rock | null, id: number) => void; // draws a falling rock; null: gone
};
export type Rock = { id: number; x: number; y: number; t: number };
// [data: FallingRockGoDown.anim: 20 up until 2.083 s, on the ground at 3; its shadow grows for 0.833 s; radius 0.45, 30 damage, pushback 2]
export const ROCK = { time: 3, hang: 2.083, up: 20, shade: 0.833, r: 0.45, damage: 30, push: 2 };
export const rockUp = (t: number) => (t <= ROCK.hang ? ROCK.up : ROCK.up * Math.max(0, 1 - (t - ROCK.hang) / (ROCK.time - ROCK.hang)));
// [data: SandExplosionWithScarabEntity radius 1.5; 200 damage after 2 s]
export const SAND = { time: 2, r: 1.5, damage: 200 };
const YOU = 0.3; // your own radius

// A boss heard from far away [decompiled: AmbientAudioCue CooldownSystem, EvaluationSystem; data: *AmbientAudioCueEntity]: each has a wait of
// its own, and when that is over it sounds if you are between inner and outer tiles from its place (nearer than that: nothing).
// blend: how much of it fades with distance (gone at 125). [guess: Ghorm's and Malugaz's sounds, by their names: the export leaves theirs empty]
export type Cue = { boss: string; sound: string; inner: number; outer: number; wait: [number, number]; blend: number; biome?: number; alive?: true };
export const CUES: Cue[] = [
  { boss: "azeos", sound: "ambDistantBirdSfx", inner: 5, outer: 100, wait: [1800, 3600], blend: 0.88 },
  { boss: "ghorm", sound: "ambDistantGhormSfx", inner: 15, outer: 100, wait: [3600, 7200], blend: 0.67 },
  { boss: "malugaz", sound: "ambDistantMalguazSfx", inner: 22, outer: 125, wait: [1800, 3600], blend: 0.95, alive: true },
  { boss: "urschleim", sound: "ambDistantUrschleimSfx", inner: 20, outer: 140, wait: [1800, 4800], blend: 0.4, biome: 10 },
  { boss: "worm", sound: "ambDistantWormSfx", inner: 15, outer: 100, wait: [1800, 4800], blend: 1 }, // [data: SnakeBossSegmentEntity carries it]
];
export class Cues {
  t: number[];
  private rnd: () => number;
  constructor(rnd: () => number = Math.random) { this.rnd = rnd; this.t = CUES.map((c) => rnd() * this.long(c)); } // (the first wait is shorter)
  private long(c: Cue) { return c.wait[0] + this.rnd() * (c.wait[1] - c.wait[0]); }
  // far: how many tiles to a boss's place, or null; play: a sound and how loud
  update(dt: number, far: (boss: string) => number | null, biome: () => number, dead: (boss: string) => boolean, play: (sound: string, vol: number) => void) {
    CUES.forEach((c, i) => {
      if ((this.t[i] -= dt) > 0) return;
      this.t[i] = this.long(c);
      if ((c.alive && dead(c.boss)) || (c.biome !== undefined && biome() !== c.biome)) return;
      const d = far(c.boss);
      if (d !== null && d > c.inner && d <= c.outer) play(c.sound, 1 - c.blend + c.blend * Math.max(0, 1 - d / 125));
    });
  }
}

export class WorldEvents {
  active: { kind: Kind; x: number; y: number; left: number; t: number; idle: number; moved: boolean; sx: number; sy: number; spots: [number, number][] } | null = null;
  rocks: Rock[] = [];
  sands: Rock[] = [];
  wait: number;
  private ids = 0;
  private cool = new Map<Kind, number>();
  private host: EventHost;
  private rnd: () => number;
  constructor(host: EventHost, rnd: () => number = Math.random) { this.host = host; this.rnd = rnd; this.wait = this.between(EVENT_WAIT[0], EVENT_WAIT[1]); }
  private between(a: number, b: number) { return a + this.rnd() * (b - a); }
  private int(a: number, b: number) { return a + Math.floor(this.rnd() * (b - a)); } // like the game's NextInt: b isn't in it

  fits(kind: Kind) {
    const N = NEEDS[kind], P = this.host.player(), px = Math.floor(P.x), py = Math.floor(P.y);
    if (!P.alive || (this.cool.get(kind) ?? 0) > 0 || Math.hypot(px, py) < N.core || !N.biomes.includes(this.host.biome(px, py)) || this.host.boss(px, py)) return false;
    let total = 0;
    const n = N.tiles.map(() => 0);
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const t = this.host.tile(px + i, py + j); N.tiles.forEach((q, k) => { if (q.type === t.type && q.sets.includes(t.set)) { n[k]++; total++; } }); }
    return N.tiles.every((q, k) => n[k] >= q.min) && total >= N.total && !(N.things && this.host.things(px, py) >= N.things);
  }
  start(kind: Kind) {
    const P = this.host.player(), x = Math.floor(P.x), y = Math.floor(P.y), spots: [number, number][] = [];
    if (kind === "larvas") {
      // 8 to 12 of the clay walls around you, the nearest ring first
      let want = this.int(8, 13);
      for (let r = 1; r <= 4 && want > 0; r++) {
        const ring: [number, number][] = [];
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r) { const t = this.host.tile(x + i, y + j); if (t.type === "wall" && t.set === 11) ring.push([x + i, y + j]); }
        for (; want > 0 && ring.length; want--) spots.push(ring.splice(this.int(0, ring.length), 1)[0]);
      }
    }
    this.active = { kind, x, y, left: { caveIn: 10, larvas: 4, scarabs: 1, arms: 5 }[kind], t: 0, idle: 0, moved: false, sx: P.x, sy: P.y, spots };
    this.cool.set(kind, this.between(KIND_WAIT[0], KIND_WAIT[1]));
  }
  update(dt: number) {
    for (const [k, t] of this.cool) if (t > 0) this.cool.set(k, t - dt);
    if ((this.wait -= dt) <= 0) {
      this.wait = this.between(EVENT_WAIT[0], EVENT_WAIT[1]);
      const kinds = Object.keys(NEEDS) as Kind[];
      for (let i = kinds.length; i-- > 1; ) { const j = this.int(0, i + 1); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
      const kind = this.active ? undefined : kinds.find((k) => this.fits(k));
      if (kind) this.start(kind);
    }
    const a = this.active, P = this.host.player();
    if (a) {
      if (!P.alive || Math.hypot(P.x - a.x, P.y - a.y) > 50) this.active = null;
      else if (!a.moved) {
        if (P.x !== a.sx || P.y !== a.sy) a.moved = true; else if ((a.idle += dt) >= AFK) this.active = null;
      } else if ((a.t -= dt) <= 0) {
        a.t = this[a.kind](a);
        if (--a.left <= 0) this.active = null;
      }
    }
    this.fall(dt, P);
  }
  private rumble(a: { x: number; y: number }, big: boolean) {
    const P = this.host.player();
    if (Math.hypot(P.x - a.x, P.y - a.y) < 15) this.host.sfx(big ? "eventRumble" : "eventRumbleSmall", a.x, a.y);
    this.host.shake(0.5, big ? 0.5 : 0.3);
  }
  // each returns how long until it goes on
  private caveIn(a: NonNullable<WorldEvents["active"]>) {
    if (a.left === 10) { this.host.sfx("eventCaveIn", a.x, a.y); this.host.shake(5, 2); return 2; }
    this.rumble(a, true);
    for (let i = 0; i < 10; i++) {
      const x = Math.round(a.x + this.between(-5, 5)), y = Math.round(a.y + this.between(-5, 5));
      if (a.spots.some(([sx, sy]) => sx === x && sy === y) || this.host.tile(x, y).type !== "ground" || !this.host.empty(x, y)) continue;
      a.spots.push([x, y]);
      this.rocks.push({ id: this.ids++, x: x + 0.5, y: y + 0.5, t: 0 });
      this.host.roof(x, y);
    }
    return this.between(0.2, 0.8);
  }
  private larvas(a: NonNullable<WorldEvents["active"]>) {
    const last = a.left === 1;
    let any = false;
    for (const [x, y] of a.spots) {
      const t = this.host.tile(x, y);
      if (t.type !== "wall" || t.set !== 11) continue;
      any = true;
      if (last) { this.host.smash(x, y); this.host.spawn(this.rnd() < 0.2 ? "BigLarva" : "larva", x + 0.5, y + 0.5); } else this.host.crack(x, y);
    }
    if (any) this.rumble(a, a.left <= 2);
    return 1.5;
  }
  private arms(a: NonNullable<WorldEvents["active"]>) {
    const P = this.host.player();
    if (a.left === 5) { if (Math.hypot(P.x - a.x, P.y - a.y) < 15) { this.host.sfx("eventSea", a.x, a.y); this.host.shake(1, 1); } return 1.5; }
    // 2 tiles from you and up to 4 more each way, on 2 x 2 tiles of the sea's own water; three tries
    const near = Math.hypot(Math.floor(P.x) - a.x, Math.floor(P.y) - a.y) < 15, cx = near ? Math.floor(P.x) : a.x, cy = near ? Math.floor(P.y) : a.y;
    for (let i = 0; i < 3; i++) {
      const u = this.between(-1, 1), v = this.between(-1, 1), l = Math.hypot(u, v) || 1, x = cx + u * 4 + (u / l) * 2, y = cy + v * 4 + (v / l) * 2, tx = Math.round(x), ty = Math.round(y);
      if (![[0, 0], [1, 0], [0, -1], [1, -1]].every(([i2, j]) => { const t = this.host.tile(tx + i2, ty + j); return t.type === "water" && t.set === 10; })) continue;
      this.host.arm(x + 0.5, y + 0.5);
      break;
    }
    return this.between(0.7, 1.2);
  }
  private scarabs(a: NonNullable<WorldEvents["active"]>) {
    this.rumble(a, false);
    for (let i = 0, n = this.int(4, 6); i < 10 && n > 0; i++) {
      const x = a.x + this.int(-5, 5), y = a.y + this.int(-5, 5), t = this.host.tile(x, y);
      if (t.type === "ground" && t.set === 26) { this.sands.push({ id: this.ids++, x: x + 0.5, y: y + 0.5, t: 0 }); n--; }
    }
    return 0;
  }
  private fall(dt: number, P: { x: number; y: number; alive: boolean }) {
    for (const r of [...this.rocks]) {
      r.t += dt;
      if (r.t < ROCK.time) { this.host.rock(r, r.id); continue; }
      this.rocks.splice(this.rocks.indexOf(r), 1);
      this.host.rock(null, r.id);
      this.host.puff("DirtImpact", r.x, r.y, 10); // [decompiled: PlayPuff, 10 unless said]
      this.host.sfx("fallingRockImpact", r.x, r.y);
      if (P.alive && Math.hypot(P.x - r.x, P.y - r.y) <= ROCK.r + YOU) this.host.hurt(ROCK.damage, r.x, r.y, ROCK.push);
    }
    for (const s of [...this.sands]) {
      s.t += dt;
      if (s.t < SAND.time) { this.host.loop(`eventsand${s.id}`, "SandExplosionAnticipation/SandExplosionAnticipation", s.x, s.y); continue; }
      this.sands.splice(this.sands.indexOf(s), 1);
      this.host.puff("SandExplosion/SandExplosionParticles", s.x, s.y, 0);
      this.host.sfx("raakarSand", s.x, s.y);
      if (P.alive && Math.hypot(P.x - s.x, P.y - s.y) <= SAND.r + YOU) this.host.hurt(SAND.damage, s.x, s.y, 0);
      this.host.spawn("BombScarab", s.x, s.y);
    }
  }
  clear() {
    for (const r of this.rocks) this.host.rock(null, r.id);
    this.rocks = []; this.sands = []; this.active = null;
  }
}
