import { ASSETS_KEY, COVER_TILESETS, NAT_MASTER, GEN_ITEM_FILES, NAT_ARTS, ICON_SHEET_PREFIXES, ICON_SHEETS, OPTIONAL_FILES as OPTIONAL_BASE, OPTIONAL_ICON_PREFIXES, OPTIONAL_PATTERNS, REQUIRED_FILES } from "./config";

// Item icon sheets are needed too; the hashed atlas names are matched by their start
const NEEDED = [...REQUIRED_FILES, ...ICON_SHEETS];
const OPTIONAL_FILES = [...OPTIONAL_BASE, ...GEN_ITEM_FILES, ...Object.values(NAT_MASTER), "industrial_rock_tileset.png", ...NAT_ARTS.flatMap(([, n]) => [`tileset_${n}_ground.png`, `tileset_${n}_wall.png`]),
  ...COVER_TILESETS.flatMap(([, n]) => [`tileset_${n}_chrysalis.png`, `tileset_${n}_groundSlime.png`, `tileset_${n}_water.png`, `tileset_${n}_bigRoot.png`])];
const ALL_PREFIXES = [...ICON_SHEET_PREFIXES, ...OPTIONAL_ICON_PREFIXES];
const prefixOf = (name: string) => ALL_PREFIXES.find((p) => name.startsWith(p) && name.endsWith(".png"));
import { dbGet, dbSet } from "./db";
import { MUSIC_FILES } from "./music";

// ---------- Asset picker: the player supplies their own exported game files ----------
// Files are matched by name anywhere inside the picked folder, so the export's layout doesn't matter
// (tilesets live under Art/Tilesets, most other sprites under Texture2D, sounds under AudioClip).
// Dev-only: read the files from the dev server (see vite.config.ts) instead of the folder picker
async function devAssets(): Promise<Record<string, ArrayBuffer> | null> {
  if (!import.meta.env.DEV || !new URLSearchParams(location.search).has("devassets")) return null;
  const names: string[] = await fetch("/__devassets/names?re=.").then((r) => (r.ok ? r.json() : []));
  if (!names.length) return null;
  const have = new Set(names);
  const out: Record<string, ArrayBuffer> = {};
  const get = async (key: string, name: string) => {
    const r = await fetch(`/__devassets/file?name=${encodeURIComponent(name)}`);
    if (r.ok) out[key] = await r.arrayBuffer();
  };
  // fetched 16 at a time
  const jobs: [string, string][] = [];
  for (const n of new Set([...NEEDED, ...OPTIONAL_FILES])) if (have.has(n) && !MUSIC_FILES.includes(n)) jobs.push([n, n]); // (music is fetched when it plays)
  for (const n of names) if (OPTIONAL_PATTERNS.some((re) => re.test(n))) jobs.push([n, n]);
  for (const p of ALL_PREFIXES) {
    const n = names.find((x) => x.startsWith(p) && x.endsWith(".png"));
    if (n) jobs.push([p, n]);
  }
  let next = 0;
  await Promise.all(Array.from({ length: 16 }, async () => { while (next < jobs.length) { const [k, n] = jobs[next++]; await get(k, n); } }));
  const missing = [...NEEDED, ...ICON_SHEET_PREFIXES].filter((n) => !out[n]);
  if (missing.length) console.warn("Dev assets missing:", missing);
  return out;
}

export function ensureAssets(): Promise<Record<string, ArrayBuffer>> {
  return new Promise(async (resolve) => {
    const dev = await devAssets().catch(() => null);
    if (dev) {
      resolve(dev);
      return;
    }
    try {
      const have: Record<string, ArrayBuffer> | undefined = await dbGet(ASSETS_KEY);
      if (have && NEEDED.every((n) => have[n]) && ICON_SHEET_PREFIXES.every((p) => have[p])) {
        resolve(have);
        return;
      }
    } catch (err) {
      console.warn("Could not read stored sprites:", err);
    }

    document.body.style.margin = "0";
    document.body.style.background = "#0b0908";
    const box = document.createElement("div");
    box.style.cssText =
      "position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;" +
      "gap:16px;color:#e0d6c4;font-family:monospace;text-align:center;padding:24px;";
    box.innerHTML =
      "<div style='font-size:22px'>Pick your sprite folder</div>" +
      "<div style='max-width:560px;line-height:1.5;color:#9a8f80'>Choose the folder you exported from your own " +
      "copy of the game: pick the <b>Assets</b> folder (the one holding <b>Art</b>, <b>Texture2D</b> and " +
      "<b>AudioClip</b>). Reading it can take a minute because it holds a lot of files. The files are read in your " +
      "browser and stored only on this computer. Nothing is uploaded.</div>";
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    (input as any).webkitdirectory = true;
    input.style.cssText = "font-family:monospace;color:#e0d6c4";
    const msg = document.createElement("div");
    msg.style.cssText = "max-width:560px;color:#e8a33d;line-height:1.5";
    box.append(input, msg);
    document.body.appendChild(box);

    input.addEventListener("change", async () => {
      const files = Array.from(input.files ?? []);
      const found: Record<string, File> = {};
      for (const f of files) {
        if (NEEDED.includes(f.name) || OPTIONAL_FILES.includes(f.name) || OPTIONAL_PATTERNS.some((re) => re.test(f.name))) found[f.name] = f;
        const pre = prefixOf(f.name);
        if (pre) found[pre] = f;
      }
      const missing = [...NEEDED, ...ICON_SHEET_PREFIXES].filter((n) => !found[n]);
      if (missing.length) {
        msg.textContent =
          `Read ${files.length} files, but these are missing: ${missing.join(", ")}. ` +
          "Make sure you picked the Assets folder of your export, not a folder inside it.";
        return;
      }
      msg.textContent = "Loading...";
      const out: Record<string, ArrayBuffer> = {};
      for (const n of [...NEEDED, ...ICON_SHEET_PREFIXES]) out[n] = await found[n].arrayBuffer();
      for (const n of [...OPTIONAL_FILES, ...OPTIONAL_ICON_PREFIXES]) if (found[n]) out[n] = await found[n].arrayBuffer();
      for (const [n, f] of Object.entries(found)) if (!out[n] && OPTIONAL_PATTERNS.some((re) => re.test(n))) out[n] = await f.arrayBuffer();
      try {
        await dbSet(ASSETS_KEY, out);
      } catch (err) {
        console.warn("Could not store sprites:", err);
      }
      box.remove();
      resolve(out);
    });
  });
}

export async function bitmapOf(buf: ArrayBuffer): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(new Blob([buf], { type: "image/png" }));
  const c = document.createElement("canvas");
  c.width = bmp.width;
  c.height = bmp.height;
  c.getContext("2d")!.drawImage(bmp, 0, 0);
  return c;
}
