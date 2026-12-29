// The trail you leave, and the enemies that follow it [decompiled: PheromoneSystem, FollowPheromoneStateSystem, PheromoneStateRequest,
// SpawnGroupSystem]. Each tile you were on keeps when that was, instead of the game's strength going down by one each tick.

export const SCENT = {
  lasts: 65535 / 20, // s [decompiled: MAX_PHEROMONE_STRENGTH, 20 ticks a second]
  first: 180, every: [180, 360] as const, // s between the moments one may start
  keep: 60, // s in which it takes the trail up again after losing it
  rest: 10, // s it leaves the trail alone after getting stuck or reaching its end
  unseen: 26, // tiles off you before it may start [decompiled: VISIBILITY_DISTANCE_SQ 676]
  call: 15, // tiles round it from which its kin come along
};

// who follows, and its faction [data: FollowPheromoneStateAuthoring and faction on the entity prefabs]; the
// DesertBrute does too, but nothing in the game places one
export const TRACKERS: Record<string, number> = {
  AFPestElectric: 0, redslime: 3, AncientGolem: 12, BigLarva: 1, BigLarvaFromHiveEgg: 1, BombScarab: 15, CavelingAssassin: 19, CavelingBrute: 2,
  Caveling: 2, CavelingGardener: 10, CavelingHunter: 10, CavelingMummy: 9, CavelingScholar: 12, CavelingShaman: 2, CavelingSkirmisher: 2,
  CavelingSpearman: 2, GoldenBombScarab: 15, HiveBigLarva: 1, HiveLarva: 1, HiveLarvaFromBossEgg: 1, InfectedCaveling: 9, larva: 1,
  LavaButterfly: 16, OrbitalTurret: 20, RobotSwarmer: 26, ScarabBossBombScarab: 15, VoidCavelingBrute: 27, VoidCavelingMiner: 27,
  VoidCavelingShaman: 27, VoidLarva: 26, Wingling: 2,
};

// who comes in a group: the kind you must have killed once, its weight, and [kind, least, most] [data: MainAuthoringData SpawnGroupTable]
type Group = { need: string; weight: number; who: [string, number, number][] };
export const GROUPS: Record<number, Group[]> = {
  3: [{ need: "slime", weight: 10, who: [["redslime", 1, 1]] }],
  1: [
    { need: "larva", weight: 10, who: [["larva", 2, 4]] },
    { need: "BigLarva", weight: 10, who: [["larva", 2, 5], ["BigLarva", 1, 1]] },
    { need: "BigLarva", weight: 3, who: [["larva", 2, 5], ["BigLarva", 1, 1]] },
  ],
  2: [
    { need: "Caveling", weight: 10, who: [["Caveling", 1, 3]] },
    { need: "CavelingShaman", weight: 10, who: [["Caveling", 1, 3], ["CavelingShaman", 1, 1]] },
    { need: "CavelingBrute", weight: 5, who: [["Caveling", 2, 3], ["CavelingBrute", 1, 1]] },
  ],
  10: [{ need: "CavelingGardener", weight: 10, who: [["CavelingGardener", 1, 2]] }, { need: "CavelingHunter", weight: 10, who: [["CavelingHunter", 1, 2]] }],
  12: [{ need: "CavelingScholar", weight: 10, who: [["CavelingScholar", 1, 2]] }],
  19: [{ need: "CavelingAssassin", weight: 10, who: [["CavelingAssassin", 1, 3]] }],
};

// one of the groups, or none if you never killed what they need. The weights are added up twice, as the game does (its table
// already holds the sums), so the later groups come more often than their weight says [decompiled: SpawnGroupTableConverter, SpawnGroupSystem]
export const pickGroup = (faction: number, killed: ReadonlySet<string>, rnd: () => number = Math.random): Map<string, number> | undefined => {
  const groups = GROUPS[faction];
  if (!groups) return undefined;
  let run = 0;
  const sums = groups.map((g) => (run += g.weight)), all = sums.reduce((a, b) => a + b, 0);
  const find = (at: number) => { let n = 0; return groups.find((g, i) => { n += sums[i]; return at < n && killed.has(g.need); }); };
  const g = find(Math.floor(rnd() * all)) ?? find(0);
  return g && new Map(g.who.map(([kind, a, b]) => [kind, Math.floor(a + rnd() * (b + 1 - a))]));
};

const ROUND: readonly [number, number][] = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
const keyOf = (x: number, y: number) => `${x},${y}`;

export class Trail {
  now = 0;
  private at = new Map<string, number>(); // tile -> when you were last on it, oldest first
  get size() { return this.at.size; }

  // you, on this tile
  walk(x: number, y: number, dt: number) {
    this.now += dt;
    const k = keyOf(x, y);
    this.at.delete(k); this.at.set(k, this.now);
    for (const [o, t] of this.at) { if (this.now - t < SCENT.lasts) break; this.at.delete(o); }
  }
  // the way to the freshest tile round this one, if that is fresher than this one
  sense(x: number, y: number): [number, number] | undefined {
    let best = this.at.get(keyOf(x, y)) ?? -Infinity, way: [number, number] | undefined;
    for (const [dx, dy] of ROUND) { const t = this.at.get(keyOf(x + dx, y + dy)); if (t !== undefined && t > best) { best = t; way = [dx, dy]; } }
    return way;
  }
  // the same if it can go there: not into something, nor between two things that touch at their corners
  step(x: number, y: number, blocked: (x: number, y: number) => boolean): [number, number] | undefined {
    const w = this.sense(x, y);
    if (!w || blocked(x + w[0], y + w[1])) return undefined;
    if (w[0] && w[1] && blocked(x + w[0], y) && blocked(x, y + w[1])) return undefined;
    return w;
  }
  // it got stuck here: the tile it wanted to go to no longer smells
  lose(x: number, y: number) { const w = this.sense(x, y); if (w) this.at.delete(keyOf(x + w[0], y + w[1])); }

  save(): number[] { return [...this.at].flatMap(([k, t]) => [...k.split(",").map(Number), Math.round((this.now - t) * 10) / 10]); }
  load(s: readonly number[]) {
    this.at.clear(); this.now = SCENT.lasts;
    for (let i = 0; i + 2 < s.length; i += 3) if (s[i + 2] < SCENT.lasts) this.at.set(keyOf(s[i], s[i + 1]), this.now - s[i + 2]);
  }
}
