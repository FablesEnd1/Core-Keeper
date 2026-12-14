// ---------- Saving (IndexedDB) ----------
export type SaveData = {
  player: { x: number; y: number; hp?: number; hunger?: number };
  explored?: string[];
  skills?: { mining: number; melee: number };
  bossDefeated?: boolean;
  hotbar?: (string | null)[];
  inv?: Record<string, number>;
  positions?: Record<string, { x: number; y: number }>;
  coreRootsGone?: number[];
  slots?: ({ id: string; n: number; d?: number } | null)[];
  graves?: { tx: number; ty: number; items: { id: string; n: number }[] }[];
  chunks: Record<string, Uint8Array | Uint16Array>;
  // farming: dug-up ground, watered ground (seconds of water left), growing crops
  tilled?: string[];
  watered?: [string, number][];
  crops?: [string, { kind: number; stage: number; t: number }][];
  containers?: [string, ({ id: string; n: number; d?: number } | null)[]][];
  // laid floors and bridges ("tx,ty" -> FLOOR_WOOD / BRIDGE_WOOD), and each character's bed
  floors?: [string, number][];
  groundSeeded?: string[];
  rugs?: [string, number][];
  fenceSets?: [string, number][];
  doorOpen?: string[];
  // enemies kept while their chunk is unloaded, chunks already given their enemies, and respawn timing
  enemyStash?: [string, { kind: string; x: number; y: number; hp: number; aggro: boolean }[]][];
  enemyPopulated?: string[];
  areaLastNear?: [string, number][];
  areaPending?: [string, number][];
  worldTime?: number;
  beds?: Record<string, [number, number]>;
  // ground slime added (true) or removed (false) since generation, e.g. by Glurch's landings
  slimeEdits?: [string, boolean][];
  chrysBroken?: string[];
  leverOn?: string[];
  // boss crystals put into the statues around the Core (the statue's crystal item ids)
  statueCrystals?: string[];
};
export const DB_NAME = "cavekit";
export const STORE = "kv";

export function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function dbGet(key: string): Promise<any> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function dbSet(key: string, value: unknown): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
export async function dbDelete(key: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
