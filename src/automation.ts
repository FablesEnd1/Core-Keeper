// Conveyor belts, drills and instruments: the rules, kept apart from the drawing so they can be tested.
//
// Directions are the game's variations [data: ConveyorBelt/CrudeDrill/Drill<dir>Entity]: 0 forward (north, up the
// screen), 1 right (east), 2 back (south), 3 left (west).
export const DIRS: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const DIR_NAMES = ["up", "right", "down", "left"];

// ---------- Conveyor belts ----------
// [data: ConveyorBeltForwardEntity: mover moveTime 1, VelocityAffector moveForce (0, -1); decompiled:
// MoverUtilities.CalculateMoveTimer, PugAutomationSystem UpdateEnabledMoveeJob,
// PlayerControllerBurstedUtility.GetAnyVelocityAffectorForce]
export const BELT = {
  moveTime: 1, // seconds a carried item takes from one tile to the next [data: moveTime 1; the unit (seconds) is our reading]
  push: 0.18, // a player standing on one is pushed at 0.18 of walking speed [decompiled]
  fps: 15, // the belt's 4-frame strip [data: SpriteAsset conveyorBelt]
};

// Which of the belt's pictures: "" alone, "_start" (a belt of the same direction ahead), "_end" (one behind), "_middle" (both)
// [decompiled: ConveyorBelt.GetDirectionalVariantHash]
export function beltVariant(dir: number, beltDirAt: (dx: number, dy: number) => number): string {
  const [fx, fy] = DIRS[dir];
  const ahead = beltDirAt(fx, fy) === dir, behind = beltDirAt(-fx, -fy) === dir;
  return ahead && behind ? "_middle" : behind ? "_end" : ahead ? "_start" : "";
}
export const beltFile = (dir: number, variant: string) => `conveyorBelt_${DIR_NAMES[dir]}${variant}.png`;
export const BELT_FILES = DIR_NAMES.flatMap((d) => ["", "_start", "_middle", "_end"].map((v) => `conveyorBelt_${d}${v}.png`));

// The push on a player standing on a belt, in tiles a second per tile a second of walking speed: along the belt, plus a pull
// to its middle line when more than 0.1 tile off it [decompiled: GetAnyVelocityAffectorForce]
export function beltPush(dir: number, x: number, y: number, tx: number, ty: number): [number, number] {
  const [fx, fy] = DIRS[dir];
  let cx = 0, cy = 0;
  if (fx !== 0) cy = ty + 0.5 - y; else cx = tx + 0.5 - x;
  const cl = Math.hypot(cx, cy);
  if (cl > 0.1) { cx /= cl; cy /= cl; } else { cx = 0; cy = 0; }
  const vx = fx + cx, vy = fy + cy, l = Math.hypot(vx, vy) || 1;
  return [(vx / l) * BELT.push, (vy / l) * BELT.push];
}

// An item on a belt goes to the middle of the next tile, or stays in this one's middle if the next is blocked; it moves
// (target - position) / (timer + 1) a step, so it arrives in moveTime [decompiled: UpdateEnabledMoveeJob]
export function beltCarry(x: number, y: number, dir: number, tx: number, ty: number, blocked: boolean, dt: number): [number, number] {
  const [fx, fy] = DIRS[dir];
  const gx = tx + 0.5 + (blocked ? 0 : fx), gy = ty + 0.5 + (blocked ? 0 : fy);
  const dx = gx - x, dy = gy - y, d = Math.hypot(dx, dy);
  const step = dt / BELT.moveTime; // tiles this frame
  if (d <= step) return [gx, gy];
  return [x + (dx / d) * step, y + (dy / d) * step];
}

// ---------- Drills ----------
// [data: DrillForwardEntity: miner damage 60, cooldownTime 1; AttackContinuously damage 24, hitRadius 0.45, attackTime 1,
// cooldownAfterHit 1, requiresElectricity; CrudeDrill: 30 and 12. decompiled: Drill.UpdateVisuals plays its active
// animation only while it has power; its XScaler is mirrored facing left]
export const DRILLS = {
  drill: { mine: 60, hit: 24, every: 1, radius: 0.45, files: "drill" },
  crude: { mine: 30, hit: 12, every: 1, radius: 0.45, files: "drillCrude" },
};
// the picture of a drill facing dir: its sheet and frame count (the side one is mirrored facing left)
export function drillSheet(crude: boolean, dir: number, on: boolean): { file: string; frames: number; flip: boolean } {
  const base = crude ? "drillCrude" : "drill";
  const side = dir === 1 || dir === 3 ? "_side" : dir === 0 ? "_up" : "";
  return { file: `${base}_${on ? "active" : "inactive"}${side}.png`, frames: on ? 3 : 1, flip: dir === 3 };
}
export const DRILL_FILES = ["drill", "drillCrude"].flatMap((b) => ["active", "inactive"].flatMap((s) => ["", "_side", "_up"].map((d) => `${b}_${s}${d}.png`)));

// ---------- Belt splitters ----------
// [data: ConveyorBeltSplitter<dir>Entity: from its own tile to the tiles on both sides along its direction, one at a time
// in turn (enabledMovers 1), a stack is split between them (splitOnMove); moveTime 1]. Its picture for each direction
// [data: SpriteAsset splitter; decompiled: ConveyorBeltSplitter mirrors it facing left]
export const SPLITTER_SHEETS = ["splitter_active_up.png", "splitter_active_side.png", "splitter_active.png", "splitter_active_side2.png"];
// the direction the next thing leaves by, turn about
export const splitDir = (dir: number, turn: number) => (turn % 2 === 0 ? dir : (dir + 2) % 4);

// ---------- Robot arms ----------
// [data: RobotArm<dir>Entity: moveTime and cooldownTime 0.6333; its mover goes from the tile it faces to the one behind it
// (0, -1) -> (0, 1), turned by RotateVectorFromDefaultDownRotation]. It takes one whole stack at a time [decompiled:
// InventoryUtility.SimpleMoveBetweenInventoriesFromAutomatedPickup], puts it down after moveTime, and can take the next one
// cooldownTime later [decompiled: PugAutomationSystem UpdateMoverTimerJob, MoverMoveAndPickupJob].
export const ARM = { move: 0.6333333, cool: 0.6333333 };
// where the claw hangs at each step of a turn (x east, y up, z north) and how far under it the item [data: RobotArm.prefab clawPos, itemYPos]
const CLAW_POS: [number, number, number][] = [[-1.0125, 1.8125, -0.4375], [-0.95, 1.8125, -0.75], [-0.3875, 1.8125, -1.3125], [0, 1.8125, -1.375], [0.3875, 1.8125, -1.3125],
  [0.95, 1.8125, -0.75], [1.0125, 1.8125, -0.4375], [0.95, 1.8125, -0.0625], [0.3875, 1.8125, 0.25], [-0.01, 1.8125, 0.3125]];
const ITEM_Y = [-0.5, -0.5625, -0.625, -0.6875, -0.75, -0.8125];
// the arm's middle: SpriteObject (Arm)'s spot [data]
export const ARM_AT: [number, number] = [0, 1.875 - 0.4375];
type ArmSheet = { file: string; pivot: [number, number]; claw: number[] };
// the arm reaching each way, and turning to each way from the opposite one: sheets, pivots and the claw's step in each
// picture [data: SpriteAsset robotArm_arm: its events clawPos0..9, transitions between opposite ways at 18 pictures a second]
const ARM_IDLE: ArmSheet[] = [
  { file: "robotArm_arm_idleUp.png", pivot: [0.5, 0.58064514], claw: [9] }, { file: "robotArm_arm_idleRight.png", pivot: [0.40625, 0.72727275], claw: [6] },
  { file: "robotArm_arm_idleDown.png", pivot: [0.5, 0.6451613], claw: [3] }, { file: "robotArm_arm_idleLeft.png", pivot: [0.59375, 0.72727275], claw: [0] },
];
const ARM_TURN: ArmSheet[] = [
  { file: "robotArm_arm_rotateUp.png", pivot: [0.40625, 0.58064514], claw: [4, 5, 6, 7, 8] }, { file: "robotArm_arm_rotateRight.png", pivot: [0.5, 0.6451613], claw: [1, 2, 3, 4, 5] },
  { file: "robotArm_arm_rotateDown.png", pivot: [0.40625, 0.58064514], claw: [8, 7, 6, 5, 4] }, { file: "robotArm_arm_rotateLeft.png", pivot: [0.5, 0.6451613], claw: [5, 4, 3, 2, 1] },
];
// The robot farm arm: its arm and grabber are one picture; it takes from either side, turning there first if it has to
// [data: SpriteAsset seedArm_arm, RobotFarmArm.prefab clawPos; decompiled: RobotArm with IsFarmArm]
export const FARM_ARM_AT: [number, number] = [0, 0.4375 - 0.125];
const FARM_CLAW: [number, number][] = [[-1.0125, -0.0625], [-0.95, -0.625], [-0.45, -1.0625], [0, -1.25], [0.575, -1.125], [1.0125, -0.625], [1.0125, -0.125], [1.0125, 0.4375], [0.6375, 0.6875], [0, 0.4375]];
const FARM_IDLE: ArmSheet[] = [
  { file: "seedArm_arm_idleUp.png", pivot: [0.5, 0], claw: [9] }, { file: "seedArm_arm_idleRight.png", pivot: [0, 0.41666666], claw: [6] },
  { file: "seedArm_arm_idleDown.png", pivot: [0.5, 1], claw: [3] }, { file: "seedArm_arm_idleLeft.png", pivot: [1, 0.41666666], claw: [0] },
];
const FARM_TURN: ArmSheet[] = [
  { file: "seedArm_arm_rotateUp.png", pivot: [0.02, 0.514], claw: [4, 5, 6, 7, 8] }, { file: "seedArm_arm_rotateRight.png", pivot: [0.4851, 0.9801], claw: [1, 2, 3, 4, 5] },
  { file: "seedArm_arm_rotateDown.png", pivot: [0.02, 0.514], claw: [8, 7, 6, 5, 4] }, { file: "seedArm_arm_rotateLeft.png", pivot: [0.486, 0.9801], claw: [5, 4, 3, 2, 1] },
];
const FARM_PICK: ArmSheet[] = FARM_IDLE.map((s, i) => ({ ...s, file: `seedArm_armPick_pick${["Up", "Right", "Down", "Left"][i]}.png`, claw: Array(5).fill(s.claw[0]) }));
export type FarmPose = { sheet: ArmSheet; frames: number; frame: number; item: [number, number] | null };
// from: the side it took from; turned: whether it was on the other side then; rest: where it is while empty
export function farmPose(from: number, rest: number, held: boolean, turned: boolean, t: number): FarmPose {
  const play = (sheet: ArmSheet, at: number, after: ArmSheet): FarmPose => {
    const f = Math.floor((t - at) * 18 + 1e-6), on = f < 5, s = on ? sheet : after, c = FARM_CLAW[s.claw[on ? f : 0]];
    // what it holds hangs half a tile under the claw, a tile up [data: clawPos y 1, itemYPos -0.5]
    return { sheet: s, frames: on ? 5 : 1, frame: on ? f : 0, item: held && !(turned && t < 0.3) ? [c[0], 0.5 + c[1]] : null };
  };
  if (!held) return play(FARM_PICK[rest], 0, FARM_IDLE[rest]);
  const to = (from + 2) % 4;
  if (t < 0.3) return turned ? play(FARM_TURN[from], 0, FARM_IDLE[from]) : play(FARM_IDLE[from], -9, FARM_IDLE[from]);
  return t < 0.5 ? play(FARM_PICK[from], 0.3, FARM_IDLE[from]) : play(FARM_TURN[to], 0.5, FARM_IDLE[to]);
}
export const ARM_FILES = [...[...FARM_IDLE, ...FARM_TURN, ...FARM_PICK].map((s) => s.file), "seedArm_emissive.png", ...[...ARM_IDLE, ...ARM_TURN].map((s) => s.file), ...["up", "down", "goUp", "goDown"].flatMap((c) => [`robotArm_claw_${c}.png`, `robotArm_claw_${c}_closed.png`])];
/** The arm's glowing lines, there while it has a filter [decompiled: RobotArm.UpdateFilteringVisuals], and the collector's filter light [data: ItemCollector.prefab SpriteObject_FilterLight: black, glowing this colour] */
export const armGlow = (file: string) => file.replace("robotArm_arm_", "robotArm_arm_emissive_");
export const COLLECTOR_LIGHT = { file: "item_collector_filtering.png", color: 0x031c41, up: 0.125 };
export const FILTER_LIGHTS = [...[...ARM_IDLE, ...ARM_TURN].map((s) => armGlow(s.file)), COLLECTOR_LIGHT.file];
export type ArmPose = { sheet: ArmSheet; frames: number; frame: number; claw: string; clawFrames: number; clawFrame: number; at: [number, number, number]; itemY: number };
// How an arm looks t seconds after it took something (held) or let go of it: the claw goes up (30 pictures a second), after
// 0.2 s the arm turns to the other side, and at 0.5 s the claw goes down, closed while it holds something
// [decompiled: RobotArm.PickupTurnAndDropRoutine, RaiseEmptyTurnBackLowerEmptyRoutine]
export function armPose(dir: number, held: boolean, t: number): ArmPose {
  const from = held ? dir : (dir + 2) % 4, to = (from + 2) % 4;
  const turn = Math.floor((t - 0.2) * 18 + 1e-6);
  const turning = t >= 0.2 && turn < 5, sheet = t < 0.2 ? ARM_IDLE[from] : turning ? ARM_TURN[to] : ARM_IDLE[to], frame = turning ? turn : 0;
  const down = t >= 0.5, step = Math.floor((down ? t - 0.5 : t) * 30 + 1e-6), moving = step < 4;
  const claw = `robotArm_claw_${down ? (moving ? "goDown" : "down") : moving ? "goUp" : "up"}${held ? "_closed" : ""}.png`;
  return { sheet, frames: turning ? 5 : 1, frame, claw, clawFrames: moving ? 4 : 1, clawFrame: moving ? step : 0, at: CLAW_POS[sheet.claw[frame]], itemY: ITEM_Y[down ? (moving ? step + 1 : 5) : moving ? 4 - step : 0] };
}
// Put a stack into slots lo..hi-1: onto the same items first, then into the first empty slot. Returns how many didn't fit
type Held = { id: string; n: number; d?: number; l?: number };
export function stash(slots: (Held | null)[], st: Held, max: number, lo = 0, hi = slots.length): number {
  let n = st.n;
  if (st.d === undefined) for (let i = lo; i < hi && n > 0; i++) {
    const s = slots[i];
    if (s && s.id === st.id && s.d === undefined && s.n < max) { const k = Math.min(n, max - s.n); s.n += k; n -= k; }
  }
  for (let i = lo; i < hi && n > 0; i++) if (!slots[i]) { const k = Math.min(n, max); slots[i] = st.d === undefined ? { id: st.id, n: k } : { id: st.id, n: k, d: st.d }; n -= k; }
  return n;
}

// ---------- Instruments ----------
// [decompiled: PlayInstrumentHandler: 24 keys, C1..B2; the lower 12 play the instrument's noteSound pitched by
// 2^((key + keyOffsetFromC5 - 12 + 6) / 12), the upper 12 its noteSoundOctave by 2^((key + offset - 12 - 6) / 12); the octave
// button moves the keys up 12; a drumkit plays one sound per key. data: Instrument*Entity keyOffsetFromC5 0]
export const INSTRUMENTS: Record<string, { tone: string; offset: number; drum?: boolean }> = {
  InstrumentHarp: { tone: "harp", offset: 0 },
  InstrumentCello: { tone: "cello", offset: 0 },
  InstrumentFlute: { tone: "flute", offset: 0 },
  Ocarina: { tone: "ocarina", offset: 0 },
  InstrumentPiano: { tone: "piano", offset: 0 },
  InstrumentDrumkit: { tone: "drumkit", offset: 0, drum: true },
};
const NOTE_NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"];
// the sound and how fast to play it for a key (0..23)
export function noteSound(inst: { tone: string; offset: number; drum?: boolean }, key: number): { sound: string; rate: number } {
  if (inst.drum) return { sound: `drumkit${NOTE_NAMES[key % 12]}${key < 12 ? 1 : 2}`, rate: 1 };
  const n = key + inst.offset - 12;
  return key < 12 ? { sound: `${inst.tone}Tone`, rate: 2 ** ((n + 6) / 12) } : { sound: `${inst.tone}Tone2`, rate: 2 ** ((n - 6) / 12) };
}
export const INSTRUMENT_SOUNDS: Record<string, string> = Object.fromEntries([
  ...["harp", "cello", "flute", "ocarina", "piano"].flatMap((t) => [[`${t}Tone`, `${t}ToneFs.ogg`], [`${t}Tone2`, `${t}ToneFs2.ogg`]]),
  ...[1, 2].flatMap((o) => NOTE_NAMES.map((n) => [`drumkit${n}${o}`, `drumkit${n}${o}.ogg`])),
]);
// the keyboard: the lower row plays C1..B1 like a piano's white and black keys, the row above C2..B2 [data: Rewired
// Input Manager: C4 to B5]; Shift moves them up an octave
export const NOTE_KEYS = ["z", "s", "x", "d", "c", "v", "g", "b", "h", "n", "j", "m", "q", "2", "w", "3", "e", "r", "5", "t", "6", "y", "7", "u"];
/** The item collector's scan [data: ItemCollector.prefab PickupArea; ItemCollectorScan.mat _BackgroundColor x _BackgroundIntensity,
 *  _BorderColor, _BorderWidth, _SweepColor x _SweepIntensity x _LineIntensity, _TrailLength, _Speed; approximation: how they go together] */
export const SCAN = { size: 5, field: 0x18305a, fieldA: 0.069, line: 0x014d4c, lineA: 0.224, edge: 0.032, sweep: 0x00c6ff, sweepA: 0.07, trail: 0.284, speed: 0.67 };
