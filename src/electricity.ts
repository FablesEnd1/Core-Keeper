// Electricity, ported from the game [decompiled: Pug.Automation PugElectricitySystem (BFSJob,
// DelayCircuitJob, LogicCircuitJob), PugElectricityInstantiateSystem, ElectricityCD].
// Every electrical thing is a connection at a tile. Sources (generator, lever, pressure plate, sensors,
// delay circuits) send their energy out; each step along connections loses 1; a connection keeps the
// most energy that reached it from each side, and powers what's there when that is more than 1.
// Directions are the game's: 0 east, 1 north, 2 south, 3 west (north = +z = up the screen); 3 - d is
// the opposite side.

export const E = 1, N = 2, S = 4, W = 8, ALL = 15; // ElectricityDirectionMask
export const DIRS: [number, number][] = [[1, 0], [0, 1], [0, -1], [-1, 0]]; // game (x, z) steps
const OPP = [W, S, N, E]; // OppositeDirMask
// CircuitConnectionMode
export const NONE = 0, BY_DIR = 1, CROSS = 2, T = 4, L = 8, I = 16;

export type Conn = {
  mode: number; // NONE: power stops here; BY_DIR: passes on along dir
  dir: number; // output directions (ALL, or one side for directional circuits)
  variation: number; // picks the row of the cross / T / L / I table
  source: number; // energy it sends (0: not a source now)
  circuit: number; // 1 delay, 2 logic (condition)
  amount: number[]; // energy that reached it, per direction of travel
  from: number[]; // the energy of the source that sent it, per direction
};
export const newConn = (c: Partial<Conn>): Conn => ({ mode: NONE, dir: ALL, variation: 0, source: 0, circuit: 0, ...c, amount: [0, 0, 0, 0], from: [0, 0, 0, 0] });
export const amountOf = (c: Conn) => Math.max(...c.amount);
export const powered = (c: Conn) => amountOf(c) > 1; // ElectricityCD.hasEnoughElectricityToPowerStuff

// [decompiled: PugElectricitySystem OnCreate] where power leaves a cross / T / L / I piece, per
// variation and direction of travel
const m = (s: string) => s.split(" ").map((w) => ({ E, N, S, W, "-": 0 })[w as "E"] ?? w.split("|").reduce((a, k) => a | ({ E, N, S, W } as Record<string, number>)[k], 0));
const CROSS_MAP = m("E N S W S W E N N E W S");
const T_MAP = m("E|S E|W - S|W N|S N|W S|W - E|N - E|W N|W - E|N E|S N|S");
const L_MAP = m("S W - - N - W - - - E N - E - S");
const I_MAP = m("- N S - E - - W");
const dirFromMode = (c: Conn, from: number) => {
  if (c.dir !== ALL) return c.dir;
  const v = c.variation * 4 + from;
  return c.mode === CROSS ? CROSS_MAP[v] ?? 0 : c.mode === T ? T_MAP[v] ?? 0 : c.mode === L ? L_MAP[v] ?? 0 : c.mode === I ? I_MAP[v] ?? 0 : c.dir;
};
const blockedIn = (c: Conn, d: number) => (c.mode & (T | L | I)) !== 0 && dirFromMode(c, d) === 0;
// a directional piece takes no power from the side it sends power out of
const outputFacing = (dir: number, d: number) => dir !== ALL && (dir & OPP[d]) !== 0;

const key = (x: number, z: number) => `${x},${z}`;

// One update: delay and logic circuits read the last update's power, then the power is spread again
// from every source. (The game spreads only from sources near a change; spreading from all of them
// gives the same largest amounts.)
// `delays`: whether the delay circuits step now; the game steps them all together once a second, everything else every tick
// [decompiled: PugElectricitySystem.OnUpdate, _delayCircuitClockTicks = SimulationTickRate]
export const DELAY_CLOCK = 1;
export function update(conns: Map<string, Conn>, delays = true) {
  for (const c of conns.values()) {
    // [decompiled: DelayCircuitJob] a delay sends on one less than it received
    if (c.circuit === 1 && delays) c.source = Math.max(0, amountOf(c) - 1);
    // [decompiled: LogicCircuitJob] passes power on only while exactly two of its sides are powered
    // (a side with 1 left counts only if its source sends just 1)
    if (c.circuit === 2) {
      let n = 0;
      for (let i = 0; i < 4; i++) {
        if (c.amount[i] <= 0 || outputFacing(c.dir, i)) continue;
        if (c.amount[i] === 1 && c.from[i] !== 1) continue;
        n++;
      }
      c.mode = n === 2 ? BY_DIR : NONE;
    }
  }
  for (const c of conns.values()) { c.amount = [0, 0, 0, 0]; c.from = [0, 0, 0, 0]; }
  for (const [k, src] of conns) {
    if (src.source <= 0) continue;
    const [x, z] = k.split(",").map(Number);
    const visited = new Set<string>();
    const q: [number, number, number, number][] = [];
    for (let d = 0; d < 4; d++) {
      const nx = x + DIRS[d][0], nz = z + DIRS[d][1];
      visited.add(`${nx},${nz},${d}`);
      const n = conns.get(key(nx, nz));
      if ((src.dir & (1 << d)) && n && !outputFacing(n.dir, d) && !blockedIn(n, d)) {
        q.push([nx, nz, d, src.source]);
        visited.add(`${x},${z},${3 - d}`);
      }
    }
    while (q.length) {
      const [px, pz, d, e] = q.shift()!;
      const c = conns.get(key(px, pz))!;
      if (c.amount[d] < e) { c.amount[d] = e; c.from[d] = src.source; }
      if (c.mode === NONE || e <= 1) continue;
      const out = dirFromMode(c, d);
      for (let l = 0; l < 4; l++) {
        if (!(out & (1 << l))) continue;
        const nx = px + DIRS[l][0], nz = pz + DIRS[l][1], vk = `${nx},${nz},${l}`;
        if (visited.has(vk)) continue;
        const n = conns.get(key(nx, nz));
        if (n) {
          if (!outputFacing(n.dir, l) && !blockedIn(n, l)) {
            visited.add(vk);
            visited.add(`${px},${pz},${3 - l}`);
            q.push([nx, nz, l, e - 1]);
          }
        } else visited.add(vk);
      }
    }
  }
}

// a prop's data -> its connection [decompiled: PugElectricityInstantiateSystem]: things that don't
// block pass power on (BY_DIR), cross / I pieces use their mode; a direction (x east, y north) gives
// one output side
export function connFor(e: { source: number; blocks: boolean; circuit: number; mode: number; dir: [number, number] }, variation = 0): Conn {
  const [dx, dz] = e.dir;
  const dir = dx > 0 ? E : dx < 0 ? W : dz > 0 ? N : dz < 0 ? S : ALL;
  let mode = e.blocks ? NONE : BY_DIR;
  if (e.mode !== NONE && e.mode !== BY_DIR) mode = e.mode;
  // sources that switch (lever, plate, sensors) start off; the game sets their energy as they trigger
  return newConn({ mode, dir, variation, circuit: e.circuit, source: 0 });
}
