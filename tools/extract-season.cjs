// Reads what changes with the time of year from your own Core Keeper export and writes src/seasonData.ts (names and numbers only; no
// game files are copied): what creatures and pots drop in a season, what is in the presents, the seasonal merchant and the
// pictures a season puts in place of the usual ones. Usage: node tools/extract-season.cjs <path to ExportedProject/Assets>
const fs = require("fs"), path = require("path");
const A = process.argv[2];
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-season.cjs <ExportedProject/Assets>"); process.exit(1); }
const read = (d, f) => fs.readFileSync(path.join(A, d, f), "utf8").replace(/\r/g, "");
const names = {};
for (const m of read("StreamingAssets/Conf/ID", "ObjectID.json").matchAll(/"(\w+)"\s*:\s*(-?\d+)/g)) names[m[2]] = m[1];

// ---------- drops, presents, prices ----------
const loot = {}, open = {}, costs = {};
for (const f of fs.readdirSync(path.join(A, "GameObject"))) {
  if (!/(Entity|Workbench)\.prefab$/.test(f)) continue; // (some of the workbenches' files lack the "Entity")
  const t = read("GameObject", f), id = /\n\s+objectID: (\d+)\n\s+initialAmount/.exec(t)?.[1];
  if (!id) continue;
  const need = /requiredObjectsToCraft:([\s\S]*?)\n\s+craftingTime:/.exec(t);
  if (need) { const c = [...need[1].matchAll(/objectID: (\d+)[\s\S]*?amount: (\d+)/g)].map((m) => [names[m[1]], Number(m[2])]); if (c.length) costs[names[id]] ??= c; }
  const i = t.indexOf("hasSeasonalLoot: 1");
  if (i >= 0) for (const b of t.slice(i, t.indexOf("hasLootDropsOnUse", i)).split(/- season: /).slice(1)) {
    const s = parseInt(b, 10), drops = [...b.matchAll(/lootDropID: (\d+)\n\s+amount: (\d+)\n\s+chance: ([\d.]+)/g)].map((m) => [names[m[1]], Number(m[2]), Number(m[3])]);
    if (s && drops.length) (loot[id] ??= {})[s] ??= drops;
  }
  const on = /hasLootDropsOnUse: 1\s+onUseLootDrops:\s+lootTableID: (\d+)/.exec(t);
  if (on && on[1] !== "0") open[names[id]] = Number(on[1]);
}
const merchant = read("GameObject", "SeasonalMerchantEntity.prefab");
const sells = [...merchant.slice(merchant.indexOf("canCraftObjects:")).matchAll(/- objectID: (\d+)\n\s+moddedObjectID:[^\n]*\n\s+amount: (\d+)/g)].map((m) => names[m[1]]).filter((o) => costs[o]);

// ---------- pictures ----------
const texOf = {};
for (const f of fs.readdirSync(path.join(A, "Texture2D"))) if (f.endsWith(".png.meta")) { const m = /guid: (\w+)/.exec(read("Texture2D", f)); if (m) texOf[m[1]] = f.slice(0, -5); }
const size = (f) => { const b = fs.readFileSync(path.join(A, "Texture2D", f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const pic = /texture: \{fileID: \d+(?:, guid: (\w+))?[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: (\w+))?[^\n]*\n[^\n]*\n\s+pivot: \{x: ([\d.e-]+), y: ([\d.e-]+)/g;
const pics = (t) => [...t.matchAll(pic)].map((m) => ({ file: texOf[m[1]], glow: texOf[m[2]], px: Number((+m[3]).toFixed(4)), py: Number((+m[4]).toFixed(4)) }));
// a sprite asset or skin: its still picture (with variants), and its animations by their guid
const sheets = (t) => {
  const cut = t.search(/\n\s+m_(animations|replacementData):/), out = { "": pics(t.slice(t.search(/m_static(SpriteData|ReplacementData):/), cut)) };
  for (const b of t.slice(cut).split(/\n\s*- m_guid: /).slice(1)) out[b.slice(0, 36)] = pics(b);
  return out;
};
const address = (t, key) => { const m = new RegExp(key + ":\\s+m_address:\\s+m_low: (-?\\d+)\\s+m_high: (-?\\d+)").exec(t); return m && m[1] + "," + m[2]; };
const assets = {};
for (const f of fs.readdirSync(path.join(A, "Data/SpriteAsset"))) if (f.endsWith(".asset")) {
  const t = read("Data/SpriteAsset", f), m = /m_overload:[\s\S]*?\n {2}m_address:\s+m_low: (-?\d+)\s+m_high: (-?\d+)/.exec(t);
  if (m) assets[m[1] + "," + m[2]] = t;
}
// [data: each prefab's SpriteSkinFromEntityAndSeason] by season number; after the > the skin it wears the rest of the year, if any
const SKINS = { 3: ["slimeBlob_snowman", "slimeBlob_carrots>slimeBlob_red", "shroomanSantaHat", "caveling_gingerbread", "cavelingBruteBaker", "cavelingShaman_christmas", "core_christmas", "coreBase_christmas", "coreRoot_christmas",
  "slimeBossStatue_christmas", "larvaBossStatue_christmas", "hiveBossStatue_christmas", "plant_rootChristmas>plant_root"],
  2: ["bigLarvaVampire", "caveling_ghost", "cavelingShaman_halloween", "cavelingBruteHalloween", "hiveVein_halloween", "hiveVeinLarge_Halloween"] };
const skins = {};
for (const [s, list] of Object.entries(SKINS)) for (const pair of list) {
  const [n, usual] = pair.split(">");
  const t = read("Data/SpriteAssetSkin", n + ".asset"), base = usual ? read("Data/SpriteAssetSkin", usual + ".asset") : assets[address(t, "m_targetAssetRef")];
  if (!base) { console.warn("no base for", n); continue; }
  const from = sheets(base), to = sheets(t);
  for (const g in to) to[g].forEach((k, i) => {
    const b = from[g]?.[i];
    if (!b?.file || !k.file || b.file === k.file) return;
    const same = String(size(b.file)) === String(size(k.file));
    (skins[s] ??= {})[b.file] = same ? [k.file] : [k.file, ...size(k.file), k.px, k.py];
    if (b.glow && k.glow && b.glow !== k.glow) skins[s][b.glow] = same ? [k.glow] : [k.glow, ...size(k.glow), k.px, k.py];
  });
}

// ---------- the merchant: [file, glow file, width of a frame, height, pivot x, pivot y] for the front, side and back ----------
const own = read("Data/SpriteAsset", "seasonalMerchant.asset"), base = sheets(own), info = {};
for (const b of own.slice(own.indexOf("m_animations:")).split(/\n\s*- m_guid: /).slice(1)) {
  const file = pics(b)[0]?.file ?? "", kind = /_move/.test(file) ? "move" : /Emote1/.test(file) ? "wave" : /Emote2/.test(file) ? "wave2" : "idle";
  info[b.slice(0, 36)] = { kind, n: Number(/srcFrameCount: (\d+)/.exec(b)[1]), fps: Number(/fps: ([\d.]+)/.exec(b)[1]), hold: [...b.matchAll(/holdFrames: (\d+)/g)].map((m) => Number(m[1])) };
}
const looks = {};
for (const [s, file] of [[0, null], [1, "easter"], [2, "halloween"], [3, "christmas"], [4, "valentines"], [5, "birthday"], [7, "lunar"]]) {
  const own2 = file ? sheets(read("Data/SpriteAssetSkin", `seasonalMerchant_${file}.asset`)) : base;
  for (const [g, a] of Object.entries(info)) {
    if (a.kind === (s === 7 ? "wave" : "wave2")) continue; // [decompiled: SeasonalMerchant.HandleAnimationTrigger]
    const p = own2[g]?.some((q) => q.file) ? own2[g] : base[g];
    (looks[s] ??= {})[a.kind === "wave2" ? "wave" : a.kind] = p.map((q) => { const [w, h] = size(q.file); return [q.file, q.glow ?? "", w / a.n, h, q.px, q.py]; });
  }
}
const times = {};
for (const a of Object.values(info)) { let at = 0; times[a.kind] = [a.hold.map((h) => { const t = at; at += (1 + h) / a.fps; return Number(t.toFixed(4)); }), 0]; times[a.kind][1] = Number(at.toFixed(4)); }

const rows = (o) => Object.entries(o).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n");
fs.writeFileSync(path.join(path.dirname(__dirname), "src", "seasonData.ts"), `// Generated by tools/extract-season.cjs from the player's own Core Keeper export: names and numbers only. Don't edit by hand.
// Seasons by the game's numbers: 1 Easter, 2 Halloween, 3 Christmas, 4 Valentine, 5 Anniversary, 6 Cherry blossom, 7 Lunar New Year
// What a thing also drops in a season, by its object number [data: DropLootAuthoring.seasonalLootDrops]: item, how many, chance
export const SEASON_LOOT: Record<number, Record<number, [string, number, number][]>> = {
${rows(loot)}
};
// what you open, and the loot table in it [data: onUseLootDrops]
export const OPENS: Record<string, number> = ${JSON.stringify(open)};
// the seasonal merchant's wares in order, and what they cost [data: SeasonalMerchantEntity canCraftObjects, requiredObjectsToCraft]
export const SEASON_WARES: [string, [string, number][]][] = ${JSON.stringify(sells.map((o) => [o, costs[o]]))};
// pictures a season puts in place of others: the new file, and when it is cut differently its width, height and pivot
export const SEASON_SKINS: Record<number, Record<string, [string, number?, number?, number?, number?]>> = {
${rows(skins)}
};
// the seasonal merchant by season (0: none): each animation from the front, the side and the back: file, glow, frame size, pivot
export type SeasonPic = [string, string, number, number, number, number];
export const SEASON_LOOKS: Record<number, Record<string, SeasonPic[]>> = {
${rows(looks)}
};
// when each frame of an animation starts, and how long it takes
export const SEASON_TIMES: Record<string, [number[], number]> = ${JSON.stringify(times)};
`);
console.log(Object.keys(loot).length, "droppers", JSON.stringify(open), sells.length, "wares", Object.entries(skins).map(([s, v]) => `${s}: ${Object.keys(v).length}`).join(" "), JSON.stringify(times));
