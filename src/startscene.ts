// ---------- The start room, read from the player's own game data ----------
// The game describes its hand-built rooms in "custom scene" data files. StartScene.asset holds the
// room the Core sits in. This reads that file (from the folder the player picked) and turns it
// into a lookup of what goes on each tile. Nothing from it is stored in this project.
//
// What the file holds, as far as this game uses it:
// - "maps": 10x10 blocks of tiles, each placed at a localPosition (in tiles) from the room center.
// - per block, "layers": one tile type on one tileset, with "runs" of tiles. A run's start and end
//   are packed as row * 100 + column inside the block; the end column is not included.
// - "authObjects" + "prefabPositions": the objects placed in the room (by data address) and where.
// The room's own coordinates have north as +y; this game's world has south as +y, and the room's
// (0, 4) is the middle of the Core, which is tile (0, -3) here. So world y = 1 - room y.

// Tile types (numbers from the scene data; names worked out from where they appear in the room)
export const SCENE_FLOOR = 46;
export const SCENE_WALL = 35;
export const SCENE_BIG_ROOT = 131;
// Tilesets (numbers from the game's tileset data files)
export const TILESET_DIRT = 0;
export const TILESET_STONE = 1;
export const TILESET_ALIEN = 56;
// the address of the lines on its floor [data: AncientWireEntity.asset]
export const ANCIENT_WIRE = "1068699708790674891/7215249249186109384";

export type SceneCell = {
  wall: boolean;
  floor: number; // tileset of the floor, or -1 if the room doesn't set one
  bigRoot: boolean;
};
export type StartScene = {
  cells: Map<string, SceneCell>;
  objects: { address: string; x: number; y: number }[]; // world tile position (may be .5 for wide objects)
};

const key = (x: number, y: number) => `${x},${y}`;

export function parseStartScene(text: string): StartScene | null {
  const lines = text.split(/\r?\n/);
  const cells = new Map<string, SceneCell>();
  const cell = (x: number, y: number) => {
    const k = key(x, y);
    let c = cells.get(k);
    if (!c) {
      c = { wall: false, floor: -1, bigRoot: false };
      cells.set(k, c);
    }
    return c;
  };
  const num = (l: string | undefined) => Number((l ?? "").split(":")[1]);

  let ox = 0, oy = 0, inMap = false;
  let tileType = -1, tileset = -1;
  const addresses: string[] = [];
  const positions: { x: number; z: number }[] = [];
  let section = "";
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^  [a-zA-Z_]+:/.test(l)) section = l.trim().replace(/:.*/, "");
    if (section === "maps") {
      if (l.startsWith("  - localPosition:")) {
        ox = num(lines[i + 1]);
        oy = num(lines[i + 2]);
        inMap = true;
        continue;
      }
      if (!inMap) continue;
      if (/^\s+- tileData:/.test(l)) {
        tileType = num(lines[i + 1]);
        tileset = num(lines[i + 2]);
        continue;
      }
      const run = /^\s+- s: (-?\d+)/.exec(l);
      if (run && tileType >= 0) {
        const s = Number(run[1]), e = num(lines[i + 1]);
        const row = Math.floor(s / 100), c0 = s % 100;
        if (Math.floor(e / 100) !== row || e <= s) continue; // empty run
        for (let col = c0; col < e % 100; col++) {
          const c = cell(ox + col, 1 - (oy + row));
          if (tileType === SCENE_FLOOR) c.floor = Math.max(c.floor, tileset === TILESET_ALIEN ? 999 : tileset);
          else if (tileType === SCENE_WALL) c.wall = true;
          else if (tileType === SCENE_BIG_ROOT) c.bigRoot = true;
        }
      }
    } else if (section === "authObjects") {
      const lo = /^\s+m_low: (-?\d+)/.exec(l);
      if (lo) addresses.push(`${lo[1]}/${(lines[i + 1] ?? "").split(":")[1]?.trim()}`);
    } else if (section === "prefabPositions") {
      const p = /- \{x: (-?[\d.]+), y: -?[\d.]+, z: (-?[\d.]+)\}/.exec(l);
      if (p) positions.push({ x: Number(p[1]), z: Number(p[2]) });
    }
  }
  if (cells.size === 0) return null;
  // the alien walkway was stored as 999 so it wins over the other floors; give it its real number back
  for (const c of cells.values()) if (c.floor === 999) c.floor = TILESET_ALIEN;
  const objects = positions.map((p, i) => ({ address: addresses[i] ?? "", x: p.x, y: 1 - p.z }));
  return { cells, objects };
}

// The data address of an object, read from its own data file ("MushroomEntity.asset" etc.)
export function parseAddress(text: string): string | null {
  const m = /\n  m_address:\s*\n\s+m_low: (-?\d+)\s*\n\s+m_high: (-?\d+)/.exec(text);
  return m ? `${m[1]}/${m[2]}` : null;
}

export function sceneCellAt(scene: StartScene | null, tx: number, ty: number): SceneCell | undefined {
  return scene?.cells.get(key(tx, ty));
}
