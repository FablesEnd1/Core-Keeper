// Pictures of the creatures made of turning pieces: the Atlantean Worm and the nilipede.
//   node tools/extract-worm.cjs <Assets>   ->   src/wormData.ts
// Each SpriteAsset holds one picture per 18 degrees (the static picture, then its variants), each with its own pivot.
// Only names and numbers are written. [data: Data/SpriteAsset; decompiled: SnakeBossSegmentSpriteController]
const fs = require("fs"), path = require("path");
const A = process.argv[2] || process.env.CAVEKIT_ASSETS;
if (!A) { console.error("node tools/extract-worm.cjs <Assets>"); process.exit(1); }
const guids = new Map();
for (const d of ["Texture2D"]) for (const f of fs.readdirSync(path.join(A, d))) if (f.endsWith(".png.meta")) {
  const g = /guid: ([0-9a-f]{32})/.exec(fs.readFileSync(path.join(A, d, f), "utf8")); if (g) guids.set(g[1], f.slice(0, -5));
}
const size = (f) => { const b = Buffer.alloc(24), h = fs.openSync(path.join(A, "Texture2D", f), "r"); fs.readSync(h, b, 0, 24, 0); fs.closeSync(h); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const r4 = (n) => +(+n).toFixed(4);
const pieces = (name) => {
  const f = path.join(A, "Data/SpriteAsset", name + ".asset");
  if (!fs.existsSync(f)) { console.warn("missing", name); return null; }
  const t = fs.readFileSync(f, "utf8");
  return [...t.matchAll(/texture: \{fileID: \d+, guid: ([0-9a-f]+)[^}]*\}\s*\n\s*emissiveTexture: \{fileID: \d+(?:, guid: ([0-9a-f]+))?[^}]*\}[\s\S]*?pivot: \{x: ([\d.eE+-]+), y: ([\d.eE+-]+)\}/g)]
    .map((m) => { const file = guids.get(m[1]), em = m[2] && guids.get(m[2]); return [file, ...size(file), r4(m[3]), r4(m[4]), em ?? ""]; });
};
const WANT = { head: "SnakeBossHead", jaws: "SnakeBossMandibles", body: "SnakeBossSegment", soft: "SnakeBossSegment_vulnerable", tail: "SnakeBossTail" };
const NILI = fs.readdirSync(path.join(A, "Data/SpriteAsset")).filter((f) => /^(nature_?worm|nilipede|starGrub|serpent|amoebaWorm)/i.test(f) && f.endsWith(".asset")).map((f) => f.slice(0, -6));
console.log("nilipede assets:", NILI.join(" "));
const out = {};
for (const [k, n] of Object.entries(WANT)) { const p = pieces(n); if (p) out[k] = p; }
const nili = {};
for (const n of NILI) { const p = pieces(n); if (p) nili[n] = p; }
const files = [...new Set([...Object.values(out), ...Object.values(nili)].flat().flatMap((p) => [p[0], p[5]]).filter(Boolean))];
const show = (o) => "{\n" + Object.entries(o).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n") + "\n}";
fs.writeFileSync(path.join(__dirname, "../src/wormData.ts"), `// Made by tools/extract-worm.cjs. [picture, width, height, pivot x, pivot y (from the bottom left), glow picture]; one for every
// 18 degrees, from facing you round to facing away
export type Piece = [string, number, number, number, number, string];
export const WORM: Record<string, Piece[]> = ${show(out)};
export const NILIPEDE: Record<string, Piece[]> = ${show(nili)};
export const WORM_PICS: string[] = ${JSON.stringify(files)};
`);
console.log(Object.entries({ ...out, ...nili }).map(([k, v]) => `${k} ${v.length}`).join(", "), files.length, "files");
