// Animals on a leash or in a cage, and the training dummy
// Leash and cage reach a ball 1 tile round the point 1 tile ahead, nearest first [decompiled: PlayerState.Casting ThrowLeash /
// CageCattle]; a leashed animal lets go past 10 tiles, or when you hold something else, ride or die [decompiled: LeashedUpdateSystem].
// It keeps 0.9 tiles away [data: CowEntity maxDistanceToKeep]
/** What a caged animal keeps [decompiled: EntityUtility.DropCattleInCage: its name, its meals and whether it may breed]. */
export type CageCard = { called?: string; meals?: number; noBreed?: boolean };
/** By the number its item carries (its d). */
export const cageCards = new Map<number, CageCard>();
/** Makes the card, if there is anything to keep: the number for the item. */
export function cageUp(l: CageCard, roll = Math.random): number | undefined {
  if (!l.called && !l.meals && !l.noBreed) return undefined;
  const d = 1 + Math.floor(roll() * 2 ** 40);
  cageCards.set(d, { ...(l.called ? { called: l.called } : {}), ...(l.meals ? { meals: l.meals } : {}), ...(l.noBreed ? { noBreed: true } : {}) });
  return d;
}
export const cagesOf = (list: ({ d?: number } | null | undefined)[]) => list.flatMap((s): [number, CageCard][] => { const c = s?.d ? cageCards.get(s.d) : undefined; return c ? [[s!.d!, c]] : []; });
export const LEASH = { item: "leash", cage: "cattlecage", ahead: 1, reach: 1, far: 10, keep: 0.9, color: 0x50080b, width: 1.5 }; // colour, width [data: Leash.prefab leashLine]
export const isCattle = (oid: number | undefined) => oid !== undefined && oid >= 1300 && oid <= 1314 && oid !== 1301; // (1301 is the feeding tray)
// the nearest animal the leash or cage reaches; positions in tiles, (ax, ay) the way you aim
export function reachAnimal<T extends { x: number; y: number }>(list: T[], px: number, py: number, ax: number, ay: number, radius = 0.375): T | null {
  const d = Math.hypot(ax, ay) || 1, ux = ax / d, uy = ay / d;
  let best: T | null = null, bd = Infinity;
  for (const l of list) {
    if (Math.hypot(l.x - px - ux * LEASH.ahead, l.y - py - uy * LEASH.ahead) > LEASH.reach + radius) continue;
    const q = Math.hypot(l.x - px - ux * 0.5, l.y - py - uy * 0.5);
    if (q < bd) { bd = q; best = l; }
  }
  return best;
}
// The training dummy: takes any number of hits, and 3 s after the last one says how much damage that was a second
// [data: TrainingDummyAuthoring displayDPSAfterSecondsNotTakenDamage 3; decompiled: DisplayDPSSystem: total / (time from the first hit
// to the last + 1 s)]. Its stick swings when struck [data: TrainingDummy.prefab tempStickMoveCurve, degrees by seconds]
export const DUMMY = { item: "trainingdummy", files: ["trainingDummyBase.png", "trainingDummy.png"], up: [-0.0625, -0.125], wait: 3 };
const SWING: [number, number][] = [[0, 0], [0.049, 20], [0.101, -17.4], [0.169, 15.2], [0.258, -12.4], [0.334, 10], [0.42, -7.3], [0.52, 5], [0.62, -2.5], [0.72, 0]]; // (the last one: guess)
export const dummySwing = (t: number) => {
  for (let i = 1; i < SWING.length; i++) if (t < SWING[i][0]) {
    const [t0, a] = SWING[i - 1], [t1, b] = SWING[i], k = (t - t0) / (t1 - t0);
    return a + (b - a) * k * k * (3 - 2 * k);
  }
  return 0;
};
export type Dummy = { x: number; y: number; first: number; last: number; sum: number; swing: number; sign: number };
export const newDummy = (x: number, y: number): Dummy => ({ x, y, first: -1, last: -1, sum: 0, swing: 9, sign: 1 });
export function dummyHit(d: Dummy, dmg: number, now: number, rnd = Math.random) {
  if (d.first < 0) d.first = now;
  d.last = now;
  d.sum += dmg;
  d.swing = 0;
  d.sign = (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.5);
}
// what it has to say, once you have stopped
export function dummyDps(d: Dummy, now: number): number | null {
  if (d.last < 0 || now - d.last < DUMMY.wait) return null;
  const v = Math.round(d.sum / (d.last - d.first + 1));
  d.first = d.last = -1;
  d.sum = 0;
  return v;
}// What each animal eats and gives. Food: 1 = plants (ObjectCategoryTag CattlePlantFood), 2 = critters, 3 = kelp. A grown one holds 4
// food and turns 2 into its goods when you ask; two full ones of a kind with 30 meals behind them each have a baby when within 2 tiles,
// and that grows up after 8 meals [data: each *Entity's EatStateAuthoring, CraftingAuthoring entityAmountToConsume 2,
// BreedStateAuthoring, EvolveStateAuthoring; decompiled: EatStateRequest / System, BreedStateRequest / System, EvolveStateRequest]
export type CattleInfo = { eats: 1 | 2 | 3; post: number; gives?: number; baby?: number; adult?: number };
export const CATTLE: Record<number, CattleInfo> = {
  1300: { eats: 1, post: 1.65, gives: 7900, baby: 1304 }, 1304: { eats: 1, post: 1.65, adult: 1300 },
  1302: { eats: 1, post: 1.27, gives: 1641, baby: 1305 }, 1305: { eats: 1, post: 1.27, adult: 1302 },
  1303: { eats: 2, post: 0.21, gives: 1642, baby: 1306 }, 1306: { eats: 2, post: 0.21, adult: 1303 },
  1307: { eats: 3, post: 1.65, gives: 9617, baby: 1308 }, 1308: { eats: 3, post: 1.65, adult: 1307 },
  1309: { eats: 2, post: 1.65, gives: 7902, baby: 1310 }, 1310: { eats: 2, post: 1.65, adult: 1309 },
  // the Drohmble (blasting dung) and the Orex (truffles)
  1311: { eats: 1, post: 1.65, gives: 1651, baby: 1312 }, 1312: { eats: 1, post: 1.65, adult: 1311 },
  1313: { eats: 2, post: 0.21, gives: 7903, baby: 1314 }, 1314: { eats: 2, post: 0.21, adult: 1313 },
};
// (a baby holds 1 food; how it gets hungry again wasn't found: guess, a minute)
export const HERD = { full: 4, babyFull: 1, cost: 2, meals: 30, grow: 8, breed: 2, see: 8, eat: 1, before: 1, bite: 0.55, babyHungry: 60 };
export const PLANT_FOOD = [8024, 8105, 8009, 8102, 8012, 8103, 5773, 8006, 8101, 8033, 8108, 8003, 8100, 8039, 8110, 5643, 5500, 8027, 8106, 8030, 8107, 8015, 8104, 8036, 8109];
export const KELP_FOOD = [5135, 9619, 5173, 5169, 5042, 5070, 5072, 5060, 5073, 5613, 5071];
export const fullAt = (oid: number) => (CATTLE[oid]?.adult ? HERD.babyFull : HERD.full);
// it goes looking for food when less than half full, but eats what is beside it until it is full [decompiled: ChaseStateRequest]
// what its window says [decompiled: CattleUI.UpdateStatusText; data: CattleStatus/* texts]
export function moodOf(oid: number, food: number, name = ""): string {
  const who = name || (CATTLE[oid]?.adult ? "The young animal" : "The animal"), wants = { 1: "crops", 2: "small insects", 3: "kelp" }[CATTLE[oid].eats];
  if (food >= fullAt(oid)) return CATTLE[oid].adult ? `${who} is very happy and full.` : `${who} is very happy, full and producing.`;
  if (food <= 1) return `${CATTLE[oid].adult && !name ? "The animal" : who} is hungry for ${wants}.`;
  return CATTLE[oid].adult ? `${who} is happy and fairly full.` : `${who} is happy, fairly full and producing.`;
}
export const looksForFood = (oid: number, food: number) => food < Math.ceil(fullAt(oid) / 2);
export const readyToBreed = (oid: number, food: number, meals: number) => !!CATTLE[oid]?.baby && food >= HERD.full && meals >= HERD.meals;
// Riding. A saddle turns a grown animal into its mount; you ride at walking speed x 1.3 (the animal) x 0.95 (the plain saddle) and
// spend no food [data: *MountEntity MountAuthoring speedMultiplier, SaddleEntity mountSpeedMultiplier; decompiled: Casting.SaddleCattle,
// PlayerVelocityCalculationSystem, MountRiding]. Its own window tells it what to do
// while nobody rides it: stay (how it starts), follow you, or roam [decompiled: MountUI, MountCommandStateCD; data: *MountEntity ChaseState
// chaseAtDistance 12, distance kept 0.9, IdleWhenNearbyPlayer 3]
export type Order = "off" | "stay" | "follow";
export const nextOrder = (o: Order | undefined): Order => (o === "off" ? "stay" : o === "follow" ? "off" : "follow");
export const FOLLOW = { see: 12, near: 3, keep: 0.9 };
/** Does it walk after you? It sets off beyond `near` and stops `keep` tiles from you. */
export const follows = (dist: number, going: boolean) => dist <= FOLLOW.see && dist > (going ? FOLLOW.keep : FOLLOW.near);
// Riding, continued
export const SADDLE = "saddle", RACING_SADDLE = "improvedsaddle";
export const MOUNT_OF: Record<number, number> = { 1300: 3750, 1302: 3751, 1303: 3752, 1307: 3753, 1309: 3754, 1311: 3755, 1313: 3756 };
export const HONKS: Record<number, string> = { 3750: "cowMountHonkSfx", 3751: "goatMountHonkSfx", 3752: "rolyPolyMountHonkSfx", 3753: "turtleMountHonkSfx", 3754: "dodoMountHonkSfx", 3755: "camelMountHonkSfx", 3756: "raptorMountHonkSfx" };
export const RIDE = { animal: 1.3, saddle: 0.95, racing: 1.1, up: 22 }; // [data: ImprovedSaddleEntity mountSpeedMultiplier 1.1]
// the seat: a point in the saddle's picture, 5/16 of a tile higher, on sprites that sit 1/16 up; it takes the
// place of the body's usual 11 px [decompiled: Cattle.GetSitPositionOffsetFromFacingDirection, PlayerController.SetAnimSROffset; data: SaddleSprite local y 0.0625]
export const seatLift = (seatY: number, pivotY: number, h: number) => (seatY - pivotY) * h + 5 + 1;
// front to back for each way it faces [decompiled: Cattle.UpdateSpriteObjectsOrientation]; small steps, so other things still sort by place
type Way = "down" | "side" | "up";
const ORDER: Record<Way, string[]> = {
  down: ["Tail", "Body", "Saddle", "Rider", "BackHorn", "Head"],
  up: ["Body", "BackHorn", "Head", "Saddle", "Rider", "Tail"],
  side: ["Body", "Tail", "BackHorn", "Saddle", "Rider", "Head"],
};
const rank = (part: string, way: Way) => (ORDER[way].indexOf(part) - ORDER[way].indexOf("Body")) * 0.002;
export const partRank = (sprite: string, way: Way) => rank(ORDER.down.find((p) => sprite.endsWith(p)) ?? "Head", way);
export const riderRank = (way: Way) => rank("Rider", way);