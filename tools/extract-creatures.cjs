// Reads creatures from your own Core Keeper export and writes src/creaturesData.ts (file names and
// numbers only; no game files are copied). Usage:
//   node tools/extract-creatures.cjs <path to ExportedProject/Assets>
// For each entity in CREATURES, from its entity prefab: objectID, maxHealth and health regeneration,
// MovementSpeed speed, the random walk's distances, the chase state's distance and speed multiplier,
// melee damage and cooldowns, a ranged attack's projectile / damage / cooldown / range, lootTableID and
// its collider radius. From its graphical prefab: the body's sprite asset, every animation's down /
// side / up strips (named <asset>_<animation>[_side|_up].png), frame count, fps and pivots.
const fs = require("fs"), path = require("path");
const A = process.argv[2];
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-creatures.cjs <ExportedProject/Assets>"); process.exit(1); }
const OUT = process.argv[3] || path.join(__dirname, "../src/creaturesData.ts"); // (a 2nd argument writes elsewhere: the tests)
// [our list] the creatures of the Underground, Clay Caves and Forgotten Ruins this edition didn't have
const CREATURES = [
  "CavelingEntity", "CavelingSkirmisherEntity", "CavelingSpearmanEntity", "CavelingShamanEntity", "CavelingBruteEntity",
  "CocoonEntity", "BigLarvaEntity", "AcidLarvaEntity", "MushroomBruteEntity", "WinglingEntity", "ClayWormSegmentEntity",
  "RaptorEntity", "RaptorBabyEntity", "CowEntity", "CowBabyEntity", "GoatEntity", "GoatBabyEntity", "RolyPolyEntity", "RolyPolyBabyEntity",
  "FishShoalEntity", "BlueFireflyEntity", "HiveSpikeTrapEntity",
  // later biomes [data: placed by EnvironmentSpawnObjectsTable; objectType 900 enemies, 801 critters]
  "AncientGolemEntity", "BombScarabEntity", "CamelBabyEntity", "CamelEntity", "CavelingAssassinEntity", "CavelingGardenerEntity",
  "CavelingHunterEntity", "CavelingScholarEntity", "CrabEnemyEntity", "DodoBabyEntity", "DodoEntity", "InfectedCavelingEntity",
  "LavaButterflyEntity", "LavaSlimeBlobEntity", "MimiteEntity", "MoldTentacleEntity", "PoisonSlimeBlobEntity", "RobotMinerEntity",
  "RobotPatrollerEntity", "RobotSwarmerEntity", "SlipperySlimeBlobEntity", "SmallTentacleEntity", "TurtleBabyEntity", "TurtleEntity",
  "VoidCavelingBruteEntity", "VoidCavelingMinerEntity", "VoidCavelingShamanEntity", "VoidLarvaCocoonEntity", "VoidLarvaEntity",
  "ButterflyCitrusEntity", "ButterflyDreamyEntity", "ButterflyIcyEntity", "CritterBeetleEntity", "CritterCentipedeEntity",
  "CritterCockroachEntity", "CritterCrabEntity", "CritterCrab2Entity", "CritterGrasshopperEntity", "CritterLarvaVoidEntity",
  "CritterNewtEntity", "CritterPassageFlyEntity", "CritterScorpionEntity", "CritterShrewEntity", "CritterSnootFlyEntity",
  "CritterTinySnailEntity", "CritterWormEntity",
  // critters the rooms place [data: objectType 801 Critter]
  "ButterflyBaseEntity", "ButterflySunsetEntity", "ButterflyBasePersistentEntity", "CritterLarvaEntity", "YellowFireflyEntity",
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
const addrOf = (t) => /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(t)?.[1];
const spriteByAddr = {};
for (const f of fs.readdirSync(path.join(A, "Data/SpriteAsset"))) if (f.endsWith(".asset")) {
  const p = path.join(A, "Data/SpriteAsset", f);
  const a = addrOf(fs.readFileSync(p, "utf8").slice(0, 1500));
  if (a) spriteByAddr[a] = p;
}
const gfxByAddr = {};
for (const f of fs.readdirSync(path.join(A, "Data/GraphicalObjectDataBlock"))) if (f.endsWith(".asset")) {
  const t = fs.readFileSync(path.join(A, "Data/GraphicalObjectDataBlock", f), "utf8");
  const g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(t);
  if (addrOf(t) && g) gfxByAddr[addrOf(t)] = guidIndex[g[1]];
}
// gradient maps (a gray sprite's colors): address -> file
const gmByAddr = {};
for (const f of fs.readdirSync(path.join(A, "Data/GradientMapDataBlock"))) if (f.endsWith(".asset")) {
  const a = addrOf(fs.readFileSync(path.join(A, "Data/GradientMapDataBlock", f), "utf8").slice(0, 1500));
  if (a) gmByAddr[a] = f;
}
const texName = (guid) => (guidIndex[guid] ? path.basename(guidIndex[guid]) : null);
const ED = path.join(A, "Data/EntityAuthoringDataBlock");
const prefabOfEntity = (name) => {
  const p = path.join(ED, name + ".asset");
  if (!fs.existsSync(p)) return null;
  const g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(fs.readFileSync(p, "utf8"));
  return g && guidIndex[g[1]];
};
// object id -> entity prefab (for projectiles), read lazily
let byId = null;
const prefabOfId = (id) => {
  if (!byId) {
    byId = {};
    for (const f of fs.readdirSync(ED)) if (f.endsWith(".asset")) {
      const g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(fs.readFileSync(path.join(ED, f), "utf8"));
      const pf = g && guidIndex[g[1]];
      if (!pf) continue;
      const m = /\n  objectInfo:\s*\n    objectID: (\d+)/.exec(fs.readFileSync(pf, "utf8").slice(0, 20000));
      if (m && !byId[m[1]]) byId[m[1]] = pf;
    }
  }
  return byId[id];
};
// a sprite asset's animations: [{ name, down, side, up: {file, pivot}, frames, fps, loop }]
function animsOf(p) {
  const s = fs.readFileSync(p, "utf8");
  const base = path.basename(p, ".asset");
  const out = [];
  const gma = /m_defaultPrimaryGradientMap:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(s)?.[1];
  const gm = gma && gma !== "0" ? gmByAddr[gma] : undefined;
  const sec = s.split(/\n  m_animations:\s*\n/)[1];
  if (!sec) return { base, anims: out, gm };
  for (const a of sec.split(/\n  - m_guid: /).map((x, i) => (i === 0 ? x.replace(/^\s*- m_guid: /, "") : x))) {
    const texs = [...a.matchAll(/\n\s+(?:- )?texture: \{fileID: \d+, guid: ([0-9a-f]{32})[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: ([0-9a-f]{32}))?[^\n]*\n[^\n]*\n\s+pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/g)]
      .map((m) => ({ file: texName(m[1]), emissive: m[2] ? texName(m[2]) : undefined, pivot: [+Number(m[3]).toFixed(5), +Number(m[4]).toFixed(5)] }));
    const frames = Number(/srcFrameCount: (\d+)/.exec(a)?.[1] ?? 1), fps = Number(/\n\s+fps: ([\d.]+)/.exec(a)?.[1] ?? 10);
    const loop = /\n\s+loop: 1/.test(a);
    if (!texs.length || !texs[0].file) continue;
    const main = texs[0].file.replace(/\.png$/, "");
    const name = main.startsWith(base + "_") ? main.slice(base.length + 1) : main.replace(/^[^_]*_/, "");
    const row = { name: name.replace(/_\d+$/, ""), frames, fps, loop };
    for (const t of texs) {
      if (!t.file) continue;
      const dir = /_side(_\d+)?\.png$/.test(t.file) ? "side" : /_up(_\d+)?\.png$/.test(t.file) ? "up" : "down";
      row[dir] ??= { file: t.file, pivot: t.pivot, ...(t.emissive === t.file.replace(/\.png$/, "_emissive.png") ? { emissive: true } : {}) };
    }
    out.push(row);
  }
  return { base, anims: out, gm };
}
// the body sprite of a graphical prefab: the first sprite object (not a shadow) whose asset animates;
// the other animated sprite objects (a head, horns) become its parts, in front of it (z < 0) or behind.
// Saddles only show on a saddled mount, so they're left out.
function bodyOf(gp) {
  const gt = fs.readFileSync(gp, "utf8");
  const docs = {};
  for (const d of gt.split(/\n--- !u!/)) { const m = /^(\d+) &(-?\d+)/.exec(d); if (m) docs[m[2]] = d; }
  const goOf = (d) => /m_GameObject: \{fileID: (-?\d+)/.exec(d)?.[1];
  const nameOf = (go) => /m_Name: ([^\n]*)/.exec(docs[go] ?? "")?.[1]?.trim() ?? "";
  const zOf = (go) => { for (const d of Object.values(docs)) if (/^4 /.test(d) && goOf(d) === go) return Number(/m_LocalPosition: \{x: [-\d.e]+, y: [-\d.e]+, z: ([-\d.e]+)/.exec(d)?.[1] ?? 0); return 0; };
  const animated = [];
  for (const d of Object.values(docs)) {
    if (!/\n  m_assetRef:/.test(d)) continue;
    const go = goOf(d), nm = nameOf(go);
    if (/shadow|saddle/i.test(nm) || /m_IsActive: 0/.test(docs[go] ?? "")) continue;
    const addr = /m_assetRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d)?.[1];
    const p = addr && spriteByAddr[addr];
    if (!p || /shadow|saddle/i.test(path.basename(p))) continue;
    const r = animsOf(p);
    if (!r.anims.length) continue;
    const ov = /\n  primaryGradientMap:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d)?.[1];
    if (ov && gmByAddr[ov]) r.gm = gmByAddr[ov];
    r.z = zOf(go);
    animated.push(r);
  }
  if (animated.length) {
    const [body, ...more] = animated;
    // (a repeat of the body's own sprite, like the spike trap's three spikes, isn't drawn again)
    const rest = more.filter((r) => r.base !== body.base);
    if (rest.length) body.parts = rest.map((r) => ({ sprite: r.base, anims: r.anims, gm: r.gm, z: +(r.z - body.z).toFixed(4) }));
    return body;
  }
  for (const d of gt.split(/\n--- !u!/)) {
    if (!/\n  m_assetRef:/.test(d)) continue;
    const addr = /m_assetRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d)?.[1];
    const p = addr && spriteByAddr[addr];
    if (!p || /shadow/i.test(path.basename(p))) continue;
    const r = animsOf(p);
    // the sprite object's own gradient map, when it names one that exists
    const ov = /\n  primaryGradientMap:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d)?.[1];
    if (ov && gmByAddr[ov]) r.gm = gmByAddr[ov];
    if (r.anims.length) return r;
  }
  // no animated asset: a still sprite (cocoon, trap) from the first sprite object
  for (const d of gt.split(/\n--- !u!/)) {
    const addr = /m_assetRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d)?.[1];
    const p = addr && spriteByAddr[addr];
    if (!p || /shadow/i.test(path.basename(p))) continue;
    const s = fs.readFileSync(p, "utf8");
    const m = /m_staticSpriteData:\s*\n\s+texture: \{fileID: \d+, guid: ([0-9a-f]{32})[\s\S]*?pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}/.exec(s);
    if (m && texName(m[1])) return { base: path.basename(p, ".asset"), anims: [{ name: "idle", frames: 1, fps: 1, loop: true, down: { file: texName(m[1]), pivot: [Number(m[2]), Number(m[3])] } }] };
  }
  return null;
}
function readEntity(pf) {
  const t = fs.readFileSync(pf, "utf8");
  const num = (re) => { const m = re.exec(t); return m ? Number(m[1]) : undefined; };
  const all = (re) => [...t.matchAll(re)].map((m) => Number(m[1]));
  const gr = /graphicalRef:\s+m_address:\s+m_low: (-?\d+)/.exec(t);
  return {
    t, num, all,
    id: num(/\n  objectInfo:\s*\n    objectID: (\d+)/),
    gfx: gr && gfxByAddr[gr[1]],
  };
}
const out = [];
for (const name of CREATURES) {
  const pf = prefabOfEntity(name);
  if (!pf) { console.warn(name, "no entity prefab"); continue; }
  const e = readEntity(pf);
  const { t, num, all } = e;
  const row = { entity: name, id: e.id };
  row.hp = num(/\n\s+maxHealth: (\d+)/);
  row.regen = /hasHealthRegeneration: 1/.test(t) ? num(/healthIncreasePercentPerFiveSeconds: (\d+)/) : 0;
  // [decompiled: MovementSpeedAuthoring.speed; the web edition's enemies move speed / 10 tiles a second]
  row.speed = num(/\n  speed: ([\d.]+)/) ?? 0;
  row.walk = [num(/minWalkDistance: ([\d.]+)/), num(/maxWalkDistance: ([\d.]+)/)];
  row.walkMul = num(/\n\s+movementSpeedMultiplier: ([-\d.]+)/) ?? 1;
  row.chaseAt = num(/chaseAtDistance: ([\d.]+)/);
  row.chaseMul = num(/\n\s+moveSpeedMultiplier: ([\d.]+)/) ?? 1;
  row.keep = [num(/minDistanceToKeep: ([\d.]+)/), num(/maxDistanceToKeep: ([\d.]+)/)];
  row.melee = num(/\n\s+meleeDamage: (\d+)/);
  row.meleeCd = [num(/durationBeforeDamageDeal: [\d.]+\s*\n\s+minCooldown: ([\d.]+)/), num(/durationBeforeDamageDeal: [\d.]+\s*\n\s+minCooldown: [\d.]+\s*\n\s+maxCooldown: ([\d.]+)/)];
  row.meleeReach = num(/minDistanceToAttemptHit: ([\d.]+)/);
  const pid = num(/\n\s+projectileID: (\d+)/);
  if (pid) {
    const rd = num(/\n\s+rangeDamage: (\d+)/), mul = num(/\n\s+rangeDamage: \d+\s*\n\s+damageMultiplier: ([\d.]+)/) ?? 1;
    const ranged = { id: pid, damage: rd !== undefined ? Math.round(rd * mul) : undefined,
      cd: [num(/maxDistanceFromTargetToAllowAttack: [\d.]+\s*\n\s+minCooldown: ([\d.]+)/), num(/maxDistanceFromTargetToAllowAttack: [\d.]+\s*\n\s+minCooldown: [\d.]+\s*\n\s+maxCooldown: ([\d.]+)/)],
      range: num(/maxDistanceFromTargetToAllowAttack: ([\d.]+)/) };
    const pp = prefabOfId(pid);
    if (pp) {
      const pe = readEntity(pp);
      ranged.entity = path.basename(pp, ".prefab");
      ranged.speed = pe.num(/\n  speed: ([\d.]+)/);
      const b = pe.gfx && bodyOf(pe.gfx);
      if (b) { ranged.sprite = b.anims[0]; if (b.gm) ranged.gm = b.gm; }
    }
    row.ranged = ranged;
  }
  row.loot = all(/\n\s+lootTableID: (\d+)/g).find((v) => v > 0);
  row.radius = num(/\n\s+Radius: ([\d.]+)/) ?? 0.375;
  row.hostile = row.chaseAt !== undefined && (row.melee > 0 || !!row.ranged);
  const b = e.gfx && bodyOf(e.gfx);
  if (!b) { console.warn(name, "no body sprite"); row.anims = []; }
  else { row.sprite = b.base; row.anims = b.anims; if (b.gm) row.gm = b.gm; if (b.parts) row.parts = b.parts; }
  out.push(row);
}
// Skin variants: these creatures share their base's graphical prefab and are recolored by a reskin
// table this script doesn't read; their own sprite sheets are in the export under the variant's name, so
// the base sheet names are swapped for them where every swapped file exists [our mapping by name]
const SKINS = {
  PoisonSlimeBlobEntity: ["slimeBlob_orange", "slimeBlob_poison"], SlipperySlimeBlobEntity: ["slimeBlob_orange", "slimeBlob_slippery"],
  LavaSlimeBlobEntity: ["slimeBlob_orange", "slimeBlob_lava"], ButterflySunsetEntity: ["butterflyCrimson", "butterflySunset"],
  ButterflyCitrusEntity: ["butterflyCrimson", "butterflyCitrus"], ButterflyDreamyEntity: ["butterflyCrimson", "butterflyDreamy"],
  ButterflyIcyEntity: ["butterflyCrimson", "butterflyIcy"],
};
const texDir = path.join(A, "Texture2D");
for (const o of out) {
  const sk = SKINS[o.entity];
  if (!sk) continue;
  const js = JSON.stringify(o.anims).split(sk[0]).join(sk[1]);
  const files = [...js.matchAll(/"file":"([^"]+)"/g)].map((m) => m[1]);
  if (files.every((f) => fs.existsSync(path.join(texDir, f)))) { o.anims = JSON.parse(js); if (o.sprite) o.sprite = o.sprite.split(sk[0]).join(sk[1]); }
  else console.log(o.entity, "skin files missing:", files.filter((f) => !fs.existsSync(path.join(texDir, f))).join(" "));
}
const ts = `// Generated by tools/extract-creatures.cjs from the player's own Core Keeper export: file names
// and numbers only [data: each creature's entity prefab (health, speed, walk / chase / attack states,
// loot, collider) and graphical prefab (its sprite asset's animations)]. Don't edit by hand: change
// the tool and run it again. (Fish shoals and blue fireflies are particle effects: not here.)
export type CreatureStrip = { file: string; pivot: [number, number]; emissive?: boolean };
export type CreatureAnim = { name: string; frames: number; fps: number; loop: boolean; down?: CreatureStrip; side?: CreatureStrip; up?: CreatureStrip };
export type CreatureDef = {
  entity: string; id: number; hp: number; regen: number; speed: number; walk: (number | null)[]; walkMul: number;
  chaseAt?: number; chaseMul: number; keep: (number | null)[]; melee?: number; meleeCd: (number | null)[]; meleeReach?: number;
  ranged?: { id: number; damage?: number; cd: (number | null)[]; range?: number; entity?: string; speed?: number; sprite?: CreatureAnim; gm?: string };
  loot?: number; radius: number; hostile: boolean; sprite?: string; anims: CreatureAnim[];
  // the gradient map that colors its gray sprites (a GradientMapDataBlock file)
  gm?: string;
  // more animated parts drawn with the body (z < 0: in front of it), playing the same animation
  parts?: { sprite: string; anims: CreatureAnim[]; gm?: string; z: number }[];
};
export const CREATURES: CreatureDef[] = [
${out.filter((o) => o.anims.length).map((o) => "  " + JSON.stringify(o)).join(",\n")},
];
`;
fs.writeFileSync(OUT, ts);
for (const o of out) console.log(o.entity, o.id, "hp", o.hp, "spd", o.speed, "chase", o.chaseAt, "x" + o.chaseMul, "melee", o.melee, o.ranged ? `ranged ${o.ranged.entity} ${o.ranged.damage} spd ${o.ranged.speed} ${o.ranged.sprite?.down?.file}` : "", "loot", o.loot, "|", o.sprite, o.gm ?? "-", o.ranged?.gm ?? "", (o.parts ?? []).map((q) => "+" + q.sprite + "(" + q.z + ")").join(" "), o.anims.map((a) => `${a.name}:${a.frames}${a.down ? "d" : ""}${a.side ? "s" : ""}${a.up ? "u" : ""}`).join(" "));
