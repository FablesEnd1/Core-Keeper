import type { MerchantSave } from "./merchants";
import type { NetSave } from "./nets";
// ---------- Saving (IndexedDB) ----------
export type SaveData = {
  player: { x: number; y: number; hp?: number; hunger?: number };
  explored?: string[];
  skills?: { mining: number; melee: number; fishing?: number };
  bossDefeated?: boolean;
  coreTalk?: number; // how many of its lines the woken Core has said (see greatWall.ts)
  wallDown?: boolean; // the Great Wall has been lowered
  orbs?: [string, number, number, number][]; // soul orbs: whose, where, seconds left
  merchants?: MerchantSave[]; // who has turned up, where, and what they have left
  machines?: [string, { id: string; t: number }][]; // what each machine is busy with
  nets?: NetSave[];
  mines?: [number, number][]; // proximity bombs lying in wait: their tiles
  dummies?: [number, number][]; // training dummies, by tile
  mapMarks?: string[]; // bosses a scanner has put on the map
  gates?: [number, number, "core" | "waypoint" | "portal", number][]; // the waypoints and portals you've seen, and their charge (see portals.ts)
  bosses?: Record<string, { dead?: boolean; hp?: number; x?: number; y?: number; i?: number }>; // see bosses.ts
  hotbar?: (string | null)[];
  inv?: Record<string, number>;
  positions?: Record<string, { x: number; y: number }>;
  coreRootsGone?: number[];
  slots?: ({ id: string; n: number; d?: number; l?: number; k?: 1 } | null)[];
  markers?: { x: number; y: number; icon: number; hue: number; name?: string }[]; // what you marked on the map
  graves?: { tx: number; ty: number; items: { id: string; n: number }[] }[];
  chunks: Record<string, Uint8Array | Uint16Array>;
  // farming: dug-up ground, watered ground (seconds of water left), growing crops
  tilled?: string[];
  watered?: [string, number][];
  crops?: [string, { kind: number; stage: number; t: number }][];
  gold?: string[]; // the golden plants among them (growing or ripe)
  roots?: [string, number][]; // ripe root plants: seconds until each grows another root
  cooking?: [string, { t: number; dish: string }][]; // what cooks in the pots, by "x,y", and for how long
  filters?: [string, string][]; // what robot arms and item collectors handle, by "x,y" (none: everything)
  signs?: [string, string][]; // what is written on the signs, by "x,y"
  unearthed?: string[]; // the dig spots that came to light when what lay over them was taken away, by "x,y"
  paints?: [string, number][]; // painted furniture's colour (1-14), by "x,y"
  catching?: [string, number][]; // seconds until a critter takes the bait in a catcher's slot, by "x,y:slot"
  faces?: [string, number][]; // machines and turrets turned away from the south: 0 north, 1 east, 3 west
  containers?: [string, ({ id: string; n: number; d?: number; l?: number } | null)[]][];
  // laid floors and bridges ("tx,ty" -> FLOOR_WOOD / BRIDGE_WOOD), and each character's bed
  floors?: [string, number][];
  groundSeeded?: string[];
  rugs?: [string, number][];
  bare?: [string, string][]; // tiles whose wall is gone (see mapCells.ts)
  setLoose?: [string, number][]; // fireflies and gem-jellyfish put down by hand: tile -> object
  litFloors?: [string, number][]; // lit floors, under the floors and rugs: their tileset
  hung?: [string, number][]; // what hangs on a wall over something else, over water or over a hole ("tx,ty", its tile)
  fenceSets?: [string, number][];
  placedGround?: [string, number][];
  cages?: [number, import("./livestock").CageCard][]; // the same for animals in cages
  pets?: [number, import("./pets").PetCard][]; // the cards of the pets kept in this world (chests, the ground, graves)
  flowing?: string[]; placedWater?: [string, number][]; // water poured from a bucket: its kind
  doorOpen?: string[];
  // enemies kept while their chunk is unloaded, chunks already given their enemies, and respawn timing
  enemyStash?: [string, { kind: string; x: number; y: number; hp: number; aggro: boolean; kept?: boolean }[]][]; // kept: a critter someone put down
  enemyPopulated?: string[];
  areaLastNear?: [string, number][];
  areaPending?: [string, number][];
  worldTime?: number;
  beds?: Record<string, [number, number]>;
  // ground slime added (true) or removed (false) since generation, e.g. by Glurch's landings
  slimeEdits?: [string, boolean | number][];
  chrysBroken?: string[];
  mossEdits?: [string, number][]; // chrysalis and moss you laid: the tileset
  roofEdits?: [string, number][];
  leverOn?: string[];
  terminals?: string[]; // the event terminals that are used up
  muralsOpen?: string[];
  wireEdits?: [string, boolean][]; // wires the player laid (true) or took away (false)
  rails?: string[];
  vehicles?: { id: string; x: number; y: number; dir: "D" | "U" | "R" | "L"; ang?: number }[]; // boats, carts and karts left about (ang: the way a kart points)
  // boss crystals put into the statues around the Core (the statue's crystal item ids)
  statueCrystals?: string[];
  scent?: number[]; killed?: string[]; // your trail (x, y, seconds ago, ...) and the kinds of enemy you killed (scent.ts)
  smelting?: { id: string; t: number; at?: { x: number; y: number }; used?: Record<string, number>; held?: number; auto?: boolean }[]; // what the stations are making: item, seconds left, station tile, what went in, and whether an arm brought it (then it stays in the station)
  ground?: [string, number, number, number, number?][]; // items lying on the ground: item, how many, x, y (pixels), wear left when used
};
export const DB_NAME = "cavekit";
export const STORE = "kv";

// one connection for the whole page: a closing page can then hand its save over right away
let conn: Promise<IDBDatabase> | null = null, db: IDBDatabase | null = null;
export function openDb(): Promise<IDBDatabase> {
  return (conn ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => {
      db = req.result;
      db.onclose = db.onversionchange = () => { db?.close(); db = conn = null; };
      resolve(db);
    };
    req.onerror = () => { conn = null; reject(req.error); };
  }));
}
export async function dbGet(key: string): Promise<any> {
  const d = await openDb();
  return new Promise((resolve, reject) => {
    const req = d.transaction(STORE).objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function dbKeys(): Promise<string[]> {
  const d = await openDb();
  return new Promise((resolve, reject) => {
    const req = d.transaction(STORE).objectStore(STORE).getAllKeys();
    req.onsuccess = () => resolve(req.result.map(String));
    req.onerror = () => reject(req.error);
  });
}
// Write and remove several entries in one step (all of them or none). Starts before returning when
// the database is already open.
export function dbWrite(put: Record<string, unknown>, remove: string[] = []): Promise<void> {
  const run = (d: IDBDatabase) => new Promise<void>((resolve, reject) => {
    const tx = d.transaction(STORE, "readwrite"), store = tx.objectStore(STORE);
    for (const k of remove) store.delete(k);
    for (const [k, v] of Object.entries(put)) store.put(v, k);
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
  return db ? run(db) : openDb().then(run);
}
export const dbSet = (key: string, value: unknown) => dbWrite({ [key]: value });
export const dbDelete = (key: string) => dbWrite({}, [key]);
