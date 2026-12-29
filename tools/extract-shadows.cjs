// Reads the ground shadows of props, creatures and the player from your own Core Keeper export and writes
// src/shadowsData.ts (file names and numbers only; no game files are copied). Usage:
//   node tools/extract-shadows.cjs <path to ExportedProject/Assets>
// In the game every standing thing has a child named "Shadow" / "ShadowSprite" / "StaticShadowSprite": a small black
// sprite (SpriteRenderer, or a sprite object) lying on the ground under it. For each: the texture, its rectangle and
// pivot, its position from the prefab's root, its scale and its opacity.
const fs = require("fs"), path = require("path");
const A = process.argv[2];
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-shadows.cjs <ExportedProject/Assets>"); process.exit(1); }
const SRC = path.join(__dirname, "../src"), OUT = process.argv[3] || path.join(SRC, "shadowsData.ts");
// the entities the generated tables use, and the ones config.ts maps to its own tiles
const names = new Set();
for (const f of ["propsData.ts", "creaturesData.ts"]) for (const m of fs.readFileSync(path.join(SRC, f), "utf8").matchAll(/"?entity"?: ?"(\w+)"/g)) names.add(m[1]);
const cfg = fs.readFileSync(path.join(SRC, "config.ts"), "utf8");
for (const m of cfg.matchAll(/\b(\w+Entity\d?)\b/g)) names.add(m[1]);

// the rest of this edition's hand-made tiles and creatures
for (const n of ["CopperAnvil", "TinAnvil", "CopperWorkBenchEntity", "TinWorkBenchEntity", "AlchemyTableEntity", "SalvageAndRepairStationEntity", "SlimeBossChestEntity", "SlimeEntity", "AggressiveSlimeBlobEntity", "LarvaEntity", "MushroomEnemyEntity", "SlimeBossEntity", "GravestoneEntity"]) names.add(n);
// objects placed by the player count positions from their south-west tile (see extract-props.cjs)
const made = new Set(fs.readFileSync(path.join(SRC, "propsData.ts"), "utf8").split("\n").filter((l) => /"?made"?: ?true/.test(l)).map((l) => /"?entity"?: ?"(\w+)"/.exec(l)?.[1]));

const guidIndex = {};
for (const d of ["GameObject", "Texture2D", "Sprite"]) for (const f of fs.readdirSync(path.join(A, d))) {
  if (!f.endsWith(".meta")) continue;
  const m = /guid: ([0-9a-f]{32})/.exec(fs.readFileSync(path.join(A, d, f), "utf8").slice(0, 300));
  if (m) guidIndex[m[1]] = path.join(A, d, f.slice(0, -5));
}
// the shadow's type is its material's [data: FloorShadowAmplify*.mat, SpriteObject (* Shadow).mat _Type: Object 0, Tall 1,
// Short 2, Soft 3]; a StaticFloorShadowAmplify sprite is always drawn as a plain dark spot (-1)
const matName = {};
for (const f of fs.readdirSync(path.join(A, "Material"))) if (f.endsWith(".mat.meta")) matName[/guid: ([0-9a-f]{32})/.exec(fs.readFileSync(path.join(A, "Material", f), "utf8"))?.[1]] = f;
const kindOf = (t) => { const n = matName[/(?:m_Materials:\s*\n\s+- |[mM]aterial: )\{fileID: \d+, guid: ([0-9a-f]{32})/.exec(t)?.[1]] ?? ""; return /^Static/.test(n) ? -1 : /Tall/.test(n) ? 1 : /Short/.test(n) ? 2 : /Soft/.test(n) ? 3 : 0; };
const texName = (g) => (guidIndex[g] ? path.basename(guidIndex[g]) : null);
const addrOf = (t) => /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(t)?.[1];
const spriteByAddr = {}, gfxByAddr = {}, skinByAddr = {};
for (const f of fs.readdirSync(path.join(A, "Data/SpriteAssetSkin"))) if (f.endsWith(".asset")) {
  const p = path.join(A, "Data/SpriteAssetSkin", f), a = addrOf(fs.readFileSync(p, "utf8").slice(0, 1500));
  if (a) skinByAddr[a] = p;
}
for (const f of fs.readdirSync(path.join(A, "Data/SpriteAsset"))) if (f.endsWith(".asset")) {
  const p = path.join(A, "Data/SpriteAsset", f), a = addrOf(fs.readFileSync(p, "utf8").slice(0, 1500));
  if (a) spriteByAddr[a] = p;
}
for (const f of fs.readdirSync(path.join(A, "Data/GraphicalObjectDataBlock"))) if (f.endsWith(".asset")) {
  const t = fs.readFileSync(path.join(A, "Data/GraphicalObjectDataBlock", f), "utf8"), g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(t);
  if (addrOf(t) && g) gfxByAddr[addrOf(t)] = guidIndex[g[1]];
}
const r4 = (v) => +Number(v).toFixed(4);

// The hidden boxes that block light in big objects such as pillars, doors and gates [data: MeshRenderers on layer 21
// (IndirectOnly), HiddenShadowCasterAmplify.mat]. Only the camera looking straight down sees them, and the lights' rays are
// tested against what it sees, so their footprint and top height are enough.
const hiddenCaster = Object.keys(matName).find((g) => matName[g] === "HiddenShadowCasterAmplify.mat.meta");
const meshBox = {}; // guid -> the mesh's bounds: center and half size
for (const f of fs.readdirSync(path.join(A, "Mesh"))) if (/^BoxShadow.*\.asset\.meta$/.test(f)) {
  const m = /m_LocalAABB:\s*\n\s+m_Center: \{x: ([-\d.e]+), y: ([-\d.e]+), z: ([-\d.e]+)\}\s*\n\s+m_Extent: \{x: ([-\d.e]+), y: ([-\d.e]+), z: ([-\d.e]+)/.exec(fs.readFileSync(path.join(A, "Mesh", f.slice(0, -5)), "utf8"));
  if (m) meshBox[/guid: ([0-9a-f]{32})/.exec(fs.readFileSync(path.join(A, "Mesh", f), "utf8"))[1]] = m.slice(1).map(Number);
}
function boxesOf(gp, variation = 0) {
  const raw = fs.readFileSync(gp, "utf8"), docs = {}, out = [];
  if (!raw.includes(hiddenCaster)) return out;
  for (const d of raw.split(/\n--- !u!/)) { const m = /^(\d+) &(-?\d+)/.exec(d); if (m) docs[m[2]] = { type: m[1], text: d }; }
  const goOf = (t) => /m_GameObject: \{fileID: (-?\d+)/.exec(t)?.[1], tfOfGo = {}, meshOfGo = {}, enabledBy = {};
  for (const [f, d] of Object.entries(docs)) { if (d.type === "4") tfOfGo[goOf(d.text)] = f; if (d.type === "33") meshOfGo[goOf(d.text)] = /m_Mesh: \{fileID: (-?\d+)(?:, guid: ([0-9a-f]{32}))?/.exec(d.text); }
  for (const d of Object.values(docs)) for (const m of d.text.matchAll(/dependsOnVariation: (\d)\s*\n\s+variation: (-?\d+)\s*\n\s+dependsOnDirection: \d\s*\n\s+direction: -?\d+\s*\n\s+objectsToEnable:\s*\n((?:\s+- \{fileID: -?\d+\}\s*(?:\n|$))+)/g))
    for (const f of m[3].matchAll(/fileID: (-?\d+)/g)) (enabledBy[f[1]] ??= []).push(m[1] === "1" ? Number(m[2]) : -1);
  const vec = (t, k, z) => { const m = new RegExp(`${k}: \\{([^}]*)\\}`).exec(t); return m ? [...m[1].matchAll(/: ([-\d.e]+)/g)].map((x) => Number(x[1])) : z; };
  const mul = (a, b) => [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1], a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0], a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3], a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  const turn = (q, v) => mul(mul(q, [...v, 0]), [-q[0], -q[1], -q[2], q[3]]).slice(0, 3);
  for (const d of Object.values(docs)) {
    if (d.type !== "23" || !d.text.includes(hiddenCaster) || /m_Enabled: 0/.test(d.text)) continue;
    const go = goOf(d.text), mm = meshOfGo[go], b = meshBox[mm?.[2]] ?? (mm?.[1] === "10202" ? [0, 0, 0, 0.5, 0.5, 0.5] : null); // 10202: the built-in cube
    if (!b || !/m_Layer: 21\b/.test(docs[go]?.text ?? "")) continue;
    let pts = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) pts.push([b[0] + i * b[3], b[1] + j * b[4], b[2] + k * b[5]]);
    let active = true, shown = true, pick = false, sideways = false, f = tfOfGo[go];
    while (f && f !== "0" && docs[f]) {
      const t = docs[f].text, g = goOf(t), fa = /m_Father: \{fileID: (-?\d+)/.exec(t)?.[1], root = !fa || fa === "0" || !docs[fa];
      // doors and gates are switched by their scripts [decompiled: Gate.UpdateGraphics: 0 closed, 1 open, 2 closed and 3 open
      // between walls to the north and south; ElectricalDoor / ElectricalDropGate: 0 across, 1 up and down]
      const part = /m_Name: ([^\n]*)/.exec(docs[g]?.text ?? "")?.[1]?.trim() ?? "";
      if (/^Horizontal/.test(part) && variation !== 0 && variation !== 4) shown = false;
      if (/^Vertical/.test(part) && variation !== (part === "VerticalClosed" ? 2 : 1)) shown = false;
      if (part === "Vertical" || part === "VerticalGroup") sideways = true;
      if (part === "variations") pick = true;
      const ls = vec(t, "m_LocalScale", [1, 1, 1]), lq = vec(t, "m_LocalRotation", [0, 0, 0, 1]), lp = root ? [0, 0, 0] : vec(t, "m_LocalPosition", [0, 0, 0]);
      pts = pts.map((p) => turn(lq, p.map((v, k) => v * ls[k])).map((v, k) => v + lp[k]));
      // every level that depends on the variation has to allow it; the others have to be on
      if (enabledBy[g]) { if (!enabledBy[g].includes(variation) && !enabledBy[g].includes(-1)) shown = false; }
      else if (/m_IsActive: 0/.test(docs[g]?.text ?? "")) active = false;
      f = fa;
    }
    const lo = (k) => Math.min(...pts.map((p) => p[k])), hi = (k) => Math.max(...pts.map((p) => p[k]));
    // the electric ones' up and down leaves are moved into line by their animation
    const mid = sideways ? (lo(0) + hi(0)) / 2 : 0;
    if (active && shown) out.push(Object.assign([lo(0) - mid, lo(2), hi(0) - mid, hi(2), hi(1)].map(r4), pick ? { pick } : {}));
  }
  // one of several is shown at random [decompiled: RandomObjectEnabler]; they only differ in height, above what matters
  return out.filter((b) => !b.pick || b === out.find((q) => q.pick));
}

// icon: the guid of the object's item picture; skinned: whether the skin set on the sprite object itself counts (as in extract-props.cjs)
function shadowsOf(gp, variation = 0, large = false, icon = null, skinned = false) {
  const docs = {};
  for (const d of fs.readFileSync(gp, "utf8").split(/\n--- !u!/)) { const m = /^(\d+) &(-?\d+)/.exec(d); if (m) docs[m[2]] = { type: m[1], text: d }; }
  const goOf = (t) => /m_GameObject: \{fileID: (-?\d+)/.exec(t)?.[1];
  const tfOfGo = {};
  for (const [f, d] of Object.entries(docs)) if (d.type === "4" || d.type === "224") tfOfGo[goOf(d.text)] = f;
  const vec = (t, k, z) => new RegExp(`${k}: \\{x: ([-\\d.e]+), y: ([-\\d.e]+), z: ([-\\d.e]+)`).exec(t)?.slice(1).map(Number) ?? z;
  const out = [], notes = [], sizes = [];
  // game objects shown only for some variations (a crate prefab holds all four crate sizes) [data: objectVariants]
  const enabledBy = {};
  for (const d of Object.values(docs)) for (const m of d.text.matchAll(/dependsOnVariation: (\d)\s*\n\s+variation: (-?\d+)\s*\n\s+dependsOnDirection: \d\s*\n\s+direction: -?\d+\s*\n\s+objectsToEnable:\s*\n((?:\s+- \{fileID: -?\d+\}\s*(?:\n|$))+)/g))
    for (const f of m[3].matchAll(/fileID: (-?\d+)/g)) (enabledBy[f[1]] ??= []).push(m[1] === "1" ? Number(m[2]) : -1);
  for (const d of Object.values(docs)) {
    const isSR = d.type === "212", isSO = d.type === "114" && /\n  m_assetRef:/.test(d.text);
    if (!isSR && !isSO) continue;
    const go = goOf(d.text), nm = /m_Name: ([^\n]*)/.exec(docs[go]?.text ?? "")?.[1]?.trim() ?? "";
    if (!/shadow/i.test(nm) || /m_Enabled: 0/.test(d.text)) continue;
    // position, scale and whether it's on, up the parent chain (the root's own offset is its placement: left out)
    let p = [0, 0, 0], s = [1, 1], active = true, vars = null, f = tfOfGo[go];
    while (f && f !== "0" && docs[f]) {
      const t = docs[f].text, g = goOf(t), fa = /m_Father: \{fileID: (-?\d+)/.exec(t)?.[1], root = !fa || fa === "0" || !docs[fa];
      const ls = vec(t, "m_LocalScale", [1, 1, 1]), lp = root ? [0, 0, 0] : vec(t, "m_LocalPosition", [0, 0, 0]);
      p = p.map((v, k) => v * ls[k] + lp[k]); s = [s[0] * ls[0], s[1] * ls[1]];
      if (/m_IsActive: 0/.test(docs[g]?.text ?? "")) active = false;
      vars ??= enabledBy[g] ?? null;
      f = fa;
    }
    if (vars ? !vars.includes(variation) && !vars.includes(-1) : !active) continue;
    const alpha = Number(/\n  (?:m_Color|color): \{r: [-\d.e]+, g: [-\d.e]+, b: [-\d.e]+, a: ([-\d.e]+)/.exec(d.text)?.[1] ?? 1);
    const parentGo = goOf(docs[/m_Father: \{fileID: (-?\d+)/.exec(docs[tfOfGo[go]]?.text ?? "")?.[1]]?.text ?? "");
    sizes.push(/\((Small|Large)\)/.exec(docs[parentGo]?.text ?? "")?.[1]);
    const base = { x: r4(p[0]), y: r4(p[1] + p[2]), sx: r4(s[0]), sy: r4(s[1]), a: r4(alpha), ...(kindOf(d.text) ? { k: kindOf(d.text) } : {}) };
    if (isSR) {
      const sg = /m_Sprite: \{fileID: (-?\d+), guid: ([0-9a-f]{32})/.exec(d.text);
      // a figurine's shadow is its own item picture too [decompiled: Trophy.UpdateGraphicsFromObjectInfo]
      const fid = /^\d+ &(-?\d+)/.exec(d.text)?.[1];
      if (sg && icon && Object.values(docs).some((e) => e.text.includes(`\n  SRShadow: {fileID: ${fid}}`) && /\n  mainRenderer: \{/.test(e.text))) sg[2] = icon;
      const target = sg && guidIndex[sg[2]];
      if (!target || !target.endsWith(".asset")) { notes.push(`${nm}: ${target ? path.basename(target) + " isn't a Sprite asset" : "no sprite"}`); continue; }
      const st = fs.readFileSync(target, "utf8");
      const rc = /m_Rect:\s*\n\s+serializedVersion: \d+\s*\n\s+x: ([\d.]+)\s*\n\s+y: ([\d.]+)\s*\n\s+width: ([\d.]+)\s*\n\s+height: ([\d.]+)/.exec(st);
      const pv = /m_Pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/.exec(st), tg = /m_RD:[\s\S]*?texture: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(st);
      if (!rc || !pv || !tg || !texName(tg[1])) { notes.push(`${nm}: sprite not read`); continue; }
      out.push({ file: texName(tg[1]), rect: rc.slice(1).map(Number), pivot: [r4(pv[1]), r4(pv[2])], ...base });
    } else {
      const ad = /m_assetRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d.text)?.[1], own = skinned && /\n  \w*skinRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/i.exec(d.text)?.[1], skin = own && skinByAddr[own], sp = skin || spriteByAddr[ad];
      const m = sp && (skin ? / texture: \{fileID: \d+, guid: ([0-9a-f]{32})[\s\S]*?pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/ : /m_staticSpriteData:\s*\n\s+texture: \{fileID: \d+, guid: ([0-9a-f]{32})[\s\S]*?pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/).exec(fs.readFileSync(sp, "utf8"));
      if (!m || !texName(m[1])) { notes.push(`${nm}: sprite object without a still sprite`); continue; }
      out.push({ file: texName(m[1]), pivot: [r4(m[2]), r4(m[3])], ...base });
    }
  }
  // a prefab shared by a small and a large entity, both sizes enabled: the entity's name says which it is
  if (sizes.length === out.length && sizes.includes("Small") && sizes.includes("Large")) return { out: out.filter((_, k) => sizes[k] === (large ? "Large" : "Small")), notes };
  // (some name their sprite objects differently: told apart by the texture pair X.png / X_large.png)
  const big = out.filter((s) => /_large\.png$/.test(s.file) && out.some((q) => q.file === s.file.replace("_large", "")));
  if (big.length) return { out: large ? big : out.filter((s) => !big.includes(s)), notes };
  return { out, notes };
}

const boxes = {};
const table = {}, none = [], odd = [];
for (const name of [...names].sort()) {
  const ep = path.join(A, "Data/EntityAuthoringDataBlock", name + ".asset");
  if (!fs.existsSync(ep)) continue;
  const g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(fs.readFileSync(ep, "utf8")), pf = g && guidIndex[g[1]];
  const co = made.has(name) && /prefabCornerOffset: \{x: (-?\d+), y: (-?\d+)/.exec(fs.readFileSync(pf, "utf8"));
  const gr = pf && /graphicalRef:\s+m_address:\s+m_low: (-?\d+)/.exec(fs.readFileSync(pf, "utf8")), gp = gr && gfxByAddr[gr[1]];
  if (!gp) continue;
  const variation = Number(/\n    variation: (-?\d+)/.exec(fs.readFileSync(pf, "utf8"))?.[1] ?? 0);
  const bs = boxesOf(gp, variation);
  if (bs.length) boxes[name] = co ? bs.map((b) => [b[0] - co[1], b[1] - co[2], b[2] - co[1], b[3] - co[2], b[4]].map(r4)) : bs;
  const { out, notes } = shadowsOf(gp, variation, /Large/.test(name), /\n\s+icon: \{fileID: -?\d+, guid: ([0-9a-f]{32})/.exec(fs.readFileSync(pf, "utf8"))?.[1], /^(MetalBarricade|ContributorItem1|UpgradeForge|LargeDesertTempleDestructible)Entity\d*$/.test(name));
  if (notes.length) odd.push(`${name}: ${notes.join("; ")}`);
  if (co) for (const s of out) { s.x = r4(s.x - Number(co[1])); s.y = r4(s.y - Number(co[2])); }
  if (out.length) table[name] = out; else none.push(name);
}
const player = shadowsOf(path.join(A, "GameObject/Player.prefab"));
// the player's prefab has the same shadow twice (one per body holder); one is drawn
table.Player = player.out.slice(0, 1);
table.DroppedItem = shadowsOf(path.join(A, "GameObject/DroppedItem.prefab")).out;
const files = [...new Set(Object.values(table).flat().map((s) => s.file))].sort();
fs.writeFileSync(OUT, `// Generated by tools/extract-shadows.cjs from the player's own Core Keeper export: file names and numbers only
// [data: each graphical prefab's "Shadow" sprites]. Don't edit by hand: change the tool and run it again.
// rect: [x, y from the bottom, width, height] in the texture; x / y: tiles from the object's origin (y up the
// screen: height + depth); sx / sy: scale; a: opacity of the black;
// k: the type (0 or none Object, 1 Tall, 2 Short, 3 Soft, -1 always a plain spot)
export type ShadowDef = { file: string; rect?: [number, number, number, number]; pivot: [number, number]; x: number; y: number; sx: number; sy: number; a: number; k?: number };
export const SHADOW_FILES: string[] = ${JSON.stringify(files)};
export const SHADOWS: Record<string, ShadowDef[]> = {
${Object.entries(table).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n")}
};
// the hidden boxes that block light: [west, south, east, north, top] in tiles from the object's origin, north being up the screen
export const LIGHT_BOXES: Record<string, number[][]> = {
${Object.entries(boxes).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n")}
};
`);
console.log(`${Object.keys(table).length} with a shadow, ${none.length} without; textures: ${files.join(", ")}`);
console.log("without:", none.slice(0, 60).join(" "));
if (odd.length) console.log(`not read (${odd.length}):\n  ` + odd.slice(0, 25).join("\n  "));
console.log("alphas:", JSON.stringify(Object.values(table).flat().reduce((m, s) => ({ ...m, [s.a]: (m[s.a] ?? 0) + 1 }), {})));
for (const k of ["Player", "TorchEntity", "WoodWorkBenchEntity", "FurnaceEntity", "ChestEntity", "CavelingEntity", "BushEntity"]) console.log(k, JSON.stringify(table[k] ?? null));
console.log(`${Object.keys(boxes).length} with light-blocking boxes`);
for (const [k, v] of Object.entries(boxes)) console.log(" ", k, JSON.stringify(v));
