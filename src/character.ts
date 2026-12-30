import { HAIR_STYLES } from "./config";
import { bitmapOf } from "./assets";
import type { WornLook } from "./looksData";
import { type Palettes, loadPalettes, swapPalette } from "./palette";

// How a character looks, like the game's customization: body type, hair style, and an index into
// each kind's palette list (skin, eyes, hair, shirt, pants). The hair shade uses the skin's index
// (both lists have 4 entries).
export type Look = { body: number; hairStyle: number; skin: number; eyes: number; hair: number; shirt: number; pants: number };
export const defaultLook = (): Look => ({ body: 0, hairStyle: 1, skin: 0, eyes: 0, hair: 0, shirt: 0, pants: 0 });

// The six characters of the game's cover picture; -1: any [data: PlayerKeyArtTable.asset, as places in the game's own lists]
const COVER_LOOKS: [number, number, number, number, number, number, number][] = [ // body, hair style, skin, eyes, hair, shirt, trousers
  [0, 1, 0, 0, 0, 6, 1], [1, 7, 0, 3, 4, 7, 3], [1, 9, 1, 3, 6, 2, 4], [0, 3, 1, 12, -1, 0, 2], [0, 3, 1, 1, -1, 0, 2], [0, 2, 3, 0, 1, 1, 3],
];
export const isCoverLook = (l: Look) => COVER_LOOKS.some((c) => [l.body, l.hairStyle, l.skin, l.eyes, l.hair, l.shirt, l.pants].every((v, i) => c[i] < 0 || c[i] === v));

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
// worn: the helmet, chest piece and trousers, which go over it all; some hide the hair, shirt or trousers under them
// [decompiled: PlayerController.RefreshCustomization]
const CELL = 26;
// the cells of the sheet that face north (the clips of config.ts and the fishing poses): some helmets go behind the head there
const facesNorth = (c: number, r: number) => (r === 0 && c === 2) || r === 3 || (r === 4 && (c === 4 || c === 5 || c === 8)) || (r === 5 && c === 5);
export async function buildCharacter(assets: Record<string, ArrayBuffer>, lookIn: Partial<Look> = defaultLook(), worn: (WornLook | undefined)[] = []): Promise<HTMLCanvasElement> {
  const look = normalizeLook(lookIn);
  const pal = getPalettes(assets);
  const female = look.body === 1 && !!assets["MinerFemale_skin.png"];
  const prefix = female ? "MinerFemale" : "Miner";
  const layer = (kind: keyof Palettes, i: number): [number[], number[]] => {
    const p = pal[kind];
    const opt = p?.options[Math.min(i, (p?.options.length ?? 1) - 1)];
    return p && opt ? [p.source, opt] : [[], []];
  };
  const [helm, chest, legs] = worn, hairShown = helm ? helm.hair ?? 2 : 2;
  const parts: [string, [number[], number[]]][] = [
    [`${prefix}_skin.png`, layer("BodySkin", look.skin)],
    ...(hairShown ? [[`Miner_hairShade${look.hairStyle}.png`, layer("HairShade", look.skin)] as [string, [number[], number[]]]] : []),
    [`${female ? "MinerFemale" : "Miner"}_eyes.png`, layer("EyeSkin", look.eyes)],
    ...(hairShown ? [[`Miner_hair${look.hairStyle}${hairShown === 1 ? "_helm" : ""}.png`, layer("HairSkin", look.hair)] as [string, [number[], number[]]]] : []),
    ...(legs?.hide ? [] : [["Miner_pants.png", layer("PantsSkin", look.pants)] as [string, [number[], number[]]]]),
    ...(chest?.hide ? [] : [[`${female ? "MinerFemale" : "Miner"}_shirt.png`, layer("ShirtSkin", look.shirt)] as [string, [number[], number[]]]]),
  ];
  let out: HTMLCanvasElement | null = null;
  const shut = document.createElement("canvas"); // standing with closed eyes, as you sleep [data: MinerSleepD: the Eyes are off]
  shut.width = CELL * 2; shut.height = CELL; // (from the front, from the side)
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
    if (!/_eyes/.test(file)) shut.getContext("2d")!.drawImage(layerCanvas, 0, 0);
  }
  for (const l of [legs, chest, helm]) if (l && assets[l.file]) { const pic = await bitmapOf(assets[l.file]); await putOn(out!, pic, l); await putOn(shut, pic, l); }
  // it goes on a row of its own under the sheet
  const all = document.createElement("canvas");
  all.width = out!.width; all.height = out!.height + CELL;
  all.getContext("2d")!.drawImage(out!, 0, 0);
  all.getContext("2d")!.drawImage(shut, 0, out!.height);
  return all;
}
async function putOn(out: HTMLCanvasElement, pic: CanvasImageSource & { width: number; height: number }, l: WornLook) {
  const ctx = out.getContext("2d")!, [ox, oy] = l.off ?? [0, 0];
  if (!l.off && !l.behind) { ctx.drawImage(pic, 0, 0); return; }
  for (let r = 0; r * CELL < out.height; r++) for (let c = 0; c * CELL < out.width; c++) {
    ctx.save();
    ctx.beginPath(); ctx.rect(c * CELL, r * CELL, CELL, CELL); ctx.clip();
    if (l.behind && facesNorth(c, r)) ctx.globalCompositeOperation = "destination-over";
    ctx.drawImage(pic, c * CELL, r * CELL, CELL, CELL, c * CELL + ox, r * CELL - oy, CELL, CELL);
    ctx.restore();
  }
}
// your eyes shine a little by themselves, so they show in the dark: their own colours x 0.2078 [data: Player defaultEyeEmissive;
// decompiled: PlayerController.UpdateConditionsVisuals], not through the hair or a helmet
export async function buildEyeGlow(assets: Record<string, ArrayBuffer>, lookIn: Partial<Look>, helm?: WornLook): Promise<HTMLCanvasElement | null> {
  const look = normalizeLook(lookIn), buf = (look.body === 1 && find(assets, "MinerFemale_eyes.png")) || find(assets, "Miner_eyes.png");
  if (!buf) return null;
  const p = getPalettes(assets).EyeSkin, opt = p?.options[Math.min(look.eyes, p.options.length - 1)];
  const pic = swapPalette(await bitmapOf(buf), p && opt ? p.source : [], p && opt ? opt : []);
  const out = document.createElement("canvas"); out.width = pic.width; out.height = pic.height;
  const ctx = out.getContext("2d")!;
  ctx.drawImage(pic, 0, 0);
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = "rgba(0,0,0,0.507)"; ctx.fillRect(0, 0, out.width, out.height); // (0.2078 in linear light is 0.493 of the picture's own)
  ctx.globalCompositeOperation = "destination-out";
  const shown = helm ? helm.hair ?? 2 : 2, hair = shown ? find(assets, `Miner_hair${look.hairStyle}${shown === 1 ? "_helm" : ""}.png`) : undefined;
  if (hair) ctx.drawImage(await bitmapOf(hair), 0, 0);
  if (helm && assets[helm.file]) ctx.drawImage(await bitmapOf(assets[helm.file]), ...(helm.off ? [helm.off[0], -helm.off[1]] as const : [0, 0] as const));
  return out;
}
// what shines of the clothes, on a sheet of its own; null when nothing does
// redEyes: whose eyes glow red [data: Player redGlowEyeEmissive 5.99, 0, 0; decompiled: UpdateConditionsVisuals]
export async function buildClothesGlow(assets: Record<string, ArrayBuffer>, worn: (WornLook | undefined)[], redEyes?: Partial<Look>): Promise<HTMLCanvasElement | null> {
  let out: HTMLCanvasElement | null = null;
  const look = redEyes && normalizeLook(redEyes), eyes = look && ((look.body === 1 && find(assets, "MinerFemale_eyes.png")) || find(assets, "Miner_eyes.png"));
  if (look && eyes) {
    const pic = await bitmapOf(eyes);
    out = document.createElement("canvas"); out.width = pic.width; out.height = pic.height;
    const ctx = out.getContext("2d")!;
    ctx.drawImage(pic, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "#ff0000"; ctx.fillRect(0, 0, out.width, out.height);
    // not through the hair or a helmet
    ctx.globalCompositeOperation = "destination-out";
    const shown = worn[0] ? worn[0].hair ?? 2 : 2, hair = shown ? find(assets, `Miner_hair${look.hairStyle}${shown === 1 ? "_helm" : ""}.png`) : undefined;
    if (hair) ctx.drawImage(await bitmapOf(hair), 0, 0);
    if (worn[0] && assets[worn[0].file]) ctx.drawImage(await bitmapOf(assets[worn[0].file]), ...(worn[0].off ? [worn[0].off[0], -worn[0].off[1]] as const : [0, 0] as const));
    ctx.globalCompositeOperation = "source-over";
  }
  for (const l of [worn[2], worn[1], worn[0]]) if (l?.glow && assets[l.glow]) {
    const pic = await bitmapOf(assets[l.glow]);
    if (!out) { out = document.createElement("canvas"); out.width = pic.width; out.height = pic.height; }
    await putOn(out, pic, { ...l, behind: undefined });
  }
  return out;
}
