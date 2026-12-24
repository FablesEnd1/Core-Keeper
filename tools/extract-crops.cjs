// Reads the crops from the game export and writes src/cropsData.ts: names, numbers and file references only.
//   node tools/extract-crops.cjs <ExportedProject/Assets>
// Per crop: its seed, plant, what it gives (and its golden version), the pictures of its stages, the gradient maps that
// colour them, how it glows when ripe, and for the root plants how they spread.
const fs = require("fs"), path = require("path");
const A = process.argv[2] ?? process.env.CAVEKIT_ASSETS;
if (!A) throw new Error("usage: node tools/extract-crops.cjs <ExportedProject/Assets>");
const read = (f) => fs.readFileSync(path.join(A, f), "utf8").replace(/^\uFEFF/, "");
const G = path.join(A, "GameObject");
// (the file isn't quite JSON)
const nameOf = {};
for (const m of read("StreamingAssets/Conf/ID/ObjectID.json").matchAll(/"(\w+)": (\d+)/g)) nameOf[m[2]] ??= m[1];
const val = (s, k) => new RegExp("\\n\\s+(?:- )?" + k + ": ([^\\n]*)").exec(s)?.[1];
const entity = (n) => fs.readFileSync(path.join(G, n + "Entity.prefab"), "utf8");
// textures by guid
const tex = {};
for (const f of fs.readdirSync(path.join(A, "Texture2D"))) if (f.endsWith(".png.meta")) tex[/guid: (\w{32})/.exec(read("Texture2D/" + f))[1]] = f.slice(0, -5);
const address = (s) => /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(s)?.[1];
const maps = {};
for (const f of fs.readdirSync(path.join(A, "Data/GradientMapDataBlock"))) if (f.endsWith(".asset")) maps[address(read("Data/GradientMapDataBlock/" + f))] = f;
const block = (n) => (fs.existsSync(path.join(A, "Data/SpriteAssetSkin", n + ".asset")) ? read(`Data/SpriteAssetSkin/${n}.asset`) : read(`Data/SpriteAsset/${n}.asset`));
// the pictures in a sprite asset or skin: animations in order, else the still one and its variants
const pics = (s) => [...s.matchAll(/ texture: \{fileID: \d+, guid: (\w{32})[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: (\w{32}))?[^\n]*\n[^\n]*\n\s+pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/g)]
  .map((m) => ({ file: tex[m[1]], em: m[2] ? tex[m[2]] : undefined, pivot: [Number(m[3]), Number(m[4])] }));
const plantAsset = read("Data/SpriteAsset/plant.asset");
const counts = [...plantAsset.matchAll(/srcFrameCount: (\d+)\s*\n\s+fps: ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const mapOf = (s) => maps[/m_defaultPrimaryGradientMap:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(s)?.[1]];
const rgb = (s) => { const m = /r: ([-\d.e]+), g: ([-\d.e]+), b: ([-\d.e]+)/.exec(s); return m.slice(1).map((v) => +Number(v).toFixed(4)); };
// how the ripe plants glow [data: Plant.prefab / RootPlant.prefab m_typeData]
const glows = {};
for (const p of ["Plant", "RootPlant"]) {
  for (const t of fs.readFileSync(path.join(G, p + ".prefab"), "utf8").split(/\n  - name: /).slice(1)) {
    const v = t.split(/normalVariant:|rareVariant:/);
    const one = (x) => ({ em: rgb(/emissiveColor: ([^\n]*)/.exec(x)[1]), light: rgb(/indirectLightColor: ([^\n]*)/.exec(x)[1]), unlit: /useUnlitMaterial: 1/.test(x) || undefined });
    glows[Number(val(t, "objectID"))] = [one(v[1]), one(v[2])];
  }
}
// seed -> the plant's art, the seed's art
const CROPS = {
  HeartBerry: ["plant", "seedHeartBerry"], GlowingTulip: ["plant_glowTulip", "seedGlowTulip"], BombPepper: ["plant_bombPepper", "seedBombPepper"],
  Carrock: ["plant_carrock", "seedCarrock"], Puffungi: ["plant_puffungi", "seedPuffungi"], Root: ["plant_root", "seedRoot"], GrubKapok: ["plant_fiber", "seedFiber"],
  CoralRoot: ["plant_rootCoral", "seedCoralRoot", "plant_root_bottom_coral"], BloatOat: ["plant_bloatOat", "seedBloatOat"], Pewpaya: ["plant_pewpaya", "seedPewpaya"],
  Pinegrapple: ["plant_pinegrapple", "seedPinegrapple"], Grumpkin: ["plant_grumpkin", "seedGrumpkin"], Sunrice: ["plant_sunRice", "seedSunRice"],
  Lunacorn: ["plant_lunacorn", "seedLunacorn"], GleamRoot: ["plant_rootGleam", "seedGleamRoot", "plant_root_bottom_gleam"],
};
CROPS.Root.push("plant_root_bottom");
const rows = [];
for (const [n, [art, seedArt, bottom]] of Object.entries(CROPS)) {
  const seed = entity(n + "Seed"), plant = entity(n + "Plant"), skin = block(art), stages = pics(skin), sp = pics(block(seedArt));
  const oid = Number(val(plant, "objectID"));
  if (Number(val(seed, "turnsIntoPlantID")) !== oid) throw new Error(n + ": the seed grows into something else");
  if (stages.length < 4) throw new Error(n + ": stages missing");
  const rareFile = path.join(G, n + "PlantRareEntity.prefab");
  const rare = fs.existsSync(rareFile) ? nameOf[val(fs.readFileSync(rareFile, "utf8"), "objectToDropWhenHarvested")] : undefined;
  const gm = mapOf(skin) , gold = gm && fs.existsSync(path.join(A, "Data/GradientMapDataBlock", gm.replace(".asset", "_gold.asset"))) ? gm.replace(".asset", "_gold.asset") : undefined;
  const pic = (p, k) => [p.file, ...p.pivot, k === undefined ? 1 : counts[k][0], k === undefined ? 0 : counts[k][1], ...(p.em && p.em !== "plant_empty_emissive.png" ? [p.em] : [])];
  const b = bottom ? pics(block(bottom))[0] : undefined;
  rows.push({
    seed: n + "Seed", plant: n + "PlantEntity", oid, crop: nameOf[val(plant, "objectToDropWhenHarvested")], rare,
    stages: stages.slice(0, 4).map(pic), seedArt: sp.slice(0, 2).map((p) => pic(p)), gm, gold,
    glow: glows[oid], bottom: b && pic(b),
    spread: /minTimeBetweenSpread/.test(plant) ? [Number(val(plant, "minTimeBetweenSpread")), Number(val(plant, "maxTimeBetweenSpread")), Number(/tileset: (\d+)\s*\n\s+minTimeBetweenSpread/.exec(plant)?.[1])] : undefined,
  });
}
// what the seed extractor makes of things [data: ExtractableAuthoring]: object -> [what, least, most (0 = the machine's own)][]
const extract = {};
for (const f of fs.readdirSync(G)) {
  if (!f.endsWith("Entity.prefab")) continue;
  const s = fs.readFileSync(path.join(G, f), "utf8"), m = /\n  extractedObject:([\s\S]*?)\n  craftingTimeOverride: (\d+)/.exec(s);
  if (!m) continue;
  const o = nameOf[val(s, "objectID")];
  extract[o] = [...m[1].matchAll(/objectID: (\d+)[\s\S]*?minMaxRandomAmountOverride: \{x: ([\d.]+), y: ([\d.]+)\}/g)].map((x) => [nameOf[x[1]], Number(x[2]), Number(x[3])]);
}
fs.writeFileSync(path.join(__dirname, "../src/cropsData.ts"), `// Made by tools/extract-crops.cjs from the game export; names, numbers and file references only.
// a picture: file, pivot x and y (from the bottom left), pictures in its strip, how many a second, its glowing sprite
export type CropPic = [string, number, number, number, number, string?];
export type CropGlow = { em: number[]; light: number[]; unlit?: boolean };
// stages: stage 1-3 and ripe; seedArt: dry and watered; glow: ripe, the usual one and the golden one; spread: [min s, max s, tileset]
export type GenCrop = { seed: string; plant: string; oid: number; crop: string; rare?: string; stages: CropPic[]; seedArt: CropPic[]; gm?: string; gold?: string;
  glow?: [CropGlow, CropGlow]; bottom?: CropPic; spread?: [number, number, number] };
export const GEN_CROPS: GenCrop[] = [
${rows.map((r) => "  " + JSON.stringify(r)).join(",\n")},
];
// what the seed extractor makes of things: [object, least, most (0: the machine's own amount)]
export const GEN_EXTRACT: Record<string, [string, number, number][]> = {
${Object.entries(extract).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join(",\n")},
};
`);
console.log(rows.map((r) => `${r.seed} ${r.oid} -> ${r.crop} / ${r.rare} ${r.gm} ${r.gold} ${r.seedArt.map((p) => p[0])}`).join("\n"));
