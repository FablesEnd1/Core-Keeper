// ---------- Save files: the game's five folders, one IndexedDB key per file ----------
//   saves/<char>.json              the character: look, type, equipment, inventory, stats, skills
//   worlds/<world>.world.gzip      the world itself, gzipped
//   worldinfos/<world>.worldinfo   what the world menu shows (it never opens the .world.gzip)
//   worldgenparams/<world>.json    the 8 generation settings
//   maps/<char>/<world>.mapparts.gzip   a character's map of a world, made on the first visit
// [decompiled: SaveManager, FilesystemManager.FileID Save / WorldSave / WorldInfo / WorldGenerationParameters / MapParts]
import { type Look, normalizeLook } from "./character";
import { ITEM_FROM_OBJECT, ITEM_OBJECT, SKILL_CURVE, WORLDS_KEY, BASE_MAX_HP, START_FOOD } from "./config";
import { type SaveData, dbGet, dbKeys, dbWrite } from "./db";
import { ROLE_PERKS } from "./menuData";

// Characters 0-29 are for ordinary worlds, 30-59 for creative ones; worlds 0-29
// [decompiled: SaveManager numberCharacters, creativeCharacterStartIndex, numberWorlds]
export const SLOTS = 30, CREATIVE_START = 30;
export const isCreativeCharacter = (index: number) => index >= CREATIVE_START && index < CREATIVE_START + SLOTS;

// [decompiled: WorldMode]
export const MODE_NORMAL = 0, MODE_HARD = 1, MODE_CREATIVE = 2, MODE_CASUAL = 4;
// [decompiled: CharacterType, in its order]
export const CHARACTER_TYPES = ["standard", "hardcore", "casual"] as const;
export type CharacterType = (typeof CHARACTER_TYPES)[number];
import type { PetCard } from "./pets";
export type Stack = { id: string; n: number; d?: number; l?: number; k?: 1 }; // k: locked (see bagClick)

export type CharacterFile = {
  version: 1;
  guid: string;
  name: string;
  type: CharacterType;
  icon: Look; // the character's look: the menu draws it as the slot's icon
  role: number;
  // the first 50 slots and the 10 equipment slots; no inventory = nothing stored yet (an old save)
  inventory?: (Stack | null)[];
  equipment?: (Stack | null)[];
  vanity?: (Stack | null)[]; // helmet, chest piece and trousers shown instead of the worn ones; n -1: that slot shows nothing
  pouches?: (Stack | null)[]; // the 4 pouch slots, then 10 slots for what is in each
  cages?: [number, import("./livestock").CageCard][]; // and of the caged animals (see livestock.ts)
  pets?: [number, PetCard][]; // the cards of the pets among those (see pets.ts), by the number the item carries
  stats: { hp: number; maxHealth: number; hunger: number; water?: number; water2?: number; lasting?: Record<string, number>; conds?: Lasting[]; souls?: string[]; soulsOff?: string[]; ended?: boolean }; // ended: has seen the ending; lasting: foods that raised your health for good; conds: what you ate that still works
  skills: Record<string, number>;
  talents?: Record<string, number[]>; // points put into each skill's talents
  souls: string[];
  seen?: string[];
  visits?: number; // worlds entered so far, 0: never [the game's serverConnectCount]; missing in older saves, which have
  hints?: number[]; // the first hints already done [the game's completedTutorials]
  created: number;
  played: number;
};
export type WorldInfoFile = {
  version: 1;
  name: string;
  guid: string;
  seedString: string;
  seed: number;
  activatedCrystals: string[]; // boss statues switched on, by the game's crystal names
  creationDate: number;
  iconIndex: number;
  mode: 0 | 1 | 2; // 0 normal and casual, 1 hard, 2 creative
  worldMode: number; // the full WorldMode, so casual can be told from normal
  worldGenerationType: "Classic" | "FullRelease" | "Creative"; // [decompiled: WorldGenerationType]
  contentBundles: string[];
  bundlesOff?: string[]; // those switched off when the world was made (worlds from before this have none: their places are there)
  played: number;
  rooms?: number; // which of our rooms' later objects it has (1: the scepter's speaker; 2: the race tracks' karts and a shell; 3: Glurch's own arena); worlds from before them stay as they were
};
// the generation settings in order [decompiled: WorldGenerationSettingType; levels 0-4:
// WorldGenerationSettingLevel Off, Low, Normal, High, Extreme]
export const PARAM_NAMES = ["Chaos", "OreDensity", "Tunnels", "Chambers", "Rivers", "Lakes", "Pits", "CeilingHoles"] as const;
export type WorldParamsFile = Partial<Record<(typeof PARAM_NAMES)[number], number>>;

export type Character = CharacterFile & { index: number };
export type World = WorldInfoFile & { index: number };

export const charKey = (c: number) => `saves/${c}.json`;
export const worldKey = (w: number) => `worlds/${w}.world.gzip`;
export const infoKey = (w: number) => `worldinfos/${w}.worldinfo`;
export const paramsKey = (w: number) => `worldgenparams/${w}.json`;
export const mapKey = (c: number, w: number) => `maps/${c}/${w}.mapparts.gzip`;

// ---------- gzip ----------
// Typed arrays (the chunks) go into the JSON as base64
const toB64 = (u: Uint8Array) => {
  let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toText = (v: unknown) =>
  JSON.stringify(v, (_k, x) =>
    x instanceof Uint16Array ? { $u16: toB64(new Uint8Array(x.buffer, x.byteOffset, x.byteLength)) } : x instanceof Uint8Array ? { $u8: toB64(x) } : x);
const fromText = (s: string) =>
  JSON.parse(s, (_k, x) => (typeof x?.$u16 === "string" ? new Uint16Array(fromB64(x.$u16).buffer) : typeof x?.$u8 === "string" ? fromB64(x.$u8) : x));

const pipe = async (bytes: Uint8Array, through: GenericTransformStream) =>
  new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(through as any)).arrayBuffer());
export const packGzip = (v: unknown) => pipe(new TextEncoder().encode(toText(v)), new CompressionStream("gzip"));
export const unpackGzip = async (b: Uint8Array) => fromText(new TextDecoder().decode(await pipe(b, new DecompressionStream("gzip"))));

// The same file without compression, made at once: a closing page can't wait for the compressor.
// A gzip file may hold plain "stored" blocks, so it reads back like any other.
let crcTable: Uint32Array | null = null;
const crc32 = (data: Uint8Array) => {
  crcTable ??= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  let crc = 0xffffffff;
  for (const b of data) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
  return crc;
};
// a world's number from its seed text, digits too: Animator.StringToHash, a CRC-32 of the text [decompiled: SetServerDefaultsSystem;
// checked against the path hashes Unity wrote in the export's animations]
export const seedFromText = (text: string) => ~crc32(new TextEncoder().encode(text)) | 0;
// the seed a world gets when none is typed: 12 digits [decompiled: PugRandom.GenerateWorldSeed]
export const randomSeedText = () => String(Math.floor(Math.random() * 899999999999) + 100000000000);
export function packStored(v: unknown): Uint8Array {
  const data = new TextEncoder().encode(toText(v));
  const crc = crc32(data);
  const blocks = Math.max(1, Math.ceil(data.length / 65535));
  const out = new Uint8Array(10 + blocks * 5 + data.length + 8);
  const view = new DataView(out.buffer);
  out.set([0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 255]);
  let o = 10;
  for (let i = 0; i < blocks; i++) {
    const part = data.subarray(i * 65535, (i + 1) * 65535);
    out[o] = i === blocks - 1 ? 1 : 0;
    view.setUint16(o + 1, part.length, true);
    view.setUint16(o + 3, ~part.length & 0xffff, true);
    out.set(part, o + 5);
    o += 5 + part.length;
  }
  view.setUint32(o, (crc ^ 0xffffffff) >>> 0, true);
  view.setUint32(o + 4, data.length >>> 0, true);
  return out;
}

// ---------- Making new files ----------
export const newGuid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// XP for a skill level [decompiled: SkillExtensions.GetSkillFromLevel: rounded, then raised until
// the level is really reached]. base / mul of the skills the rest of the edition doesn't use yet
// [decompiled: SkillExtensions]
const CURVES: Record<string, { base: number; mul: number }> = {
  ...SKILL_CURVE,
  range: { base: 30, mul: 1.02983 }, gardening: { base: 8, mul: 1.033 }, fishing: { base: 5, mul: 1.0193 },
  cooking: { base: 5, mul: 1.03706 }, magic: { base: 30, mul: 1.02983 }, summoning: { base: 30, mul: 1.0464 }, explosives: { base: 10, mul: 1.0128 },
};
export function xpForLevel(skill: string, level: number): number {
  const { base, mul } = CURVES[skill];
  const levelOf = (xp: number) => Math.floor(Math.log(1 - (xp * (1 - mul)) / base) / Math.log(mul));
  let xp = Math.round((base * (1 - mul ** level)) / (1 - mul));
  while (levelOf(xp) < level) xp++;
  return xp;
}

// A new character with its background's perks: the skill at level 3, and the items from the second
// slot on [decompiled: PlayerController, first time on any server: SetSkillLevel(starterSkill, 3),
// CreateItem from index 1; role perks: RolePerksTable.asset, see menuData.ts]
export function newCharacter(name: string, type: CharacterType, look: Look, role: number, creative = false): CharacterFile {
  const now = Date.now();
  const perks = ROLE_PERKS[role];
  const inventory: (Stack | null)[] = Array(INV_SLOTS).fill(null);
  // a creative character also wears an Orb Lantern [decompiled: PlayerController, lanternInventoryHandler]
  const equipment: (Stack | null)[] = Array(EQUIP_SLOTS).fill(null);
  if (creative) equipment[LANTERN_SLOT] = { id: ITEM_FROM_OBJECT.OrbLantern, n: 1 };
  perks?.items.forEach(([object, n], i) => { inventory[i + 1] = { id: ITEM_FROM_OBJECT[object] ?? object.toLowerCase(), n }; });
  if (name === "Greggy") inventory[(perks?.items.length ?? 0) + 1] = { id: ITEM_FROM_OBJECT.WallDirtBlock, n: 10 }; // [decompiled: the same place]
  return {
    version: 1, guid: newGuid(), name, type, icon: normalizeLook(look), role, inventory, equipment,
    stats: { hp: BASE_MAX_HP, maxHealth: BASE_MAX_HP, hunger: START_FOOD },
    skills: { mining: 0, melee: 0, ...(perks?.skill ? { [perks.skill]: xpForLevel(perks.skill, 3) } : {}) },
    souls: [], visits: 0, created: now, played: now,
  };
}
export const INV_SLOTS = 50, EQUIP_SLOTS = 10, LANTERN_SLOT = 7; // game.ts EQUIP_FIRST, EQUIP_COUNT

export function newWorldInfo(o: { name: string; seed: number; seedString: string; worldMode: number; iconIndex: number; contentBundles: string[]; bundlesOff?: string[] }): WorldInfoFile {
  const now = Date.now();
  const creative = o.worldMode === MODE_CREATIVE;
  return {
    version: 1, name: o.name, guid: newGuid(), seedString: o.seedString, seed: o.seed, activatedCrystals: [], creationDate: now, iconIndex: o.iconIndex,
    mode: creative ? 2 : o.worldMode === MODE_HARD ? 1 : 0, worldMode: o.worldMode,
    worldGenerationType: creative ? "Creative" : "FullRelease", contentBundles: creative ? [] : o.contentBundles, played: now, rooms: 3, ...(o.bundlesOff?.length && !creative ? { bundlesOff: o.bundlesOff } : {}),
  };
}

// ---------- Lists for the menu ----------
async function readList<T>(re: RegExp): Promise<(T & { index: number })[]> {
  const out: (T & { index: number })[] = [];
  for (const k of await dbKeys()) {
    const m = re.exec(k);
    if (!m) continue;
    try { out.push({ ...JSON.parse(await dbGet(k)), index: Number(m[1]) }); } catch (err) { console.warn("Could not read", k, err); }
  }
  return out.sort((a, b) => a.index - b.index);
}
export const loadCharacters = () => readList<CharacterFile>(/^saves\/(\d+)\.json$/);
export const loadWorlds = () => readList<WorldInfoFile>(/^worldinfos\/(\d+)\.worldinfo$/);
const fileText = <T extends { index: number }>({ index: _i, ...file }: T) => JSON.stringify(file);
export const saveCharacter = (c: Character) => dbWrite({ [charKey(c.index)]: fileText(c) });
export const saveWorldInfo = (w: World) => dbWrite({ [infoKey(w.index)]: fileText(w) });
export const createWorld = (w: World, params: WorldParamsFile) => dbWrite({ [infoKey(w.index)]: fileText(w), [paramsKey(w.index)]: JSON.stringify(params) });
export const loadParams = async (w: number): Promise<WorldParamsFile> => { const s = await dbGet(paramsKey(w)); return s ? JSON.parse(s) : {}; };
// Removing a character takes its maps along [decompiled: SaveManager.RemoveCharacter]; removing a
// world takes every character's map of it, so a new world in the slot starts unexplored
export const removeCharacter = async (c: number) =>
  dbWrite({}, [charKey(c), ...(await dbKeys()).filter((k) => k.startsWith(`maps/${c}/`))]);
export const removeWorld = async (w: number) =>
  dbWrite({}, [worldKey(w), infoKey(w), paramsKey(w), ...(await dbKeys()).filter((k) => /^maps\/\d+\//.test(k) && k.endsWith(`/${w}.mapparts.gzip`))]);

// ---------- The running game ----------
let character: Character | null = null, world: World | null = null;
export function openSaves(c: Character, w: World) { character = c; world = w; dead = false; }
// A hardcore character's death: its file and maps go, and later saves only write the world
// [decompiled: SaveManager.PermaKillCharacter]
let dead = false;
export function permaKill(): Promise<void> {
  dead = true;
  const c = character!.index;
  queue = queue.then(() => removeCharacter(c)).catch((err) => console.warn("Could not remove the character:", err));
  return queue;
}
export async function readGame(): Promise<{ character: Character; data?: SaveData; map?: string[] }> {
  const [data, map] = await Promise.all([dbGet(worldKey(world!.index)), dbGet(mapKey(character!.index, world!.index))]);
  // the map file is made on the first visit
  if (!map) await dbWrite({ [mapKey(character!.index, world!.index)]: packStored([]) });
  return { character: character!, data: data && (await unpackGzip(data)), map: map && (await unpackGzip(map)) };
}
export type Lasting = [string, number, number, string?]; // a timed condition: which, how much, seconds left, its colour
export type GameState = { cages?: [number, import("./livestock").CageCard][]; ended?: boolean; souls?: string[]; soulsOff?: string[]; slots: (Stack | null)[]; skills: Record<string, number>; talents?: Record<string, number[]>; hp: number; maxHealth: number; hunger: number; seen: string[]; water?: number; water2?: number; lasting?: Record<string, number>; conds?: Lasting[]; pets?: [number, PetCard][]; data: SaveData; map: string[] };
// Write the character, the world, its info and the map together. Saves run one after another; with
// `now` (the page is closing) the files are made and handed over at once.
let queue: Promise<void> = Promise.resolve();
let closed = false, newest = 0; // newest: so a slower, older save never lands on top of a newer one
export function writeGame(s: GameState, now = false): Promise<void> {
  if (!character || !world || closed) return Promise.resolve();
  const c = character, w = world;
  Object.assign(c, {
    inventory: s.slots.slice(0, INV_SLOTS), equipment: s.slots.slice(INV_SLOTS, INV_SLOTS + EQUIP_SLOTS), pouches: s.slots.slice(INV_SLOTS + EQUIP_SLOTS), pets: s.pets, cages: s.cages,
    stats: { hp: s.hp, maxHealth: s.maxHealth, hunger: s.hunger, water: s.water, water2: s.water2, lasting: s.lasting, conds: s.conds, souls: s.souls, soulsOff: s.soulsOff, ended: s.ended }, skills: { ...s.skills }, talents: s.talents, seen: s.seen, played: Date.now(),
  });
  w.activatedCrystals = (s.data.statueCrystals ?? []).map((id) => ITEM_OBJECT[id] ?? id);
  w.played = Date.now();
  const small = { ...(dead ? {} : { [charKey(c.index)]: fileText(c) }), [infoKey(w.index)]: fileText(w) };
  const gone = dead;
  const wk = worldKey(w.index), mk = mapKey(c.index, w.index);
  const id = ++newest;
  if (now) return dbWrite({ ...small, [wk]: packStored(s.data), ...(gone ? {} : { [mk]: packStored(s.map) }) });
  queue = queue.then(async () => {
    const [d, m] = await Promise.all([packGzip(s.data), packGzip(s.map)]);
    if (!closed && id === newest) await dbWrite({ ...small, [wk]: d, ...(gone ? {} : { [mk]: m }) });
  }).catch((err) => console.warn("Could not save:", err));
  return queue;
}
// Start the world over: forget what was dug and mapped, and stop this page from saving it again
export async function resetWorld() {
  closed = true;
  await queue;
  await dbWrite({}, [worldKey(world!.index), ...(await dbKeys()).filter((k) => /^maps\//.test(k) && k.endsWith(`/${world!.index}.mapparts.gzip`))]);
}

// ---------- Saves from before the five folders ----------
// "characters" / "worlds" lists plus "char:<id>" / "world:<id>" entries are copied into files once;
// the old entries stay as they were.
type OldChar = { id: string; name: string; look: Look; created: number; played: number; slot?: number; role?: number };
type OldWorld = { id: string; name: string; seed: number; created: number; played: number; slot?: number; mode?: number; params?: number[] };
const MIGRATED = "savesMigrated";
// each entry's slot: its own when free, else the first free one (oldest first)
export function assignSlots<T extends { slot?: number; created: number }>(list: T[], taken: Iterable<number> = []): Map<T, number> {
  const used = new Set(taken), out = new Map<T, number>();
  const sorted = [...list].sort((a, b) => a.created - b.created);
  for (const x of sorted) if (x.slot !== undefined && x.slot >= 0 && x.slot < SLOTS && !used.has(x.slot)) { used.add(x.slot); out.set(x, x.slot); }
  for (const x of sorted) {
    if (out.has(x)) continue;
    let s = 0;
    while (used.has(s)) s++;
    if (s >= SLOTS) continue;
    used.add(s);
    out.set(x, s);
  }
  return out;
}
export async function migrateSaves(): Promise<void> {
  if (await dbGet(MIGRATED)) return;
  const keys = await dbKeys();
  const files: Record<string, unknown> = {};
  const chars = ((await dbGet("characters")) ?? []) as OldChar[], worlds = ((await dbGet(WORLDS_KEY)) ?? []) as OldWorld[];
  const indexes = (re: RegExp) => keys.map((k) => re.exec(k)).filter((m) => !!m).map((m) => Number(m![1]));
  const charSlots = assignSlots(chars, indexes(/^saves\/(\d+)\.json$/)), worldSlots = assignSlots(worlds, indexes(/^worldinfos\/(\d+)\./));
  for (const [c, index] of charSlots) {
    const s = await dbGet(`char:${c.id}`);
    const file: CharacterFile = {
      version: 1, guid: c.id, name: c.name, type: "standard", icon: normalizeLook(c.look), role: c.role ?? 10,
      ...(s ? { inventory: s.slots.slice(0, INV_SLOTS), equipment: s.slots.slice(INV_SLOTS) } : {}),
      stats: { hp: s?.hp ?? BASE_MAX_HP, maxHealth: BASE_MAX_HP, hunger: s?.hunger ?? START_FOOD, water: s?.water, water2: s?.water2 },
      skills: s?.skills ?? { mining: 0, melee: 0 }, souls: [], seen: s?.seen, created: c.created, played: c.played,
    };
    files[charKey(index)] = JSON.stringify(file);
  }
  for (const [w, index] of worldSlots) {
    const s: SaveData | undefined = await dbGet(`world:${w.id}`);
    const info = newWorldInfo({ name: w.name, seed: w.seed, seedString: String(w.seed), worldMode: w.mode ?? MODE_NORMAL, iconIndex: 10, contentBundles: [] });
    Object.assign(info, { worldGenerationType: "FullRelease" /* old creative worlds have normal terrain */, guid: w.id, creationDate: w.created, played: w.played, activatedCrystals: (s?.statueCrystals ?? []).map((id) => ITEM_OBJECT[id] ?? id) });
    files[infoKey(index)] = JSON.stringify(info);
    files[paramsKey(index)] = JSON.stringify(Object.fromEntries(PARAM_NAMES.map((n) => [n, 2]))); // (old worlds were made with Normal terrain whatever was picked)
    if (!s) continue;
    // the map was shared in the world: everyone who has been there gets a copy
    const { explored, ...data } = s;
    files[worldKey(index)] = await packGzip(data);
    if (explored?.length) for (const [c, ci] of charSlots) if (!s.positions || s.positions[c.id]) files[mapKey(ci, index)] = await packGzip(explored);
  }
  const left = chars.length - charSlots.size + worlds.length - worldSlots.size;
  if (left) console.warn(`${left} old saves didn't fit in the ${SLOTS} slots; they are still stored under their old names.`);
  files[MIGRATED] = Date.now();
  await dbWrite(files);
}
