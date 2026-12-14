// Reads props from your own Core Keeper export and writes src/propsData.ts (file names and numbers
// only; no game files are copied). Usage:
//   node tools/extract-props.cjs <path to ExportedProject/Assets>
// For each entity listed in ENTITIES: its entity prefab's objectID, variation, prefabTileSize,
// maxHealth, lootTableID and physics layer (blocking = DefaultCollider / DefaultLowCollider /
// DefaultLowTrigger), and its graphical prefab's sprite objects: world position (x east, y up,
// z north, from the south-west tile center), lying flat (rotated 90 degrees), the sprite asset's
// textures and pivots, randomlyFlipX / randomSpriteVariation, and which variations enable a part
// (objectVariants).
const fs = require("fs"), path = require("path");
const A = process.argv[2];
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-props.cjs <ExportedProject/Assets>"); process.exit(1); }
const OUT = process.argv[3] || path.join(__dirname, "../src/propsData.ts"); // (a 2nd argument writes elsewhere: the tests)
// [our list] the static objects of the Underground, Clay Caves and Forgotten Ruins (their dungeons,
// rooms and environment spawns) that this edition didn't have
const ENTITIES = [
  // Moss area / meadow / nature
  "FernEntity", "MossPlantEntity", "MossMushroomEntity", "MossDestructible", "LargeMossDestructible", "PineTreeEntity", "PineTreeBigEntity",
  "TallMeadowGrassEntity", "MeadowBushEntity", "MeadowTreeEntity", "MeadowTreeBigEntity", "SmallGrassEntity", "WaterLilyEntity", "GraveTreeEntity",
  "CherryTreeWhiteEntity", "NatureBonesLargeEntity", "WinglingChrysalisEntity",
  // larva hive
  "HiveVein1Entity", "HiveVein2Entity", "HiveVein3Entity", "HiveVein4Entity", "HiveVein5Entity", "HiveVein6Entity", "HiveDestructible2Entity",
  "HiveBone1Entity", "HiveBone2Entity",
  // ancient / ruins
  "LargeAncientDestructibleEntity", "LargeAncientDestructibleEntity1", "LargeAncientDestructibleEntity2", "LargeAncientDestructibleEntity3",
  "LargeAncientDestructibleEntity4", "LargeAncientDestructibleDirtBiomeEntity", "LargeAncientDestructibleDirtBiome1Entity",
  "LargeAncientDestructibleDirtBiome2Entity", "LargeAncientDestructibleDirtBiome3Entity", "LargeAncientDestructibleDirtBiome4Entity",
  "RuinsPiece1Entity", "RuinsPiece2Entity", "RuinsPiece3Entity", "RuinsPiece4Entity", "RuinsPedestalEntity", "StonePedestalEntity", "PedestalEntity",
  "AmberBoulderEntity", "LargeShellEntity",
  // caveling furniture
  "CavelingWallBEntity", "CavelingWallTEntity", "CavelingWallLEntity", "CavelingWallREntity", "CavelingWallBLEntity", "CavelingWallBREntity",
  "CavelingWallTLEntity", "CavelingWallTREntity", "CavelingChairEntity", "CavelingTableEntity", "CavelingToiletEntity", "CavelingBedEntity",
  "CavelingThroneEntity", "WaterWellEntity", "SpearRackEntity", "LarvaBBQEntity", "LarvaskinRugEntity", "LarvaskinRugRedEntity", "LarvaskinTentEntity",
  "CavelingSkull", "SmallCavelingSkull", "SignPostSkullEntity", "LeatherFrameEntity", "LeatherFrameSmallEntity",
  // camps, homes and mines
  "CampfireEntity", "AbandonedCampfireEntity", "AbandonedCampTentEntity", "AbandonedCampMatressEntity", "WoodStoolEntity", "WoodTableEntity",
  "WoodPillarEntity", "DresserEntity", "WashBasinEntity", "LampEntity", "DecorativePotEntity", "MannequinEntity", "CattleFeedTrayEntity",
  "PottedFlowerTreeEntity", "PottedLushTreeEntity", "PottedLushBushEntity", "PottedGoldenOrbBushEntity", "WonkyMinecartEntity",
  "PrimitiveGoKartEntity", "KinematicDynamoInactiveEntity",
  // ore boulders
  "TinOreBoulderEntity", "IronOreBoulderEntity", "GoldOreBoulderEntity",
  // (add new entities at the end: their place in this list is their tile number, which saved worlds keep)
  // more room objects (from the rooms' unresolved objects)
  "LarvaSkewerEntity", "CompleteCarrockPlantEntity", "Kiln1Entity", "Kiln2Entity", "MinecartEntity", "RailwayForgeEntity",
  "TorchLeftWallEntity", "TorchRightWallEntity", "PoisonTrapEntity",
  // electricity (wires are a tile layer, not a prop)
  "UndergroundElectricityGeneratorEntity", "PressurePlateEntity", "ElectricalDoorHorizontalEntity", "ElectricalDoorVerticalEntity",
  "ElectricalDropGateEntity", "PlayerProximitySensorEntity", "PlayerProximitySensorOneEntity", "HostileCreatureProximitySensorEntity",
  "LeverEntity", "LogicCircuitForwardEntity", "LogicCircuitBackEntity", "LogicCircuitLeftEntity", "LogicCircuitRightEntity",
  "ICircuit0Entity", "CrossCircuit0Entity", "CrossCircuit1Entity", "CrossCircuit2Entity", "DelayCircuitLeftEntity", "DelayCircuitRightEntity",
  // the later biomes' environment objects [data: placed by EnvironmentSpawnObjectsTable]
  "ScarletOreBoulderEntity", "OctarineOreBoulderEntity", "GalaxiteOreBoulderEntity", "SolariteOreBoulderEntity", "PandoriumOreBoulderEntity", "ReluciteOreBoulderEntity", "LampPostEntity", "DiggingSpotNatureEntity", "DiggingSpotSeaEntity", "DiggingSpotDesertEntity", "SmallClayStonesEntity", "CityWallDecorativeEntity", "MetroPillarEntity", "LargeNatureDestructibleEntity", "WaterKelpEntity", "BushEntity", "TallGrassEntity", "NatureWoodenDestructibleEntity", "GlowingMushroomEntity", "ExcavationBrokenRobotDecorationPatrollerEntity", "ExcavationBrokenRobotDecorationChargerEntity", "ExcavationBrokenRobotDecorationCharger2Entity", "ExcavationBrokenRobotDecorationSwarmerEntity", "ExcavationBrokenRobotDecorationSwarmer2Entity", "JellyfishDestructableEntity", "LargeJellyfishDestructableEntity", "GlowingCoralEntity", "LandKelpEntity", "TallLandKelpEntity", "SeaWoodenDestructibleEntity", "DesertDestructibleEntity", "LargeDesertDestructibleEntity", "SmallDesertGrassEntity", "GreenDesertDestructibleEntity", "GreenLargeDesertDestructibleEntity", "DesertBushEntity", "DesertRock1Entity", "DesertRock2LeftEntity", "DesertRock3RightEntity", "GeyserEntity", "PlumeTreeEntity", "DesertRockSmall1Entity", "DesertRock2RightEntity", "DesertRock3LeftEntity", "CrystalDestructibleEntity", "LargeCrystalDestructibleEntity", "LucentOakTreeEntity", "TallCrystalGrassEntity", "SmallCrystalGrassEntity", "RadiationCrystalEntity", "SulfurTreeEntity", "SulfurBudEntity", "FeatherTreeEntity", "SmallFeatherTreeEntity", "FeatherTreeCyanEntity", "SmallFeatherTreeCyanEntity", "TallBarnacleGrassEntity", "SmallBarnacleGrassEntity", "PassageGroundDecorationEntity", "PandoriumCrystalEntity", "SmallPandoriumCrystalEntity", "PassageDestructibleEntity", "LargePassageDestructibleEntity", "ExplosiveBarrelEntity", "MetalBarrelEntity", "ExcavationDestructibleReinforcedBoxEntity", "ExcavationDestructibleSteelBoxEntity", "MetalBarricadeEntity", "MetalPalletEntity", "DeadTreeEntity", "CompletePuffungiPlantEntity", "GrubKapokPlantEntity", "BloatOatPlantEntity", "CompletePewpayaPlantEntity", "CompletePinegrapplePlantEntity", "CompleteSunricePlantEntity", "CompleteLunacornPlantEntity",
];
const guidIndex = {};
function indexDir(d) {
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith(".meta")) continue;
    const m = /guid: ([0-9a-f]{32})/.exec(fs.readFileSync(path.join(d, f), "utf8").slice(0, 300));
    if (m) guidIndex[m[1]] = path.join(d, f.slice(0, -5));
  }
}
indexDir(path.join(A, "GameObject"));
indexDir(path.join(A, "Texture2D"));
indexDir(path.join(A, "Sprite"));
const spriteByAddr = {};
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".asset")) {
      const m = /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(fs.readFileSync(p, "utf8").slice(0, 1500));
      if (m) spriteByAddr[m[1]] = p;
    }
  }
})(path.join(A, "Data/SpriteAsset"));
const gfxByAddr = {};
const gdir = path.join(A, "Data/GraphicalObjectDataBlock");
for (const f of fs.readdirSync(gdir)) {
  if (!f.endsWith(".asset")) continue;
  const t = fs.readFileSync(path.join(gdir, f), "utf8");
  const m = /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(t);
  const g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(t);
  if (m && g) gfxByAddr[m[1]] = guidIndex[g[1]];
}
// sprite skins (another object's look on the same graphical prefab)
const skinByAddr = {};
for (const f of fs.readdirSync(path.join(A, "Data/SpriteAssetSkin"))) {
  if (!f.endsWith(".asset")) continue;
  const p = path.join(A, "Data/SpriteAssetSkin", f);
  const m = /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(fs.readFileSync(p, "utf8").slice(0, 1500));
  if (m) skinByAddr[m[1]] = p;
}
const crc = (s) => require("zlib").crc32(Buffer.from(s)) | 0;
const texName = (guid) => (guidIndex[guid] ? path.basename(guidIndex[guid]) : null);
function spriteFiles(addr, skin) {
  const p = skin ? skinByAddr[addr] : spriteByAddr[addr];
  if (!p) return null;
  const s = fs.readFileSync(p, "utf8");
  // an animated sprite: its first animation's strip of frames
  const an = /m_animations:\s*\n\s+- m_guid: [^\n]*\n\s+m_spriteData:\s*\n\s+texture: \{fileID: \d+, guid: ([0-9a-f]{32})[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: ([0-9a-f]{32}))?[^\n]*\n[^\n]*\n\s+pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}[\s\S]*?srcFrameCount: (\d+)\s*\n\s+fps: ([\d.]+)/.exec(s);
  if (an) return { asset: path.basename(p, ".asset"), files: [texName(an[1])], emissive: [an[2] ? texName(an[2]) : null], pivots: [[Number(an[3]), Number(an[4])]], frames: Number(an[5]), fps: Number(an[6]) };
  const tex = [...s.matchAll(/ texture: \{fileID: \d+, guid: ([0-9a-f]{32})[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: ([0-9a-f]{32}))?[^\n]*\n[^\n]*\n\s+pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/g)];
  return {
    asset: path.basename(p, ".asset"),
    files: tex.map((m) => texName(m[1])), emissive: tex.map((m) => (m[2] ? texName(m[2]) : null)),
    pivots: tex.map((m) => [Number(m[3]), Number(m[4])]),
  };
}
function docsOf(t) {
  const docs = {};
  for (const d of t.split(/\n--- !u!/)) {
    const m = /^(\d+) &(-?\d+)/.exec(d);
    if (m) docs[m[2]] = { type: m[1], text: d };
  }
  return docs;
}
const out = [];
for (const name of ENTITIES) {
  const ent = path.join(A, "Data/EntityAuthoringDataBlock", name + ".asset");
  if (!fs.existsSync(ent)) { console.warn(name, "no entity data"); continue; }
  const et = fs.readFileSync(ent, "utf8");
  const g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(et);
  const pf = g && guidIndex[g[1]];
  if (!pf) { console.warn(name, "no prefab"); continue; }
  const t = fs.readFileSync(pf, "utf8");
  const num = (re) => { const m = re.exec(t); return m ? Number(m[1]) : undefined; };
  const id = num(/\n  objectInfo:\s*\n    objectID: (\d+)/) ?? num(/objectID: (\d+)/);
  const variation = num(/\n    variation: (-?\d+)/) ?? 0;
  const size = /prefabTileSize: \{x: (\d+), y: (\d+)/.exec(t);
  const hp = num(/\n\s+maxHealth: (\d+)/);
  const loots = [...t.matchAll(/\n\s+lootTableID: (-?\d+)/g)].map((m) => Number(m[1])).filter((v) => v > 0);
  // the physics layer: the set category bits of the first m_BelongsToCategories
  let layer = 0;
  const cat = /m_BelongsToCategories:\s*\n\s+m_Override: \d\s*\n\s+m_Value:\s*\n((?:\s+Category\d\d: \d\s*\n)+)/.exec(t);
  if (cat) for (const m of cat[1].matchAll(/Category(\d\d): 1/g)) layer |= 1 << Number(m[1]);
  const hasShape = /m_BelongsToCategories/.test(t);
  const blocking = hasShape && (layer & (1 | 256 | 512)) !== 0;
  const gr = /graphicalRef:\s+m_address:\s+m_low: (-?\d+)/.exec(t);
  const gp = gr && gfxByAddr[gr[1]];
  // electricity [data: the prefab's ElectricityAuthoring: sourceEnergy, blocksElectricity, circuitType,
  // circuitConnectionMode, direction; the trigger radius of plates and sensors (ChangeVariationWhenObjectNearby)]
  let elec;
  const se = /\n\s+sourceEnergy: (\d+)/.exec(t);
  if (se) {
    const dv = /\n\s+direction: \{x: (-?\d+), y: (-?\d+)\}/.exec(t);
    const radii = [...t.matchAll(/\n\s+radius: ([\d.]+)/g)].map((m) => Number(m[1]));
    elec = { source: Number(se[1]), blocks: /\n\s+blocksElectricity: 1/.test(t), circuit: num(/\n\s+circuitType: (\d+)/) ?? 0,
      mode: num(/\n\s+circuitConnectionMode: (\d+)/) ?? 0, dir: dv ? [Number(dv[1]), Number(dv[2])] : [0, 0] };
    if (radii.length) elec.radius = radii[radii.length - 1];
  }
  const row = { entity: name, id, variation, size: size ? [Number(size[1]), Number(size[2])] : [1, 1], hp, loot: loots[0], blocking, elec, parts: [], notes: [] };
  if (!gp) { row.notes.push("no graphical prefab"); out.push(row); continue; }
  const gt = fs.readFileSync(gp, "utf8");
  const docs = docsOf(gt);
  row.randomFlip = /m_randomlyFlipX: 1/.test(gt);
  row.randomVariant = /m_randomSpriteVariation: 1/.test(gt);
  // transforms: game object -> transform; world position by walking parents
  const tfOfGo = {};
  for (const [fid, d] of Object.entries(docs)) if (d.type === "4") { const go = /m_GameObject: \{fileID: (-?\d+)/.exec(d.text)?.[1]; tfOfGo[go] = fid; }
  const tf = (fid) => {
    const d = docs[fid]?.text ?? "";
    const lp = /m_LocalPosition: \{x: ([-\d.e]+), y: ([-\d.e]+), z: ([-\d.e]+)/.exec(d);
    const rot = Number(/m_LocalRotation: \{x: ([-\d.e]+)/.exec(d)?.[1] ?? 0);
    return { p: lp ? lp.slice(1).map(Number) : [0, 0, 0], rot, fa: /m_Father: \{fileID: (-?\d+)/.exec(d)?.[1], go: /m_GameObject: \{fileID: (-?\d+)/.exec(d)?.[1] };
  };
  const worldOf = (fid) => { let p = [0, 0, 0], flat = false, f = fid; while (f && f !== "0" && docs[f]) { const x = tf(f); p = p.map((v, k) => v + x.p[k]); if (Math.abs(x.rot) > 0.5) flat = true; f = x.fa; } return { p, flat }; };
  // the root (entity) transform's own offset is the prefab's placement: leave it out
  const goName = (go) => /m_Name: ([^\n]*)/.exec(docs[go]?.text ?? "")?.[1]?.trim() ?? "";
  const activeGo = (go) => /m_IsActive: (\d)/.exec(docs[go]?.text ?? "")?.[1] !== "0";
  // objectVariants: game objects enabled per variation
  const enabledBy = {};
  for (const m of gt.matchAll(/dependsOnVariation: (\d)\s*\n\s+variation: (-?\d+)\s*\n\s+dependsOnDirection: \d\s*\n\s+direction: -?\d+\s*\n\s+objectsToEnable:\s*\n((?:\s+- \{fileID: -?\d+\}\s*\n)+)/g))
    for (const f of m[3].matchAll(/fileID: (-?\d+)/g)) (enabledBy[f[1]] ??= []).push(m[1] === "1" ? Number(m[2]) : -1);
  // reskinConditions: for this object id (and variation, when it depends on it), the skins of the
  // listed sprite objects, in order
  const skins = {};
  for (const [, d] of Object.entries(docs)) {
    const list = /\n  spritesToReskin:\s*\n((?:\s+- \{fileID: -?\d+\}\s*\n)+)/.exec(d.text);
    if (!list) continue;
    const targets = [...list[1].matchAll(/fileID: (-?\d+)/g)].map((m) => m[1]);
    for (const cond of d.text.split(/\n  - objectID: /).slice(1)) {
      const oid = Number(/^(-?\d+)/.exec(cond)[1]);
      const dep = /dependsOnVariation: (\d)/.exec(cond)?.[1] === "1", v = Number(/\n\s+variation: (-?\d+)/.exec(cond)?.[1] ?? 0);
      const season = Number(/\n\s+season: (\d+)/.exec(cond)?.[1] ?? 0);
      if (oid !== id || (dep && v !== variation) || season !== 0) continue;
      [...cond.matchAll(/- skinRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/g)].forEach((m, k) => { if (m[1] !== "0" && targets[k]) skins[targets[k]] = m[1]; });
    }
  }
  // variations: an object id's version name picks the sprite file ending in _<name> (pedestal_ruins...)
  let version = "";
  for (const m of gt.matchAll(/\n  - objectID: (\d+)\s*\n    versionHash: ([^\n]*)/g)) if (Number(m[1]) === id && m[2].trim()) { version = m[2].trim(); break; }
  for (const [fid, d] of Object.entries(docs)) {
    if (d.type !== "114" || !/\n  m_assetRef:/.test(d.text)) continue;
    const go = /m_GameObject: \{fileID: (-?\d+)/.exec(d.text)?.[1];
    const nm = goName(go);
    // TableItem*: the item a player puts on a table or pedestal (none at first)
    if (/shadow|IndirectLight|^TableItem/i.test(nm)) continue;
    const addr = /m_assetRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d.text)?.[1];
    if (!addr || addr === "0") continue;
    let sp = spriteFiles(addr);
    // a skin for this object id (and variation) replaces the sprite asset
    const skin = skins[fid];
    if (skin) { const s2 = spriteFiles(skin, true); if (s2) sp = s2; else row.notes.push(`${nm}: skin not found`); }
    if (!sp) { row.notes.push(`${nm}: sprite asset not found`); continue; }
    // a part counts as enabled for the variations listing it or one of its parents
    let vars = null;
    for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) { const g2 = tf(f).go; if (enabledBy[g2]) { vars = enabledBy[g2]; break; } }
    let active = true;
    for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) if (!activeGo(tf(f).go)) active = false;
    const w = worldOf(tfOfGo[go]);
    const root = (() => { let f = tfOfGo[go]; while (tf(f).fa && tf(f).fa !== "0" && docs[tf(f).fa]) f = tf(f).fa; return tf(f).p; })();
    const pos = w.p.map((v, k) => +(v - root[k]).toFixed(5));
    const em = /emissiveColor: \{r: ([\d.]+), g: ([\d.]+), b: ([\d.]+)/.exec(d.text);
    const emissive = !!em && (Number(em[1]) + Number(em[2]) + Number(em[3]) > 0) && sp.emissive?.some((e) => e);
    if (vars ? !vars.includes(variation) && !vars.includes(-1) : !active) continue;
    // a fixed variant: the file whose name ends in the variant's name (its hash is CRC32 of that name)
    let files = sp.files, pivots = sp.pivots, emis = sp.emissive ?? [];
    if (version) {
      const k = files.findIndex((f) => f?.endsWith(`_${version}.png`));
      if (k >= 0) { files = [files[k]]; pivots = [pivots[k]]; emis = [emis[k]]; }
    }
    const vh = Number(/m_startVariantHash: (-?\d+)/.exec(d.text)?.[1] ?? 0);
    if (vh && files.length > 1) {
      const k = files.findIndex((f) => { const n = (f ?? "").replace(/\.png$/, ""); for (let i = 1; i < n.length; i++) if (crc(n.slice(i)) === vh) return true; return false; });
      if (k >= 0) { files = [files[k]]; pivots = [pivots[k]]; emis = [emis[k]]; } else { row.notes.push(`${nm}: variant ${vh} not found, left out`); continue; }
    } else if (!row.randomVariant && files.length > 1) { files = [files[0]]; pivots = [pivots[0]]; emis = [emis[0]]; }
    if (files.some((f) => !f)) { row.notes.push(`${nm}: texture missing`); continue; }
    // emissive layers named <file>_emissive.png (what the renderer loads)
    const emissiveOk = !!emissive && files.every((f, k) => emis[k] === f.replace(/\.png$/, "_emissive.png"));
    row.parts.push({ go: nm, x: pos[0], y: pos[1], z: pos[2], flat: w.flat, files, pivots, emissive: emissiveOk || undefined, frames: sp.frames, fps: sp.fps });
  }
  // plain Unity SpriteRenderers (some props use them instead of sprite objects): the sprite's
  // texture, and its pivot from the texture's import settings
  for (const [, d] of Object.entries(docs)) {
    if (d.type !== "212") continue;
    const go = /m_GameObject: \{fileID: (-?\d+)/.exec(d.text)?.[1];
    const nm = goName(go);
    if (/shadow|IndirectLight|^TableItem/i.test(nm) || /m_Enabled: 0/.test(d.text)) continue;
    const sg = /m_Sprite: \{fileID: (-?\d+), guid: ([0-9a-f]{32})/.exec(d.text);
    if (!sg || !guidIndex[sg[2]]) continue;
    let active = true;
    for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) if (!activeGo(tf(f).go)) active = false;
    if (!active) continue;
    const target = guidIndex[sg[2]];
    if (target.endsWith(".asset")) {
      // a Sprite asset: a rectangle of an atlas texture (Unity rects count y from the bottom)
      const st = fs.readFileSync(target, "utf8");
      const rc = /m_Rect:\s*\n\s+serializedVersion: \d+\s*\n\s+x: ([\d.]+)\s*\n\s+y: ([\d.]+)\s*\n\s+width: ([\d.]+)\s*\n\s+height: ([\d.]+)/.exec(st);
      const pv = /m_Pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/.exec(st);
      const tg = /m_RD:[\s\S]*?texture: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(st);
      if (!rc || !pv || !tg || !texName(tg[1])) { row.notes.push(`${nm}: sprite not found`); continue; }
      let active2 = true;
      for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) if (!activeGo(tf(f).go)) active2 = false;
      if (!active2) continue;
      const w2 = worldOf(tfOfGo[go]);
      const root2 = (() => { let f = tfOfGo[go]; while (tf(f).fa && tf(f).fa !== "0" && docs[tf(f).fa]) f = tf(f).fa; return tf(f).p; })();
      const pos2 = w2.p.map((v, k) => +(v - root2[k]).toFixed(5));
      row.parts.push({ go: nm, x: pos2[0], y: pos2[1], z: pos2[2], flat: w2.flat, files: [texName(tg[1])], pivots: [[Number(pv[1]), Number(pv[2])]], rect: rc.slice(1).map(Number) });
      continue;
    }
    const meta = fs.readFileSync(target + ".meta", "utf8");
    const align = Number(/\n    alignment: (\d+)/.exec(meta)?.[1] ?? 0);
    const sp = /\n    spritePivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/.exec(meta);
    // [Unity SpriteAlignment] 0 center, 1 top-left ... 7 bottom, 9 custom
    const ALIGN = [[0.5, 0.5], [0, 1], [0.5, 1], [1, 1], [0, 0.5], [1, 0.5], [0, 0], [0.5, 0], [1, 0]];
    const pivot = align === 9 && sp ? [Number(sp[1]), Number(sp[2])] : ALIGN[align] ?? [0.5, 0.5];
    const w = worldOf(tfOfGo[go]);
    const root = (() => { let f = tfOfGo[go]; while (tf(f).fa && tf(f).fa !== "0" && docs[tf(f).fa]) f = tf(f).fa; return tf(f).p; })();
    const pos = w.p.map((v, k) => +(v - root[k]).toFixed(5));
    // a sprite sheet (several sprites in one texture) isn't drawn whole
    if (/\n    spriteMode: 2/.test(meta)) { row.notes.push(`${nm}: sprite sheet, left out`); continue; }
    row.parts.push({ go: nm, x: pos[0], y: pos[1], z: pos[2], flat: w.flat, files: [path.basename(guidIndex[sg[2]])], pivots: [pivot] });
  }
  out.push(row);
}
fs.writeFileSync(path.join(__dirname, "props-extract.json"), JSON.stringify(out, null, 1));
// ---- src/propsData.ts ----
const r5 = (v) => +Number(v).toFixed(5);
const rows = [];
for (const r of out) {
  // two parts showing the same sprite (an animation's parts): keep the standing one
  // effect quads (Square.png: a light glow drawn by a shader in the game) are not art
  r.parts = r.parts.filter((p) => !p.files.some((f) => /^Square\.png$/i.test(f)));
  const parts = r.parts.filter((p, k) => !r.parts.some((q, j) => j !== k && q.files.join() === p.files.join() && (q.flat === false && p.flat === true || (j < k && q.flat === p.flat))));
  if (!parts.length) { console.warn(r.entity, "left out:", r.notes.join("; ") || "no sprites"); continue; }
  const o = { entity: r.entity, id: r.id, variation: r.variation, size: r.size, blocking: r.blocking };
  // [data] health past a million: can't be broken (boulders, shells, dynamos)
  if (r.hp !== undefined && r.hp < 1e6) o.hp = r.hp;
  if (r.loot) o.loot = r.loot;
  if (r.randomVariant) o.randomVariant = true;
  if (r.randomFlip) o.randomFlip = true;
  if (r.elec) o.elec = r.elec;
  o.parts = parts.map((p) => {
    const q = { files: p.files, pivots: p.pivots.map((v) => v.map(r5)), x: r5(p.x), y: r5(p.y), z: r5(p.z) };
    if (p.flat) q.flat = true;
    if (p.emissive) q.emissive = true;
    if (p.frames > 1) q.frames = p.frames;
    if (p.rect) q.rect = p.rect;
    return q;
  });
  rows.push(o);
}
const ts = `// Generated by tools/extract-props.cjs from the player's own Core Keeper export: file names and
// numbers only [data: each entity's prefab (objectID, variation, prefabTileSize, maxHealth,
// lootTableID, physics layer) and graphical prefab (sprite objects, positions, sprite assets, skins,
// variants)]. Don't edit by hand: change the tool and run it again.
// rect: a rectangle of an atlas texture [x, y from the bottom, width, height] (pixels)
export type GenPart = { files: string[]; pivots: [number, number][]; x: number; y: number; z: number; flat?: boolean; emissive?: boolean; frames?: number; rect?: [number, number, number, number] };
export type GenProp = {
  entity: string; id: number; variation: number; size: [number, number]; blocking: boolean; hp?: number; loot?: number;
  randomVariant?: boolean; randomFlip?: boolean; parts: GenPart[];
  // electricity: source energy, blocks (doesn't pass power on), circuit type (1 delay, 2 logic), connection
  // mode (2 cross, 16 I), output direction (x east, y north), trigger radius
  elec?: { source: number; blocks: boolean; circuit: number; mode: number; dir: [number, number]; radius?: number };
};
export const GEN_PROPS: GenProp[] = [
${rows.map((o) => "  " + JSON.stringify(o)).join(",\n")},
];
`;
fs.writeFileSync(OUT, ts);
console.log(`${out.length} entities read, ${rows.length} written to src/propsData.ts`);
