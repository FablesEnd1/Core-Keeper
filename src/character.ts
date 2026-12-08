import { HAIR_STYLES } from "./config";
import { bitmapOf } from "./assets";
import { type Palettes, loadPalettes, swapPalette } from "./palette";

// How a character looks, like the game's customization: body type, hair style, and an index into
// each kind's palette list (skin, eyes, hair, shirt, pants). The hair shade uses the skin's index
// (both lists have 4 entries).
export type Look = { body: number; hairStyle: number; skin: number; eyes: number; hair: number; shirt: number; pants: number };
export const defaultLook = (): Look => ({ body: 0, hairStyle: 1, skin: 0, eyes: 0, hair: 0, shirt: 0, pants: 0 });

// Older saves stored colors (0xRRGGBB or null) instead of palette indices: anything that isn't a
// small index becomes the first palette
export function normalizeLook(l: Partial<Record<keyof Look, unknown>> | undefined): Look {
  const d = defaultLook();
  if (!l) return d;
  const idx = (v: unknown, max = 64) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < max ? v : 0);
  return {
    body: idx(l.body, 2),
    hairStyle: typeof l.hairStyle === "number" ? Math.min(HAIR_STYLES, Math.max(1, Math.round(l.hairStyle))) : d.hairStyle,
    skin: idx(l.skin), eyes: idx(l.eyes), hair: idx(l.hair), shirt: idx(l.shirt), pants: idx(l.pants),
  };
}

// Read a character from one of the player's own Core Keeper saves (Steam\<id>\saves\N.json). The
// save names each choice by data address [decompiled: CharacterData, CharacterCustomizationMenu];
// each becomes its index in the game's list for that choice. The hair shade follows the skin
// choice, as in the game's menu. Returns null if the file isn't a character save.
export function lookFromSave(json: string, assets: Record<string, ArrayBuffer>): { name: string; look: Look } | null {
  let save: any;
  // the addresses are 64-bit numbers, too big for a JS number: read them as text
  try { save = JSON.parse(json.replace(/"(m_low|m_high)":\s*(-?\d+)/g, '"$1":"$2"')); } catch { return null; }
  const c = save?.characterCustomizationNew;
  if (!c || typeof c !== "object") return null;
  const addr = (v: any) => (v && v.m_low !== undefined ? `${v.m_low}/${v.m_high}` : "");
  const text = (n: string) => (assets[n] ? new TextDecoder().decode(assets[n]) : "");
  const ownAddress = (t: string) => { const m = /\n  m_address:\s*\r?\n\s+m_low: (-?\d+)\s*\r?\n\s+m_high: (-?\d+)/.exec(t); return m ? `${m[1]}/${m[2]}` : null; };
  const refs = (t: string) => [...t.matchAll(/m_dataBlockRef:\s*\r?\n\s+m_address:\s*\r?\n\s+m_low: (-?\d+)\s*\r?\n\s+m_high: (-?\d+)/g)].map((m) => `${m[1]}/${m[2]}`);
  const pal = getPalettes(assets);
  const colorIndex = (kind: keyof Palettes, v: any) => Math.max(0, pal[kind]?.addresses.indexOf(addr(v)) ?? 0);
  const hairIndex = refs(text("HairSkins.asset")).indexOf(addr(c.hair));
  const look: Look = {
    body: addr(c.body) === ownAddress(text("FemaleBody.asset")) ? 1 : 0,
    hairStyle: hairIndex >= 0 ? hairIndex + 1 : defaultLook().hairStyle,
    skin: colorIndex("BodySkin", c.skinColor),
    eyes: colorIndex("EyeSkin", c.eyesColor),
    hair: colorIndex("HairSkin", c.hairColor),
    shirt: colorIndex("ShirtSkin", c.shirtColor),
    pants: colorIndex("PantsSkin", c.pantsColor),
  };
  // the name is a fixed byte array (byte0000, byte0001, ...) with its length beside it
  const bytes: number[] = [];
  const walk = (o: any) => { for (const [k, v] of Object.entries(o ?? {})) { const m = /^byte(\d+)$/.exec(k); if (m) bytes[+m[1]] = Number(v); else if (v && typeof v === "object") walk(v); } };
  walk(c.name?.bytes);
  const len = Math.max(0, Math.min(bytes.length, Number(c.name?.utf8LengthInBytes) || 0));
  const name = new TextDecoder().decode(new Uint8Array(bytes.slice(0, len).map((b) => b || 0)));
  return { name, look: normalizeLook(look) };
}

let palettes: Palettes | null = null;
export const getPalettes = (assets: Record<string, ArrayBuffer>) => (palettes ??= loadPalettes(assets));
export const paletteCount = (assets: Record<string, ArrayBuffer>, kind: keyof Palettes) => getPalettes(assets)[kind]?.options.length ?? 0;

// find a file by name ignoring case (the hair shade sheets mix "Miner_" and "miner_")
const find = (assets: Record<string, ArrayBuffer>, name: string) => {
  if (assets[name]) return assets[name];
  const k = Object.keys(assets).find((n) => n.toLowerCase() === name.toLowerCase());
  return k ? assets[k] : undefined;
};

// Stack the character layers into one sheet of 26x26 frames, in the Player prefab's depth order
// (back to front: skin, hair shade, eyes, hair, pants, shirt), each with its palette swapped in.
export async function buildCharacter(assets: Record<string, ArrayBuffer>, lookIn: Partial<Look> = defaultLook()): Promise<HTMLCanvasElement> {
  const look = normalizeLook(lookIn);
  const pal = getPalettes(assets);
  const female = look.body === 1 && !!assets["MinerFemale_skin.png"];
  const prefix = female ? "MinerFemale" : "Miner";
  const layer = (kind: keyof Palettes, i: number): [number[], number[]] => {
    const p = pal[kind];
    const opt = p?.options[Math.min(i, (p?.options.length ?? 1) - 1)];
    return p && opt ? [p.source, opt] : [[], []];
  };
  const parts: [string, [number[], number[]]][] = [
    [`${prefix}_skin.png`, layer("BodySkin", look.skin)],
    [`Miner_hairShade${look.hairStyle}.png`, layer("HairShade", look.skin)],
    [`${female ? "MinerFemale" : "Miner"}_eyes.png`, layer("EyeSkin", look.eyes)],
    [`Miner_hair${look.hairStyle}.png`, layer("HairSkin", look.hair)],
    ["Miner_pants.png", layer("PantsSkin", look.pants)],
    [`${female ? "MinerFemale" : "Miner"}_shirt.png`, layer("ShirtSkin", look.shirt)],
  ];
  let out: HTMLCanvasElement | null = null;
  for (const [file, [from, to]] of parts) {
    const buf = find(assets, file) ?? find(assets, file.replace("MinerFemale", "Miner"));
    if (!buf) continue; // e.g. hair styles without a shade sheet
    const layerCanvas = swapPalette(await bitmapOf(buf), from, to);
    if (!out) {
      out = document.createElement("canvas");
      out.width = layerCanvas.width;
      out.height = layerCanvas.height;
    }
    out.getContext("2d")!.drawImage(layerCanvas, 0, 0);
  }
  return out!;
}
