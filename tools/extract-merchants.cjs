// Reads the merchants from your own Core Keeper export and writes src/merchantsData.ts (names, numbers and sprite rects only; no game
// files are copied). Usage: node tools/extract-merchants.cjs <path to ExportedProject/Assets>
const fs = require("fs"), path = require("path");
const A = process.argv[2];
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-merchants.cjs <ExportedProject/Assets>"); process.exit(1); }
const read = (d, f) => fs.readFileSync(path.join(A, d, f), "utf8");
const guidOf = new Map();
for (const dir of ["Sprite", "Texture2D"]) for (const f of fs.readdirSync(path.join(A, dir)))
  if (dir === "Texture2D" ? f.endsWith(".png.meta") : /(merchant|fisher).*\.meta$/i.test(f)) { const m = /guid: (\w+)/.exec(read(dir, f)); if (m) guidOf.set(m[1], f.slice(0, -5)); }
const texSize = (f) => { const b = fs.readFileSync(path.join(A, "Texture2D", f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
// a sprite as [x, y from the top, w, h, pivot x, pivot y]
const sprite = (f) => {
  const t = read("Sprite", f), r = /m_Rect:[\s\S]*?height: \S+/.exec(t)[0], n = (k) => Number(new RegExp("\\b" + k + ": (\\S+)").exec(r)[1]);
  const file = guidOf.get(/texture: \{fileID: \d+, guid: (\w+)/.exec(t)[1]), pv = /m_Pivot: \{x: ([\d.e-]+), y: ([\d.e-]+)/.exec(t);
  const [x, y, w, h] = [n("x"), n("y"), n("width"), n("height")];
  return { file, rect: [x, texSize(file)[1] - y - h, w, h, Number(pv[1]), Number(pv[2])] };
};
// a clip's sprite tracks, by the last part of their path
const clip = (name) => {
  const t = read("AnimationClip", name + ".anim"), out = {};
  const pptr = t.split("m_PPtrCurves:")[1].split("m_SampleRate:")[0];
  for (const m of pptr.matchAll(/curve:([\s\S]*?)attribute: m_Sprite\s+path: (.*)/g)) {
    const keys = [...m[1].matchAll(/time: (\S+)\s+value: \{fileID: -?\d+, guid: (\w+)/g)].map((k) => ({ t: Number(k[1]), ...sprite(guidOf.get(k[2])) }));
    out[m[2].trim().split("/").pop()] = { file: keys[0].file, keys: keys.map((k) => [Number(k.t.toFixed(4)), ...k.rect]) };
  }
  return { stop: Number(/m_StopTime: (\S+)/.exec(t)[1]), loop: /m_LoopTime: 1/.test(t), tracks: out };
};
const names = Object.fromEntries([...read("StreamingAssets/Conf/ID", "ObjectID.json").matchAll(/"(\w+)":\s*(\d+)/g)].map((m) => [m[1], Number(m[2])])); // (the file has no commas)
const nameOf = (id) => Object.keys(names).find((k) => names[k] === id);
const LIST = [["SlimeMerchant", "SlimeOil", "SlimeMerchant"], ["CavelingMerchant", "MysteriousIdol", "Merchant"], ["FishingMerchant", "PileOfChum", "FishingMerchant"]];
const rows = LIST.map(([name, item, clips]) => {
  const e = read("GameObject", name + "Entity.prefab"), g = (k) => Number(new RegExp("\\b" + k + ": (\\S+)").exec(e)[1]);
  const stock = [...e.matchAll(/objectID: (\d+)\s+amount: (\d+)\s+requirementToBeAvailable: (\d+)/g)].map((m) => [nameOf(Number(m[1])), Number(m[2]), Number(m[3])]);
  return { name, id: names[name], item, stock, speed: g("speed"), walk: [g("minWalkDistance"), g("maxWalkDistance")], walkMax: g("maxWalkDuration"), idle: [g("minIdleDuration"), g("maxIdleDuration")],
    stop: g("distanceToStartIdle"), clips: { idle: clip(clips + "IdleR"), move: clip(clips + "MoveR"), wave: clip(clips + "WaveR") } };
});
// the later ones are drawn by sprite objects: strips of frames, some seen from the front, the side and behind
// [decompiled: PugSprite FrameAnimation: a frame shows 1 + holdFrames ticks]. What they do when they have news is put together from
// the animations it goes through; the Crystal Merchant's scanner shows its picture while it looks at it
const anims = (asset) => {
  const t = read("Data/SpriteAsset", asset + ".asset"), sec = t.split(/\n  m_animations:\s*\n/)[1], out = {};
  for (const a of sec.split(/- m_guid: /).slice(1)) {
    const views = {}, texs = [...a.matchAll(/texture: \{fileID: \d+, guid: (\w{32})[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: (\w{32}))?[^\n]*\n[^\n]*\n\s+pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/g)];
    const frames = Number(/srcFrameCount: (\d+)/.exec(a)[1]), fps = Number(/\n\s+fps: ([\d.]+)/.exec(a)[1]), hold = [...a.matchAll(/holdFrames: (\d+)/g)].slice(0, frames).map((m) => Number(m[1]));
    for (const m of texs) {
      const file = guidOf.get(m[1]), [w, h] = texSize(file), side = /_(side|up)\.png$/.exec(file)?.[1];
      views[side ? "_" + side : ""] = { file, glow: m[2] ? guidOf.get(m[2]) : undefined, w: w / frames, h, pv: [Number(m[3]), Number(m[4])] };
    }
    const starts = []; let at = 0; for (let i = 0; i < frames; i++) { starts.push(at / fps); at += 1 + (hold[i] ?? 0); }
    out[guidOf.get(texs[0][1]).replace(/\.png$/, "").split("_").pop()] = { views, starts, stop: at / fps, loop: /\n\s+loop: 1/.test(a) };
  }
  return out;
};
const R4 = (v) => Number(v.toFixed(4));
const strip = (a, v, t0 = 0) => a.starts.map((t, k) => [R4(t + t0), Math.round(k * v.w), 0, v.w, v.h, v.pv[0], v.pv[1]]);
const later = (asset, emote) => {
  const all = anims(asset), clips = {}, views = Object.keys(all.idle.views);
  for (const v of views) for (const [name, parts] of [["idle", ["idle"]], ["move", ["move"]], ["wave", emote]]) {
    let t0 = 0; const keys = [], glow = [];
    for (const p of parts) { const a = all[p], q = a.views[v]; const ks = strip(a, q, t0); keys.push(...ks.map((k) => [...k, q.file])); if (q.glow) glow.push(...ks.map((k) => [...k, q.glow])); t0 += a.stop; }
    const track = (ks) => ({ file: ks[0][7], keys: ks.map((k) => (k[7] === ks[0][7] ? k.slice(0, 7) : k)) });
    clips[name + v] = { stop: R4(t0), loop: name !== "wave", tracks: { SR: track(keys), ...(glow.length ? { Glow: track(glow) } : {}) } };
  }
  return clips;
};
const LATER = [["CrystalMerchant", "CrystalMerchantSpawnItem", "crystalMerchant", ["putSpearAway", "compass", "pullSpearOut"]], ["VoidMerchant", "VoidMerchantIdol", "voidMerchant", ["emote"]], ["CobraMerchant", "CobraMerchantIdol", "cobraMerchant", ["idleEmote1"]]];
for (const [name, item, asset, emote] of LATER) {
  const e = read("GameObject", name + "Entity.prefab"), g = (k) => Number(new RegExp("\\b" + k + ": (\\S+)").exec(e)[1]);
  const stock = [...e.matchAll(/objectID: (\d+)\s+amount: (\d+)\s+requirementToBeAvailable: (\d+)/g)].filter((m) => m[1] !== "0").map((m) => [nameOf(Number(m[1])), Number(m[2]), Number(m[3])]);
  const clips = later(asset, emote);
  if (name === "CrystalMerchant") {
    // the scanner's picture opens as the compass' "scanStart" frame comes on and folds up at "scanEnd"
    const c = anims(asset), h = anims("crystalMerchantHologram"), t0 = c.putSpearAway.stop, on = t0 + c.compass.starts[9], off = t0 + c.compass.starts[10] + 0; // [data: eventMask 1 on frame 9, 2 on frame 10]
    for (const v of ["", "_side", "_up"]) {
      const ks = [[0, 0, 0, 1, 1, 0, 0]], put = (a, at, until) => { for (let t = at; t < until - 1e-6; t += a.stop) for (const k of strip(a, a.views[v], t)) if (k[0] < until) ks.push([...k, a.views[v].file]); };
      put(h.scanStart, on, on + h.scanStart.stop); put(h.scanLoop, on + h.scanStart.stop, off); put(h.scanEnd, off, off + h.scanEnd.stop); ks.push([R4(off + h.scanEnd.stop), 0, 0, 1, 1, 0, 0]);
      clips["wave" + v].tracks.Holo = { file: "crystalMerchantHologram_staticTexture.png", keys: ks };
    }
  }
  rows.push({ name, id: names[name], item, stock, speed: g("speed"), walk: [g("minWalkDistance"), g("maxWalkDistance")], walkMax: g("maxWalkDuration"), idle: [g("minIdleDuration"), g("maxIdleDuration")], stop: g("distanceToStartIdle"), clips });
}
const lib = require(path.join(path.dirname(__dirname), ".claude/skills/cavekit-port/scripts/_lib.cjs"));
const CANT = String(lib.unityFileID("", "CantBeSoldAuthoring")), cant = []; // (a class in a DLL goes by the MD4 of its name)
const mults = {};
for (const f of fs.readdirSync(path.join(A, "GameObject"))) if (f.endsWith("Entity.prefab")) {
  const e = read("GameObject", f), m = Number(/buyValueMultiplier: (\S+)/.exec(e)?.[1] ?? 1);
  if (e.includes("fileID: " + CANT + ",")) cant.push(f.slice(0, -13));
  if (m !== 1) mults[f.slice(0, -13)] = m;
}
fs.writeFileSync(path.join(path.dirname(__dirname), "src", "merchantsData.ts"), `// Generated by tools/extract-merchants.cjs [data: <name>Entity.prefab, AnimationClip, Sprite]. Don't edit by hand.
export type MerchantClip = { stop: number; loop: boolean; tracks: Record<string, { file: string; keys: (number | string)[][] }> }; // keys: time, x, y, w, h, pivot x, pivot y (and the picture, if it's another one)
export type MerchantRow = { name: string; id: number; item: string; stock: [string, number, number][]; speed: number; walk: number[]; walkMax: number; idle: number[]; stop: number; clips: Record<"idle" | "move" | "wave", MerchantClip> & Record<string, MerchantClip> };
export const MERCHANT_ROWS: MerchantRow[] = [
${rows.map((r) => "  " + JSON.stringify(r) + ",").join("\n")}
];
// items whose buying price isn't just 5 times what they sell for [data: InventoryItemAuthoring.buyValueMultiplier]
export const BUY_MULT: Record<string, number> = ${JSON.stringify(mults)};
// what no merchant takes [data: CantBeSoldAuthoring]
export const CANT_SELL: string[] = ${JSON.stringify(cant)};
`);
console.log(rows.map((r) => `${r.name}: ${r.stock.length} items, ${Object.values(r.clips).map((c) => Object.entries(c.tracks).map(([k, v]) => k + " " + v.keys.length).join("+")).join(" | ")}`).join("\n"), Object.keys(mults).length, "multipliers");
