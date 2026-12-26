import { ASSETS_KEY, COVER_TILESETS, NAT_MASTER, GEN_ITEM_FILES, NAT_ARTS, ICON_SHEET_PREFIXES, ICON_SHEETS, OPTIONAL_FILES as OPTIONAL_BASE, OPTIONAL_ICON_PREFIXES, OPTIONAL_PATTERNS, REQUIRED_FILES } from "./config";

// Item icon sheets are needed too; the hashed atlas names are matched by their start
const NEEDED = [...REQUIRED_FILES, ...ICON_SHEETS];
const OPTIONAL_FILES = [...OPTIONAL_BASE, ...GEN_ITEM_FILES, ...Object.values(NAT_MASTER), "industrial_rock_tileset.png", ...NAT_ARTS.flatMap(([, n]) => [`tileset_${n}_ground.png`, `tileset_${n}_wall.png`]),
  ...COVER_TILESETS.flatMap(([, n]) => [`tileset_${n}_chrysalis.png`, `tileset_${n}_groundSlime.png`, `tileset_${n}_water.png`, `tileset_${n}_bigRoot.png`])];
const ALL_PREFIXES = [...ICON_SHEET_PREFIXES, ...OPTIONAL_ICON_PREFIXES];
const prefixOf = (name: string) => ALL_PREFIXES.find((p) => name.startsWith(p) && name.endsWith(".png"));
import { dbGet, dbSet } from "./db";
import { MUSIC_FILES } from "./music";
import { AMBIENCE_FILES } from "./ambience";
import { type FilePage, filePage } from "./loading";
import { type Picked, unpacked } from "./zip";

// ---------- Asset picker: the player supplies their own exported game files ----------
// Files are matched by name anywhere inside the picked folder, so the export's layout doesn't matter
// (tilesets live under Art/Tilesets, most other sprites under Texture2D, sounds under AudioClip).
// Dev-only: read the files from the dev server (see vite.config.ts) instead of the folder picker
async function devAssets(page: FilePage): Promise<Record<string, ArrayBuffer> | null> {
  if (!import.meta.env.DEV) return null;
  const names: string[] = await fetch("/__devassets/names?re=.").then((r) => (r.ok ? r.json() : []));
  if (!names.length) return null;
  const have = new Set(names);
  const lacking = [...NEEDED.filter((n) => !have.has(n)), ...ICON_SHEET_PREFIXES.filter((p) => !names.some((x) => x.startsWith(p) && x.endsWith(".png")))];
  if (lacking.length) { console.warn("The game files beside the server are incomplete, missing:", lacking); return null; }
  const out: Record<string, ArrayBuffer> = {};
  const get = async (key: string, name: string) => {
    const r = await fetch(`/__devassets/file?name=${encodeURIComponent(name)}`);
    if (r.ok) out[key] = await r.arrayBuffer();
  };
  // fetched 16 at a time
  const jobs: [string, string][] = [];
  for (const n of new Set([...NEEDED, ...OPTIONAL_FILES])) if (have.has(n) && !MUSIC_FILES.includes(n) && !AMBIENCE_FILES.includes(n)) jobs.push([n, n]); // (music and the background are fetched when they play)
  for (const n of names) if (OPTIONAL_PATTERNS.some((re) => re.test(n))) jobs.push([n, n]);
  for (const p of ALL_PREFIXES) {
    const n = names.find((x) => x.startsWith(p) && x.endsWith(".png"));
    if (n) jobs.push([p, n]);
  }
  let next = 0, done = 0;
  const say = () => page.bar("Loading game files", done / jobs.length, `${done} of ${jobs.length}`);
  say();
  await Promise.all(Array.from({ length: 16 }, async () => { while (next < jobs.length) { const [k, n] = jobs[next++]; await get(k, n); if (++done % 10 === 0 || done === jobs.length) say(); } }));
  const missing = [...NEEDED, ...ICON_SHEET_PREFIXES].filter((n) => !out[n]);
  if (missing.length) { console.warn("Dev assets missing:", missing); return null; }
  return out;
}

export function ensureAssets(): Promise<Record<string, ArrayBuffer>> {
  return new Promise(async (resolve) => {
    const page = filePage();
    page.bar("Looking for your game files");
    const dev = await devAssets(page).catch(() => null);
    if (dev) {
      page.close();
      resolve(dev);
      return;
    }
    let older = false;
    try {
      const have: Record<string, ArrayBuffer> | undefined = await dbGet(ASSETS_KEY);
      if (have && NEEDED.every((n) => have[n]) && ICON_SHEET_PREFIXES.every((p) => have[p])) {
        page.close();
        resolve(have);
        return;
      }
      older = !!have;
    } catch (err) {
      console.warn("Could not read stored sprites:", err);
    }


    // (what each pick finds adds up, so a copy split over several folders can be picked one after the other)
    const found: Record<string, Picked> = {};
    const take = async (picks: File[]) => {
      if (picks.some((f) => /\.zip$/i.test(f.name))) page.bar("Opening the zips");
      const { all: files, bad } = await unpacked(picks);
      if (bad.length) { page.note(`${bad.join(", ")} could not be opened. It may not have finished downloading: get it again, then pick it.`, true); page.ask(take); }
      if (!files.length) { if (!bad.length) page.note("There are no files in that. Pick the Assets folder of your export, or zips of it.", true); page.ask(take); return; }
      for (const f of files) {
        if (NEEDED.includes(f.name) || OPTIONAL_FILES.includes(f.name) || OPTIONAL_PATTERNS.some((re) => re.test(f.name))) found[f.name] = f;
        const pre = prefixOf(f.name);
        if (pre) found[pre] = f;
      }
      const missing = [...NEEDED, ...ICON_SHEET_PREFIXES].filter((n) => !found[n]);
      if (missing.length) {
        const all = NEEDED.length + ICON_SHEET_PREFIXES.length;
        page.note(
          `Read ${files.length} files: ${all - missing.length} of the ${all} the game needs so far. Still missing ` +
          `${missing.slice(0, 4).join(", ")}${missing.length > 4 ? ` and ${missing.length - 4} more` : ""}. ` +
          `${bad.length ? `${bad.join(", ")} could not be opened, so get it again. ` : ""}Pick the folder or the zips that hold them; what was found already is kept.`, true);
        console.warn("Missing:", missing);
        page.ask(take);
        return;
      }
      // everything found is kept by its name, or by the start of it for the sheets with hashed names
      const jobs = Object.entries(found).filter(([n]) => ALL_PREFIXES.includes(n) || NEEDED.includes(n) || OPTIONAL_FILES.includes(n) || OPTIONAL_PATTERNS.some((re) => re.test(n)));
      const out: Record<string, ArrayBuffer> = {}, all = jobs.reduce((s, [, f]) => s + f.size, 0) || 1, mb = (n: number) => Math.round(n / 1048576);
      let next = 0, read = 0;
      const say = () => page.bar("Loading game files", read / all, `${Object.keys(out).length} of ${jobs.length} files, ${mb(read)} of ${mb(all)} MB`);
      say();
      try {
        await Promise.all(Array.from({ length: 8 }, async () => { while (next < jobs.length) { const [n, f] = jobs[next++]; out[n] = await f.arrayBuffer(); read += f.size; say(); } }));
      } catch (err) {
        console.warn("Could not read a file:", err);
        page.note(typeof DecompressionStream === "undefined" ? "This browser is too old to open zips. Update it, or unpack them and pick the folder." : "A file could not be read. Check that it is still there and whole, then pick it again.", true);
        page.ask(take);
        return;
      }
      page.bar("Keeping them for next time");
      try {
        await dbSet(ASSETS_KEY, out);
      } catch (err) {
        console.warn("Could not store sprites:", err);
      }
      page.close();
      resolve(out);
    };
    if (older) page.note("This version of the game needs a few more files than the ones kept here. Pick the folder once more.");
    page.ask(take);
  });
}

// told of every picture that is unpacked (the hourglass fills by it)
export const onBitmap: { f: (() => void) | null } = { f: null };
export async function bitmapOf(buf: ArrayBuffer): Promise<HTMLCanvasElement> {
  onBitmap.f?.();
  const bmp = await createImageBitmap(new Blob([buf], { type: "image/png" }));
  const c = document.createElement("canvas");
  c.width = bmp.width;
  c.height = bmp.height;
  c.getContext("2d")!.drawImage(bmp, 0, 0);
  return c;
}
