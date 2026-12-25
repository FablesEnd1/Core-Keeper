// ---------- Fishing ----------
// The whole catch as plain logic, so it can be tested without a screen: cast, throw, wait for a bite, the reeling
// game, pull up. game.ts feeds it the button and the player's stats and draws what it says.
// [decompiled: PlayerState.Fishing, FishingMiniGame, FishingTable; data: FishingTable.asset, Player / FishingUI prefabs]

export const FISHING = {
  cast: 1, throwTime: 1 / 3, pull: 0.75, begin: 0.5, cooldown: 0.5, minCast: 0.7, maxCast: 3, leash: 6,
  bite: [7, 16], shoalBite: [3, 5], nibble: [3, 4], fishChance: 0.4, sink: 0.2, caughtAt: -0.9, escapeAt: 0.95,
};

// What a fish does on the line: seconds, positive while it struggles, negative while it is calm; by object id
// [data: FishingTable.asset]. One entry is picked at random to start from.
const S: Record<number, number[]> = {
  9700: [1.5, -1.5], 9701: [1, -1, 1, -1, -0.5], 9702: [0.5, -0.5, 0.5, -0.5, 0.5, -1], 9703: [0.5, -0.5, 1, -1], 9704: [1, -1],
  9705: [1, -1, 2, -2], 9706: [1, -1, 2, -2], 9707: [1.5, -1.5, 1, -1, 0.5, -0.5], 9708: [1, -1, 0.5, -0.5], 9709: [1, -1, 0.5, -0.5],
  9710: [0.5, -0.5], 9711: [1, -0.5, 1, -0.5, 1, -1.5], 9712: [0.5, -0.5, 0.5, -0.5, 0.5, -1], 9713: [2, -1.5],
  9714: [1, -1, 1, -1, 0.5, -1, 1.5, -1], 9715: [1.5, -1.5], 9716: [1, -1, 1, -1, -0.5], 9717: [0.5, -0.5, 1, -1], 9718: [-1, 1, -0.5, 1],
  9719: [1, -1, 1, -1.5], 9720: [0.5, -0.5, 0.5, -1], 9721: [0.5, -0.5, 0.5, -0.5, 0.5, -1], 9722: [-0.5, 0.5, -1, 1, -1.5, 1.5],
  9723: [-1.5, 1.5, -1, 1, -0.5, 0.5], 9724: [1, -1, 0.5, -0.5], 9725: [1, -1, 0.5, -0.5], 9726: [-1.5, 1.5, -1, 1, -0.5, 0.5],
  9727: [1.5, -1.5, 1, -1, 0.5, -0.5], 9728: [0.8, -0.8, 0.8, -0.8, 0.4, -0.8, 1.2, -0.8], 9729: [1, -1, -0.5], 9730: [1, 0.5, -1, -0.5],
  9731: [0.5, -0.5, 0.5, -0.5, -1, 1, -1, 1], 9732: [0.5, -0.5, 0.5, -0.5, -1, 1], 9733: [1, -0.5, 1, -1, 0.5, -1, 0.5, -0.5],
  9734: [1, -0.5, 0.5, -1, 1, -1], 9735: [0.5, -1, 0.5, -1, 1, -0.5, 1, -0.5], 9736: [0.5, -0.5, 1, -0.5, -1, 0.5, -1, 1],
  9737: [1, -0.5, 0.5, -1, 1, -1], 9738: [0.5, -1, 0.5, -1, 1, -0.5, 1, -0.5], 9739: [1, 0.5, -1, -0.5], 9740: [1, -1, -0.5],
  9741: [0.5, -0.5, 0.5, -0.5, -1, 1], 9742: [0.5, -0.5, 0.5, -0.5, -1, 1, -1, 1], 9743: [0.5, -0.5, 1, -0.5, -1, 0.5, -1, 1],
};
export const fishPattern = (oid: number): number[] => S[oid] ?? [-2, 2];
// each fish's level [data: LevelAuthoring on the fish entities]; anything else counts as 1 [decompiled]
const LEVELS = [2, 2, 3, 4, 6, 7, 7, 9, 4, 4, 5, 6, 9, 10, 11, 8, 8, 9, 10, 10, 11, 11, 12, 12, 12, 12, 14, 14, 15, 14, 14, 15, 15, 17, 15, 16, 17, 16, 17, 16, 16, 17, 17, 18];
export const fishLevelOf = (oid: number) => LEVELS[oid - 9700] ?? 1;

// The loot and fish tables of a piece of water, by the game's Biome number and the water's tileset; dirt water goes by the
// biome, every other water by its own tileset [data: FishingTable.asset]
export function fishingTables(biome: number, ts: number): { loot: number; fish: number } {
  const t = (loot: number) => ({ loot, fish: loot - 1 });
  const byTs: Record<number, number> = { 6: 503, 9: 509, 10: 523, 3: 619, 55: 637, 60: 711 };
  if (ts !== 0 && byTs[ts]) return t(byTs[ts]);
  const byBiome: Record<number, number> = { 2: 503, 3: 505, 5: 507, 7: 523, 8: 617, 9: 637, 10: 711 };
  return t(byBiome[biome] ?? 501);
}
// the fishing needed to catch anything there: (the area's level - 1) x 20 [decompiled; data: each area's level]
export function fishingNeeded(biome: number, ts: number): number {
  const byTs: Record<number, number> = { 6: 6, 9: 9, 10: 10, 3: 13, 55: 14, 60: 15 };
  const byBiome: Record<number, number> = { 0: 1, 1: 2, 2: 4, 3: 6, 5: 8, 7: 10, 8: 12, 9: 14, 10: 15, 11: 16 };
  return ((ts !== 0 && byTs[ts] ? byTs[ts] : byBiome[biome] ?? 1) - 1) * 20;
}

export type Catch = { item: string; oid: number; fish: boolean };
export type Water = { needed: number; shoal: boolean };
export type FishStats = { fishing: number; bites: number; moreFish: number; moreLoot: number; closer: number };
export type FishEnv = {
  stats(): FishStats;
  land(reach: number): Water | null; // where the hook comes down, or null when it isn't water
  roll(fish: boolean): Catch | null; // one thing from the water's fish or loot table
  rnd(): number;
  minigame?(): boolean; // whether a fish has to be reeled in (the Legacy fishing minigame setting; off, it is caught at once)
};
export type FishEvent = "throw" | "land" | "miss" | "bite" | "unskilled" | "hooked" | "caught" | "escaped" | "snapped" | "pull" | "done";
export type Phase = "idle" | "cast" | "throw" | "wait" | "mini" | "pull";

export class Fishing {
  phase: Phase = "idle";
  t = 0; // time in the phase
  ratio = 0; // how far the cast is wound up
  reach = 0; // tiles from you to the hook
  nibble = 0; // seconds the bite lasts still
  catch: Catch | null = null;
  // the reeling game: the fish's place (-1 here .. 1 away), the line's tension 0..1, whether it struggles
  pos = 0; tension = 0; blend = 0; reeling = false; struggling = false;
  ended: "" | "caught" | "escaped" | "snapped" = "";
  private water: Water | null = null;
  private bite = 0; private cool = 0; private again = false; private endT = 0;
  private step_ = 0; private stepT = 0; private pattern: number[] = [];
  private env: FishEnv;
  constructor(env: FishEnv) { this.env = env; }

  get busy() { return this.phase !== "idle"; }
  cancel() { this.phase = "idle"; this.catch = null; this.again = false; this.nibble = 0; this.cool = FISHING.cooldown; }

  update(dt: number, held: boolean, pressed: boolean): FishEvent[] {
    const out: FishEvent[] = [];
    this.t += dt;
    this.cool = Math.max(0, this.cool - dt);
    switch (this.phase) {
      case "idle":
        if (this.cool <= 0 && (pressed || (this.again && held))) this.go("cast");
        this.again = false;
        break;
      case "cast":
        this.ratio = Math.min(1, this.t / FISHING.cast);
        if (!held || this.ratio >= 1) {
          this.reach = FISHING.minCast + (FISHING.maxCast - FISHING.minCast) * this.ratio;
          this.go("throw");
          out.push("throw");
        }
        break;
      case "throw":
        if (this.t < FISHING.throwTime) break;
        this.water = this.env.land(this.reach);
        this.catch = null;
        if (!this.water) { out.push("miss"); this.pull(out); break; }
        out.push("land");
        this.go("wait");
        this.nextBite(true);
        break;
      case "wait":
        if (pressed) {
          if (this.nibble > 0 && this.catch?.fish && (this.env.minigame?.() ?? true)) { this.startMini(); out.push("hooked"); } else {
            if (this.nibble <= 0) this.catch = null;
            this.pull(out);
          }
          break;
        }
        this.bite -= dt;
        if (this.nibble > 0) {
          this.nibble -= dt;
          if (this.nibble <= 0) { this.nibble = 0; this.catch = null; this.nextBite(true); }
        } else if (this.bite <= 0) {
          const s = this.env.stats();
          if (s.fishing < this.water!.needed) { out.push("unskilled"); this.nextBite(false); break; }
          const fish = this.env.rnd() < FISHING.fishChance + (s.moreFish - s.moreLoot) / 100;
          this.catch = this.env.roll(fish);
          this.nibble = this.between(FISHING.nibble);
          out.push("bite");
        }
        break;
      case "mini": this.mini(dt, held, out); break;
      case "pull":
        if (pressed && this.t > FISHING.pull * 0.2) this.again = true;
        if (this.t < FISHING.pull) break;
        this.phase = "idle";
        this.cool = FISHING.cooldown;
        out.push("done");
    }
    return out;
  }

  private go(p: Phase) { this.phase = p; this.t = 0; this.nibble = p === "wait" ? this.nibble : 0; }
  private pull(out: FishEvent[]) { this.go("pull"); out.push("pull"); }
  private between([a, b]: number[]) { return a + (b - a) * this.env.rnd(); }
  // seconds to the next bite: shorter at a shoal, with bait, and the more your fishing beats what the water needs
  private nextBite(faster: boolean) {
    const s = this.env.stats(), w = this.water!;
    const over = w.needed > 0 ? (s.fishing - w.needed) / w.needed : 1;
    const skill = Math.max(0.5, Math.min(1, 1 - 0.5 * over));
    this.bite = this.between(w.shoal && faster ? FISHING.shoalBite : FISHING.bite) * (faster ? (1 - s.bites / 100) * skill : 1);
  }
  private startMini() {
    this.go("mini");
    const p = this.pattern = fishPattern(this.catch!.oid);
    this.step_ = Math.floor(this.env.rnd() * p.length) % p.length;
    this.stepT = 0;
    this.pos = Math.max(-1, Math.min(1, (-this.env.stats().closer * 2) / 100));
    this.tension = this.blend = this.endT = 0;
    this.reeling = this.struggling = false;
    this.ended = "";
  }
  private mini(dt: number, held: boolean, out: FishEvent[]) {
    if (this.ended) {
      this.endT += dt;
      if (this.endT >= (this.ended === "caught" ? 0.3 : 1)) { if (this.ended !== "caught") this.catch = null; this.pull(out); }
      return;
    }
    if (this.t < FISHING.begin) return;
    this.stepT += dt;
    while (this.stepT >= Math.abs(this.pattern[this.step_])) { this.stepT -= Math.abs(this.pattern[this.step_]); this.step_ = (this.step_ + 1) % this.pattern.length; }
    this.struggling = this.pattern[this.step_] > 0;
    this.reeling = held;
    const lvl = fishLevelOf(this.catch!.oid), hard = 1 + Math.max((lvl - this.env.stats().fishing / 20) / (lvl <= 4 ? 4 : 2), -0.5);
    if (held && !this.struggling) this.pos -= 0.35 * dt;
    else if (!held) this.pos += (this.struggling ? 0.15 : 0.25 * hard) * dt;
    const strain = held && this.struggling;
    this.blend = Math.max(0, Math.min(1, this.blend + (strain ? 5 : -5) * dt));
    this.tension = Math.max(0, this.tension + (held ? 0.05 + (strain ? 0.6 * this.blend : 0) : -0.06) * dt);
    if (this.pos <= FISHING.caughtAt) this.end("caught", out);
    else if (this.tension >= 1) this.end("snapped", out);
    else if (this.pos >= FISHING.escapeAt) this.end("escaped", out);
  }
  private end(how: "caught" | "escaped" | "snapped", out: FishEvent[]) { this.ended = how; this.endT = 0; out.push(how); }
}

// ---------- The rod in the hand ----------
// [data: MinerFishing* clips] body cell of the character sheet, rod cell (10 to a row of 40 px cells), where the rod hangs
// and where the line starts, in px from the body's centre (y up); D = down, R = side, U = up
export type RodPose = { body: [number, number]; rod: number; at: [number, number]; tip: [number, number] };
type Key<T> = [number, T];
const k = <T>(keys: Key<T>[], t: number) => { let v = keys[0][1]; for (const [a, b] of keys) if (t + 1e-6 >= a) v = b; return v; };
const ROW = { D: 0, R: 1, U: 2 };
const AIM: Record<string, Key<[number, number]>[]> = { D: [[0, [-5, 0]], [0.0625, [-5, -3]]], R: [[0, [5, 2]], [0.0625, [5, -1]]], U: [[0, [0, -1]], [0.0625, [0, 2]]] };
const THROW: Record<string, Key<[number, number]>[]> = { D: [[0, [-5, 0]], [0.1, [-5, -4]], [0.167, [-6, -4]]], R: [[0, [5, 2]], [0.167, [10, 3]]], U: [[0, [0, 1]], [0.067, [0, -1]], [0.167, [0, 0]]] };
const TIP: Record<string, Key<[number, number]>[]> = { D: [[0, [0, 14]], [0.033, [0, 11]], [0.067, [-2, 0]]], R: [[0, [-2, 14]], [0.033, [2, 15]], [0.067, [7, 14]], [0.1, [23, 6]], [0.133, [24, -7]], [0.167, [23, 4]]], U: [[0, [-2, 14]]] };
const WAIT = { D: { at: [-5, -4], tip: [-1, 0] }, R: { at: [5, 1], tip: [17, 3] }, U: { at: [0, -1], tip: [1, 13] } } as const;
const REEL = { D: { at: [-5, -3], tip: [-4, 16] }, R: { at: [5, -1], tip: [-7, 15] }, U: { at: [0, 2], tip: [3, 13] } } as const;
const PULL: Record<string, { n: number; at: Key<[number, number]>[]; tip: Key<[number, number]>[] }> = {
  D: { n: 7, at: [[0, [-5, -4]], [0.033, [-5, -2]], [0.067, [-1, 6]], [0.1, [-1, 4]], [0.133, [6, 4]], [0.183, [6, 0]]], tip: [[0, [-1, 0]], [0.133, [-9, 17]], [0.183, [-5, 16]], [0.233, [-1, 16]]] },
  R: { n: 7, at: [[0, [5, 1]], [0.05, [4, 3]], [0.083, [3, 3]], [0.1, [2, -3]], [0.117, [1, -2]], [0.133, [-8, -1]], [0.233, [-6, -2]]], tip: [[0, [17, 3]], [0.133, [-2, 17]], [0.183, [-6, 17]], [0.233, [-8, 14]]] },
  U: { n: 6, at: [[0, [0, -1]], [0.067, [-3, -4]], [0.1, [4, -4]], [0.133, [0, -1]], [0.183, [0, 2]]], tip: [[0, [1, 13]], [0.133, [7, 12]], [0.183, [3, 14]], [0.233, [0, 13]]] },
};
export function rodPose(f: { phase: Phase; t: number; ended: string }, dir: "D" | "R" | "U"): RodPose {
  const r = ROW[dir], t = f.t;
  if (f.phase === "cast") return { body: [6 + r, 4], rod: (1 + r) * 10 + 1 + Math.min(2, Math.floor(t / 0.0625)), at: k(AIM[dir], t), tip: [-7, 1] };
  if (f.phase === "throw") return { body: dir === "D" ? [0, 4] : dir === "R" ? [t < 0.1 ? 3 : 2, 4] : [4, 4], rod: (1 + r) * 10 + 4 + Math.min(5, Math.floor(t * 30)), at: k(THROW[dir], t), tip: k(TIP[dir], t) };
  if (f.phase === "mini") return { body: [6 + r, 4], rod: (1 + r) * 10 + 2, at: [...REEL[dir].at], tip: [...REEL[dir].tip] };
  if (f.phase === "pull") { const p = PULL[dir]; return { body: t < 0.1 ? [r, 5] : [6 + r, 4], rod: (7 + r) * 10 + Math.min(p.n - 1, Math.floor(t * 30)), at: k(p.at, t), tip: k(p.tip, t) }; }
  return { body: [r, 5], rod: (1 + r) * 10 + 9, at: [...WAIT[dir].at], tip: [...WAIT[dir].tip] };
}
