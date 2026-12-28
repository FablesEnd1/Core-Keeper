// How each projectile shines: which are drawn without the room's light and in what colour, and the light they throw.
// Writes src/shotGlow.ts (numbers only). Run: node tools/extract-shots.cjs <path to ExportedProject/Assets>
const fs = require("fs"), path = require("path"), readPng = require("./png.cjs");
const L = require("../.claude/skills/cavekit-port/scripts/_lib.cjs");
const A = process.argv[2] || L.ASSETS, read = (...p) => fs.readFileSync(path.join(A, ...p), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
const guidOf = (dir, ext) => Object.fromEntries(fs.readdirSync(path.join(A, dir)).filter((f) => f.endsWith(ext + ".meta")).map((f) => [/guid: ([0-9a-f]{32})/.exec(read(dir, f))[1], f.slice(0, -5)]));
const mats = guidOf("Material", ".mat"), pngs = guidOf("Texture2D", ".png"), prefabs = guidOf("GameObject", ".prefab");
// data blocks by their address
const byAddr = (dir, pick) => {
  const o = {};
  (function walk(d) {
    for (const f of fs.readdirSync(path.join(A, d), { withFileTypes: true })) {
      const p = d + "/" + f.name;
      if (f.isDirectory()) { walk(p); continue; }
      if (!f.name.endsWith(".asset")) continue;
      const t = read(p), m = /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(t);
      if (m) o[m[1]] = pick(t);
    }
  })(dir);
  return o;
};
const TEX = /texture: \{fileID: \d+, guid: (\w{32})[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: (\w{32}))?/;
const sheets = byAddr("Data/SpriteAsset", (t) => {
  // (flying is the idle animation where there are several)
  const an = t.indexOf("m_animations:"), all = an >= 0 ? [...t.slice(an).matchAll(new RegExp(TEX, "g"))] : [], m = all.find((q) => /_idle/.test(pngs[q[1]])) || all[0] || TEX.exec(t);
  return m && { file: pngs[m[1]], emis: pngs[m[2]], frames: an >= 0 && TEX.test(t.slice(an)) ? Number(/srcFrameCount: (\d+)/.exec(t)?.[1] ?? 1) : 1 };
});
const gfx = byAddr("Data/GraphicalObjectDataBlock", (t) => prefabs[/prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(t)?.[1]]);
const effects = byAddr("Data/ParticleEffectDataBlock", (t) => /\n  m_Name: (\S+)/.exec(t)?.[1]);
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), r4 = (v) => +v.toFixed(4);
const col = (t, k) => new RegExp("\\n  " + k + ": \\{r: ([-\\d.e]+), g: ([-\\d.e]+), b: ([-\\d.e]+), a: ([-\\d.e]+)").exec(t)?.slice(1).map(Number) ?? [1, 1, 1, 1];
// an emitter's average light over its rectangle [data: shader SpriteObject/StandardCK, unlit: max(picture x colour - em, 0) x alpha + em]
const light = (sh, c, e) => {
  const p = sh.file && readPng(path.join(A, "Texture2D", sh.file)), q = sh.emis && readPng(path.join(A, "Texture2D", sh.emis)), sum = [0, 0, 0, 0];
  if (!p) return null;
  const w = Math.floor(p.w / sh.frames), at = (g, x, y, k) => (g && x < g.w && y < g.h ? g.px[(y * g.w + x) * 4 + k] / 255 : 0);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) {
    if (k === 3) { sum[3] += at(p, x, y, 3) * c[3]; continue; }
    const em = lin(at(q, x, y, k)) * at(q, x, y, 3) * e[k];
    sum[k] += Math.max(lin(at(p, x, y, k)) * lin(c[k]) - em, 0) * at(p, x, y, 3) * c[3] + em;
  }
  return { w: w / 16, h: p.h / 16, rgb: sum.map((v) => v / (w * p.h)) };
};
// (the file misses commas, so it is no JSON a parser takes)
const ids = Object.fromEntries([...read("StreamingAssets/Conf/ID/ObjectID.json").matchAll(/"(\w+)"\s*:\s*(-?\d+)/g)].map((m) => [m[1], Number(m[2])]));
const GO = /m_GameObject: \{fileID: (-?\d+)/, UP = /m_Father: \{fileID: (-?\d+)/;
const out = {}, odd = [];
for (const f of Object.values(prefabs)) {
  if (!/Projectile/.test(f) || !/Entity/.test(f) || / \(/.test(f)) continue;
  const t = read("GameObject", f), g = gfx[/graphicalRef:\s+m_address:\s+m_low: (-?\d+)/.exec(t)?.[1]];
  const id = Number(/\n\s+objectID: (\d+)/.exec(t)?.[1] ?? 0) || ids[f.replace(/Entity.*$/, "")];
  if (!id || !g) { odd.push(f); continue; }
  const docs = {}, tr = {};
  for (const d of read("GameObject", g).split(/^--- !u!\d+ &/m).slice(1)) { const k = /^-?\d+/.exec(d)[0]; docs[k] = d; if (/^-?\d+[^\n]*\nTransform:/.test(d)) tr[GO.exec(d)[1]] = k; }
  const scale = (go) => { let x = 1, y = 1; for (let k = tr[go]; docs[k]; k = UP.exec(docs[k])[1]) { const m = /m_LocalScale: \{x: ([-\d.e]+), y: ([-\d.e]+)/.exec(docs[k]); x *= Math.abs(m[1]); y *= Math.abs(m[2]); } return [x, y]; };
  const live = (go) => { for (let k = tr[go]; docs[k]; k = UP.exec(docs[k])[1]) if (/m_IsActive: 0/.test(docs[GO.exec(docs[k])[1]])) return false; return true; };
  const row = {};
  for (const d of Object.values(docs)) {
    if (!/\n  emissiveColor:/.test(d) || /m_Enabled: 0/.test(d)) continue;
    const e = col(d, "emissiveColor"), sh = sheets[/m_assetRef:\s+m_address:\s+m_low: (-?\d+)/.exec(d)?.[1]], mat = mats[/\n  material: \{fileID: \d+, guid: (\w+)/.exec(d)?.[1]], go = GO.exec(d)[1];
    if (!sh || !mat || !live(go)) continue;
    if (/Indirect Light Emitter/.test(mat)) { const l = light(sh, col(d, "color"), e), s = scale(go); if (l && l.rgb.some((v) => v > 0)) row.light ??= [l.w * s[0], l.h * s[1], ...l.rgb].map(r4); }
    // the unlit ones shine where their glow map is their own picture
    else if (/Unlit/.test(mat)) { if (sh.emis === sh.file) row.shine ??= e.slice(0, 3).map(r4); else { row.shine ??= [1, 1, 1]; if (sh.emis) row.glow ??= [sh.emis, ...e.slice(0, 3).map(r4)]; } }
    // a lit one whose glow map is its own picture shines the same way, as next to nothing of it is left to the room's light; another map lies on top
    else if (sh.emis && e.some((v, i) => i < 3 && v > 0)) { if (sh.emis === sh.file) row.shine ??= e.slice(0, 3).map(r4); else row.glow ??= [sh.emis, ...e.slice(0, 3).map(r4)]; }
  }
  // what trails behind it, each with how high above the ground
  const up = (go) => { let y = 0; for (let k = tr[go]; docs[k]; k = UP.exec(docs[k])[1]) if (docs[UP.exec(docs[k])[1]]) y += Number(/m_LocalPosition: \{x: [-\d.e]+, y: ([-\d.e]+)/.exec(docs[k])[1]); return y; };
  for (const d of Object.values(docs)) if (/\n  particleEffects:/.test(d) && !/m_Enabled: 0/.test(d) && live(GO.exec(d)[1]))
    for (const m of d.matchAll(/particleRef:\s+m_address:\s+m_low: (-?\d+)/g)) if (effects[m[1]]) (row.trail ??= []).push([effects[m[1]], r4(up(GO.exec(d)[1]))]);
  // (two prefabs can share an id: the one with the object's own name counts)
  const own = ids[f.replace(/Entity.*$/, "")] === id;
  if (own || !out[id]) { if (row.shine || row.glow || row.light || row.trail) out[id] = row; else if (own) delete out[id]; }
}
if (Object.keys(out).length < 20) throw new Error("too few projectiles read");
fs.writeFileSync(process.argv[3] || path.join(__dirname, "..", "src", "shotGlow.ts"), `// Generated by tools/extract-shots.cjs from the player's own Core Keeper export: numbers only. Don't edit by hand.
// by projectile object id. shine: it ignores the room's light and shows the brighter of its picture and its picture x this (linear light);
// glow: the picture that shines on top of it, and in what colour; light: what it throws around it: [width, height in tiles, r, g, b, how much of what lies under it it covers];
// trail: the effects that follow it, and how high above the ground
export const SHOT_GLOW: Record<number, { shine?: [number, number, number]; glow?: [string, number, number, number]; light?: [number, number, number, number, number, number]; trail?: [string, number][] }> = {
${Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n")}
};
`);
console.log(Object.keys(out).length, "projectiles; not read:", odd.join(", ") || "none");
