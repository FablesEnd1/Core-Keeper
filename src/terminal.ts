// The alien event terminal and the platforms that make monsters [decompiled: EventTerminalSystem, EventTerminal,
// EnemySpawnerPlatformSystem, EnemySpawnerPlatform; data: EventTerminal_EventTerminalCrystal1-5, EnemySpawnerPlatform*Entity].
// Switched on, the terminal counts down from three quarters of its time while you stay inside its ring and back up while you're
// out of it. Meanwhile it sends power out of its corners in turns, and the platforms at the end of those wires make monsters.
// At the end the monsters die and a chest is left. Positions are in tiles; it is 3 x 3 with its own tile at the bottom left.

// where power leaves it: bit 0 the top right corner going up, then clockwise [data: ConnectionAndDirection]
export const CORNERS: { x: number; y: number; dir: number }[] = [ // x, y from its middle (y down); dir: electricity.ts' E 1, N 2, S 4, W 8
  { x: 1, y: -1, dir: 2 }, { x: 1, y: -1, dir: 1 }, { x: 1, y: 1, dir: 1 }, { x: 1, y: 1, dir: 4 },
  { x: -1, y: 1, dir: 4 }, { x: -1, y: 1, dir: 8 }, { x: -1, y: -1, dir: 8 }, { x: -1, y: -1, dir: 2 },
];
export const POWER = 18; // [decompiled: sourceEnergy while on]
export const DURATION = 120, GIVE_UP = 40, IMMUNE = 8.5, KILL_REACH = 20, LOOT = 640; // [data: duration, ImmunityZone radius, DestroyNearbyOnDeath radius, lootTable]
// what each does in turn: 0 wait, 3 hold these outputs on; for so long; then it goes round again from the sixth
type Step = [number, number, number];
const seq = (s: string): Step[] => s.split(" ").map((w) => { const [t, d] = w.split("/"); return t === "-" ? [0, 0, +d] : [3, +t, +d]; });
export const LOOP = 5;
export const TERMINALS: Record<string, { radius: number; seq: Step[] }> = {
  EventTerminal_EventTerminalCrystal1: { radius: 4, seq: seq("-/5 64/2 -/8 8/2 -/8 18/2 -/10 136/2 -/10 5/2 -/10 84/2 -/12") },
  EventTerminal_EventTerminalCrystal2: { radius: 3.5, seq: seq("-/5 64/2 -/4 8/2 -/4 17/2 -/5 34/2 -/5 84/2 -/6 138/2 -/6") },
  EventTerminal_EventTerminalCrystal3: { radius: 4, seq: seq("-/5 128/2 -/8 2/2 -/8 16/2 -/8 5/2 -/10 136/2 -/10 16/2 -/8 133/2 -/10 96/2 -/12") },
  EventTerminal_EventTerminalCrystal4: { radius: 5, seq: seq("-/5 128/2 -/8 8/2 -/8 17/2 -/10 136/2 -/10 153/2 -/12") },
  EventTerminal_EventTerminalCrystal5: { radius: 3, seq: seq("-/5 1/2 -/4 4/2 -/4 72/2 -/7 48/2 -/7 135/2 -/8 120/2 -/8") },
};
// what each kind of platform makes [data: enemyToSpawn]
export const PLATFORM_MAKES: Record<string, string> = {
  EnemySpawnerPlatformRobotMinerEntity: "RobotMiner", EnemySpawnerPlatformGolemEntity: "AncientGolem", EnemySpawnerPlatformMushroomBruteEntity: "MushroomBrute",
  EnemySpawnerPlatformScarabEntity: "BombScarab", EnemySpawnerPlatformOrbitalTurretEntity: "OrbitalTurret", EnemySpawnerPlatformMimiteEntity: "Mimite",
  EnemySpawnerPlatformCavelingEntity: "Caveling", EnemySpawnerPlatformAssassinEntity: "CavelingAssassin", EnemySpawnerPlatformMushroomEntity: "shrooman", EnemySpawnerPlatformRedSlimeEntity: "redslime",
};
export const MAKE_TIME = 2; // seconds from power to monster

export type TerminalEvent = "start" | "red" | "beep" | "complete" | "shockwave" | "win" | "chest" | "lost";
export class Terminal {
  readonly name: string; readonly x: number; readonly y: number; // its middle
  done = false; active = false; inside = false;
  timer = 0; shown = DURATION; // shown: what its clock says, which runs to the right time first
  on = 0; // the outputs that send power now
  over = -1; // seconds until the chest comes, once it is won
  private at = 0; private t = 0; private cur = 0; private prev = -1; private secs = -1; private red = false; private boom = false;
  private tell: (e: TerminalEvent, pitch?: number) => void;
  constructor(name: string, x: number, y: number, tell: (e: TerminalEvent, pitch?: number) => void) { this.name = name; this.x = x; this.y = y; this.tell = tell; }
  get radius() { return TERMINALS[this.name].radius; }
  get progress() { return this.active ? Math.max(0, Math.min(1, 1 - this.shown / DURATION)) : 0; }
  use() {
    if (this.done || this.active) return false;
    this.active = true; this.timer = (DURATION * 3) / 4; this.shown = DURATION; this.t = this.at = 0; this.cur = 0; this.prev = -1; this.on = 0; this.red = false; this.secs = -1;
    this.tell("start");
    return true;
  }
  update(dt: number, dist: number) {
    if (this.over >= 0) {
      const was = this.over; this.over -= dt;
      if (!this.boom && this.over <= 2 - 0.7) { this.boom = true; this.tell("shockwave"); }
      if (was >= 0 && this.over < 0) this.tell("chest");
      return;
    }
    if (!this.active) return;
    this.t += dt;
    this.inside = dist < this.radius;
    let lost = dist > GIVE_UP;
    if (this.inside) this.timer -= dt;
    else { this.timer = Math.min(DURATION, this.timer + dt); if (this.timer >= DURATION) lost = true; }
    if (!this.inside && !this.red) this.tell("red");
    this.red = !this.inside;
    // the clock catches up 20 times as fast
    const off = this.timer - this.shown; this.shown = Math.abs(off) > 1 && Math.abs(off) < DURATION / 2 ? this.shown + Math.sign(off) * 20 * dt : this.timer;
    const s = Math.floor(this.shown);
    if (s <= 10 && s !== this.secs && s >= 0) this.tell("beep", 1.2 - s / 30);
    this.secs = s;
    if (lost || this.timer <= 0) {
      this.active = false; this.on = 0; this.timer = 0;
      if (lost) this.tell("lost"); else { this.done = true; this.over = 2; this.boom = false; this.tell("complete"); this.tell("win"); }
      return;
    }
    const steps = TERMINALS[this.name].seq;
    for (let guard = 0; this.at <= this.t && guard < steps.length; guard++) {
      if (this.prev >= 0 && steps[this.prev][0] === 3) this.on &= ~steps[this.prev][1];
      const [act, to, time] = steps[this.cur];
      if (act === 3) this.on |= to;
      this.at += time; this.prev = this.cur;
      if (++this.cur >= steps.length) this.cur = LOOP;
    }
  }
}

// one platform: power for a moment is enough; two seconds later there is a monster, and no other until that one is gone
export class Platform {
  t = -1; mob: unknown = null;
  // returns true when it makes one
  update(dt: number, powered: boolean, alive: boolean): boolean {
    if (this.mob && alive) return false;
    this.mob = null;
    if (this.t < 0) { if (powered) this.t = MAKE_TIME; return false; }
    if ((this.t -= dt) > 0) return false;
    this.t = -1;
    return true;
  }
  get state() { return this.mob ? "made" : this.t >= 0 ? "making" : "off"; }
}
