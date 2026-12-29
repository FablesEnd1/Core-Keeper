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
  "CocoonEntity", "BigLarvaEntity", "AcidLarvaEntity", "MushroomBruteEntity", "WinglingEntity", "ClayWormSegmentEntity", "WormSegmentEntity",
  "RaptorEntity", "RaptorBabyEntity", "CowEntity", "CowBabyEntity", "GoatEntity", "GoatBabyEntity", "RolyPolyEntity", "RolyPolyBabyEntity",
  "CowMountEntity", "GoatMountEntity", "RolyPolyMountEntity", "DodoMountEntity", "TurtleMountEntity", // saddled: see livestock.ts
  "FishShoalEntity", "BlueFireflyEntity", "HiveSpikeTrapEntity",
  // later biomes [data: placed by EnvironmentSpawnObjectsTable; objectType 900 enemies, 801 critters]
  "AncientGolemEntity", "BombScarabEntity", "CamelBabyEntity", "CamelEntity", "CavelingAssassinEntity", "CavelingGardenerEntity",
  "CavelingHunterEntity", "CavelingScholarEntity", "CrabEnemyEntity", "DodoBabyEntity", "DodoEntity", "InfectedCavelingEntity",
  "LavaButterflyEntity", "LavaSlimeBlobEntity", "MimiteEntity", "MoldTentacleEntity", "PoisonSlimeBlobEntity", "RobotMinerEntity",
  "RobotPatrollerEntity", "RobotSwarmerEntity", "SlipperySlimeBlobEntity", "SmallTentacleEntity", "TurtleBabyEntity", "TurtleEntity",
  "ShamanBossEntity", // Malugaz: drawn and moved as a creature, with its own tricks in game.ts
  "VoidCavelingBruteEntity", "VoidCavelingMinerEntity", "VoidCavelingShamanEntity", "VoidLarvaCocoonEntity", "VoidLarvaEntity",
  "ButterflyCitrusEntity", "ButterflyDreamyEntity", "ButterflyIcyEntity", "CritterBeetleEntity", "CritterCentipedeEntity",
  "CritterCockroachEntity", "CritterCrabEntity", "CritterCrab2Entity", "CritterGrasshopperEntity", "CritterLarvaVoidEntity",
  "CritterNewtEntity", "CritterPassageFlyEntity", "CritterScorpionEntity", "CritterShrewEntity", "CritterSnootFlyEntity",
  "CritterTinySnailEntity", "CritterWormEntity",
  // critters the rooms place [data: objectType 801 Critter]
  "ButterflyBaseEntity", "ButterflySunsetEntity", "ButterflyBasePersistentEntity", "CritterLarvaEntity", "YellowFireflyEntity",
  // pets [data: objectType 802]: see pets.ts
  "PetDogEntity", "PetCatEntity", "PetBirdEntity", "PetSlimeBlobEntity", "PetSlipperySlimeBlobEntity", "PetPoisonSlimeBlobEntity", "PetLavaSlimeBlobEntity",
  "PetPrinceSlimeBlobEntity", "PetBunnyEntity", "PetMothEntity", "PetTardigradeEntity", "PetWarlockEntity",
  "PetFrogEntity", "PetBirdBossEntity", "PetDaveEntity", "PetElectricEntity", "PetMagicEntity", "PetMeleeCatEntity", "PetMomoEntity",
  // summoned minions: see minions.ts
  "BatMinionEntity", "MinionPickaxeEntity", "MinionFireMiteEntity", "MinionMeleeEntity", "MinionPoisonEntity", "MinionRadiationEntity", "MinionOrbitingEntity",
  "GhostScholarEntity", // the Legendary Bow's
  "RoyalSlimeBlobEntity", // the King Slime's
  // in the places past the Great Wall
  "CavelingMummyEntity", "OrbitalTurretEntity", "SnarePlantEntity", "CrystalBigSnailEntity", "CicadaNymphEntity", "CicadaEnemyEntity", "CicadaEnemyNatureEntity",
  "GoldenBombScarabEntity",
  // saddled Drohmble and Orex; the Searpent (drawn as a worm, see worm.ts)
  "CamelMountEntity", "RaptorMountEntity", "SerpentWormSegmentEntity",
  // the Sulfur Worm (a worm too) and the Electro-Pest
  "AmoebaWormSegmentEntity", "AFPestElectricEntity",
  "AmoebaGiantSegmentEntity", // the Colossal Amoeba, made of 3D shapes: see amoeba.ts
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
// a pet's own colours: the first of its skins
const petGm = (entity) => {
  const f = path.join(A, "Data/PetDataBlock", entity.replace(/Entity$/, "") + ".asset");
  if (!fs.existsSync(f)) return undefined;
  const t = fs.readFileSync(f, "utf8"), i = t.indexOf("\n  skins:");
  return [...t.slice(i < 0 ? t.length : i).matchAll(/m_low: (-?\d+)/g)].map((m) => gmByAddr[m[1]]).find((g) => g);
};
const texName = (guid) => (guidIndex[guid] ? path.basename(guidIndex[guid]) : null);
const ED = path.join(A, "Data/EntityAuthoringDataBlock");
const prefabOfEntity = (name) => {
  const p = path.join(ED, name + ".asset");
  if (!fs.existsSync(p)) { const q = path.join(A, "GameObject", name + ".prefab"); return fs.existsSync(q) ? q : null; }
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
// what a graphical prefab's animation events do: { event: [sound, flash seconds (minus: a bright one), puffs [id, count, x, y, z]] }
// [data: SpriteObjectAnimationEventEffects; the sounds' names are in sfx.json]
const SFXJ = path.join(A, "../../some more files/sfx.json"), sfxName = {};
if (fs.existsSync(SFXJ)) for (const t of JSON.parse(fs.readFileSync(SFXJ, "utf8").replace(/^\uFEFF/, ""))) if (t.variants.length) sfxName[t.id] = t.internalName;
function eventsOf(gp) {
  const out = {};
  const list = /\n  effects:\n(  - eventName: [\s\S]*?)(?=\n--- !u!|$)/.exec(fs.readFileSync(gp, "utf8").replace(/\r/g, ""))?.[1];
  for (const e of (list ?? "").split(/(?:^|\n)  - eventName: /).slice(1)) {
    const name = /^\S+/.exec(e)?.[0], s = sfxName[/sound:\s*\n\s+value: (-?\d+)/.exec(e)?.[1]] ?? "";
    const dur = /playFlash: 1/.test(e) ? Number(/flashDuration: ([\d.]+)/.exec(e)?.[1] ?? 0.3) * (/flashType: 1/.test(e) ? -1 : 1) : 0;
    const puffs = [...e.matchAll(/- puff: (-?\d+)\s*\n\s+particleCount: (\d+)\s*\n\s+position: \{x: ([-\d.e]+), y: ([-\d.e]+), z: ([-\d.e]+)\}/g)].map((m) => m.slice(1).map((v) => +Number(v).toFixed(4)));
    if (name && (s || dur || puffs.length)) out[name] = puffs.length ? [s, dur, puffs] : [s, dur];
  }
  return Object.keys(out).length ? out : undefined;
}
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
    const texs = [...a.matchAll(/\n\s+(?:- )?texture: \{fileID: \d+, guid: ([0-9a-f]{32})[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: ([0-9a-f]{32}))?[^\n]*\n[^\n]*\n\s+pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}(?:\n\s+positionalData:\s*\n\s+- frames:((?:\n\s+- \{x: [^\n]*)+))?/g)]
      .map((m) => ({ file: texName(m[1]), emissive: m[2] ? texName(m[2]) : undefined, pivot: [+Number(m[3]).toFixed(5), +Number(m[4]).toFixed(5)],
        // a saddle's positional data: where the rider sits, per frame
        seat: m[5] && /Saddle$/.test(base) ? [...m[5].matchAll(/x: ([-\d.e]+), y: ([-\d.e]+)/g)].map((q) => [+Number(q[1]).toFixed(4), +Number(q[2]).toFixed(4)]) : undefined }));
    const frames = Number(/srcFrameCount: (\d+)/.exec(a)?.[1] ?? 1), fps = Number(/\n\s+fps: ([\d.]+)/.exec(a)?.[1] ?? 10);
    const loop = /\n\s+loop: 1/.test(a);
    if (!texs.length || !texs[0].file) continue;
    const main = texs[0].file.replace(/\.png$/, "");
    const name = main.startsWith(base + "_") ? main.slice(base.length + 1) : main.replace(/^[^_]*_/, "");
    const row = { name: name.replace(/_\d+$/, ""), frames, fps, loop };
    // [decompiled: PugSprite FrameAnimation / SpriteObject] each frame shows 1 + holdFrames ticks at fps; a non-looping
    // animation goes on to its exit animation when done; playing B from A first plays A's transition to B, if any
    const hold = [...a.matchAll(/\n\s+- holdFrames: (\d+)/g)].map((m) => Number(m[1])).slice(0, frames);
    if (hold.some((h) => h > 0)) row.hold = hold;
    // the events that go off as a frame comes on: bit n of its mask is the asset's nth event [decompiled: SpriteAsset]
    const names = /\n  m_events:\s*\n((?:  - .*\n)+)/.exec(sec)?.[1].trim().split(/\s*\n\s*- |^- /).filter(Boolean).map((v) => v.trim()) ?? [];
    const ev = {};
    [...a.matchAll(/\n\s+- holdFrames: \d+\s*\n\s+eventMask: (-?\d+)/g)].slice(0, frames).forEach((m, i) => { const on = names.filter((_, b) => Number(m[1]) & (1 << b)); if (on.length) ev[i] = on; });
    if (Object.keys(ev).length) row.ev = ev;
    row._guid = a.slice(0, 36);
    const ex = /m_exitAnimationGuid: (\S+)/.exec(a)?.[1];
    if (ex && !/^0{8}-/.test(ex)) row._exit = ex;
    const tr = [...a.matchAll(/m_toGuid: (\S+)\s*\n\s+m_transitionGuid: (\S+)/g)].map((m) => [m[1], m[2]]);
    if (tr.length) row._trans = tr;
    for (const t of texs) {
      if (!t.file) continue;
      const dir = /_side(_\d+)?\.png$/.test(t.file) ? "side" : /_up(_\d+)?\.png$/.test(t.file) ? "up" : "down";
      row[dir] ??= { file: t.file, pivot: t.pivot, ...(t.seat ? { seat: t.seat } : {}), ...(t.emissive === t.file.replace(/\.png$/, "_emissive.png") ? { emissive: true } : {}) };
    }
    out.push(row);
  }
  const byGuid = Object.fromEntries(out.map((r) => [r._guid, r.name]));
  for (const r of out) {
    if (r._exit && byGuid[r._exit]) r.exit = byGuid[r._exit];
    const tr = (r._trans ?? []).filter(([to, via]) => byGuid[to] && byGuid[via]).map(([to, via]) => [byGuid[to], byGuid[via]]);
    if (tr.length) r.trans = Object.fromEntries(tr);
    delete r._guid; delete r._exit; delete r._trans;
  }
  return { base, anims: out, gm };
}
// the body sprite of a graphical prefab: the first sprite object (not a shadow) whose asset animates;
// the other animated sprite objects (a head, horns) become its parts, in front of it (z < 0) or behind.
// Saddles only show on a saddled mount, so they're left out of the others.
function bodyOf(gp, mount = false) {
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
    const seat = mount && /saddle/i.test(nm);
    if (/shadow/i.test(nm) || (!seat && (/saddle/i.test(nm) || /m_IsActive: 0/.test(docs[go] ?? "")))) continue;
    const addr = /m_assetRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d)?.[1];
    const p = addr && spriteByAddr[addr];
    if (!p || /shadow/i.test(path.basename(p)) || (!seat && /saddle/i.test(path.basename(p)))) continue;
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
  row.hp = num(/\n\s+maxHealth: (\d+)/) ?? 0; // (pets have none: nothing can hurt them)
  row.regen = /hasHealthRegeneration: 1/.test(t) ? num(/healthIncreasePercentPerFiveSeconds: (\d+)/) : 0;
  // [decompiled: MovementSpeedAuthoring.speed; the web edition's enemies move speed / 10 tiles a second]
  row.speed = num(/\n  speed: ([\d.]+)/) ?? 0;
  row.walk = [num(/minWalkDistance: ([\d.]+)/), num(/maxWalkDistance: ([\d.]+)/)];
  row.walkMul = num(/\n\s+movementSpeedMultiplier: ([-\d.]+)/) ?? 1;
  row.chaseAt = num(/chaseAtDistance: ([\d.]+)/);
  row.chaseMul = num(/\n\s+moveSpeedMultiplier: ([\d.]+)/) ?? 1;
  row.keep = [num(/minDistanceToKeep: ([\d.]+)/), num(/maxDistanceToKeep: ([\d.]+)/)];
    row.side = num(/distanceToStartSideStepping: ([\d.]+)/) || undefined;
    row.avoid = num(/obstacleAvoidDistance: ([\d.]+)/) || undefined;
  row.melee = num(/\n\s+meleeDamage: (\d+)/);
  row.meleeCd = [num(/durationBeforeDamageDeal: [\d.]+\s*\n\s+minCooldown: ([\d.]+)/), num(/durationBeforeDamageDeal: [\d.]+\s*\n\s+minCooldown: [\d.]+\s*\n\s+maxCooldown: ([\d.]+)/)];
  row.meleeReach = num(/minDistanceToAttemptHit: ([\d.]+)/);
  // the melee attack state [decompiled: MeleeAttackStateSystem]: anticipation, hit time, when the damage lands, the
  // lunge force and the hit's radius and distance in front
  const antic = num(/\n\s+anticipationDuration: ([\d.]+)/);
  if (antic !== undefined && row.melee) row.meleeState = { antic, hit: num(/\n\s+hitDuration: ([\d.]+)/) ?? 0, dealAt: num(/\n\s+durationBeforeDamageDeal: ([\d.]+)/) ?? 0,
    lunge: num(/\n\s+moveForceForward: ([\d.]+)/) ?? 0, hitR: num(/\n\s+hitRadius: ([\d.]+)/) ?? 0.5, infront: num(/\n\s+hitDistanceInfront: ([\d.]+)/) ?? 0 };
  // idle and combat emotes [data: IdleEmoteStateAuthoring / CombatEmoteStateAuthoring]: the animations with their
  // wait (in the idle animation) before, their length, and the cooldown between emotes
  const ib = [...t.matchAll(/\n  emoteAnimations:\n((?:  - animation: \w+\n(?:    \w+: [-\d.]+\n)+)+)  minCooldown: ([\d.]+)\n  maxCooldown: ([\d.]+)/g)][0];
  if (ib) row.idleEmote = { cd: [Number(ib[2]), Number(ib[3])], anims: [...ib[1].matchAll(/  - animation: (\w+)\n    preIdleMinDuration: ([\d.]+)\n    preIdleMaxDuration: ([\d.]+)\n    duration: ([\d.]+)\n    mustBeOnWalkableGround: (\d)/g)]
    .map((m) => ({ name: m[1], pre: [Number(m[2]), Number(m[3])], dur: Number(m[4]), ...(m[5] === "1" ? { walkable: 1 } : {}) })) };
  const cb = /\n  emoteInstantlyChance: ([\d.]+)\n  minCooldown: ([\d.]+)\n  maxCooldown: ([\d.]+)\n  emoteAnimations:\n((?:  - animation: \w+\n(?:    \w+: [-\d.]+\n)+)+)/.exec(t);
  if (cb) row.combatEmote = { instant: Number(cb[1]), cd: [Number(cb[2]), Number(cb[3])], anims: [...cb[4].matchAll(/  - animation: (\w+)\n    duration: ([\d.]+)\n    preCombatMinDuration: ([\d.]+)\n    preCombatMaxDuration: ([\d.]+)/g)]
    .map((m) => ({ name: m[1], dur: Number(m[2]), pre: [Number(m[3]), Number(m[4])] })) };
  // sleeping [data: SleepStateAuthoring; decompiled: SleepStateRequest / SleepStateSystem]
  const sl = /\n  minSleepCooldown: ([\d.]+)\n  maxSleepCooldown: ([\d.]+)\n  minPreFallAsleepDuration: ([\d.]+)\n  maxPreFallAsleepDuration: ([\d.]+)\n  minSleepDuration: ([\d.]+)\n  maxSleepDuration: ([\d.]+)\n  wakeUpDuration: ([\d.]+)\n  radiusFromVisiblePlayerToAwake: ([\d.]+)/.exec(t);
  if (sl) row.sleep = { cd: [+sl[1], +sl[2]], pre: [+sl[3], +sl[4]], dur: [+sl[5], +sl[6]], wake: +sl[7], wakeR: +sl[8] };
  // a box hit instead of a circle (hitBoxHalfWidth across, hitBoxHalfLength along the swing), the hit's offset north
  // (hitOffset z), swinging only along the axes, and tile damage when hitTiles is set (the brute's ground slam)
  if (row.meleeState) {
    const ms = row.meleeState;
    const bw = num(/\n\s+hitBoxHalfWidth: ([\d.]+)/), bl = num(/\n\s+hitBoxHalfLength: ([\d.]+)/);
    if (bw && bl) { ms.bw = bw; ms.bl = bl; }
    const oz = num(/\n\s+hitOffset:\s*\n\s+x: [-\d.]+\s*\n\s+y: [-\d.]+\s*\n\s+z: ([-\d.]+)/);
    if (oz) ms.offZ = oz;
    if (num(/\n\s+hitInDiscreteDirections: (\d)/) === 1) ms.disc = 1;
    const td = num(/\n\s+tileDamage: (\d+)/), tdm = num(/\n\s+tileDamageMultiplier: ([\d.]+)/) ?? 1;
    if (num(/\n\s+hitTiles: (\d)/) === 1 && td) ms.tile = Math.round(td * tdm);
  }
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
  const b = e.gfx && bodyOf(e.gfx, /MountEntity$/.test(name));
  if (!b) { console.warn(name, "no body sprite"); row.anims = []; }
  else { const evs = eventsOf(e.gfx); if (evs) row.events = evs; row.sprite = b.base; row.anims = b.anims; const gm = petGm(row.entity) ?? b.gm; if (gm) row.gm = gm; if (b.parts) row.parts = b.parts; }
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
export type CreatureStrip = { file: string; pivot: [number, number]; emissive?: boolean; seat?: number[][] };
export type CreatureAnim = { name: string; frames: number; fps: number; loop: boolean; hold?: number[]; ev?: Record<number, string[]>; exit?: string; trans?: Record<string, string>; down?: CreatureStrip; side?: CreatureStrip; up?: CreatureStrip };
/** what an animation's event does: its sound, a white flash (seconds; minus: a bright one), puffs [id, count, x, y, z] */
export type EventFx = Record<string, [string, number, number[][]?]>;
/** the same for the two that aren't in the list below */
export const EVENT_FX: Record<string, EventFx> = ${JSON.stringify(Object.fromEntries([["larva", "Larva"], ["slime", "SlimeBlob"], ["shrooman", "MushroomEnemy"]].map(([k, f]) => [k, path.join(A, "GameObject", f + ".prefab")]).filter(([, p]) => fs.existsSync(p)).map(([k, p]) => [k, eventsOf(p) ?? {}])))};
export type CreatureDef = {
  entity: string; id: number; hp: number; regen: number; speed: number; walk: (number | null)[]; walkMul: number;
  chaseAt?: number; chaseMul: number; keep: (number | null)[]; side?: number; avoid?: number; melee?: number; meleeCd: (number | null)[]; meleeReach?: number;
  idleEmote?: { cd: [number, number]; anims: { name: string; pre: [number, number]; dur: number; walkable?: number }[] };
  combatEmote?: { instant: number; cd: [number, number]; anims: { name: string; dur: number; pre: [number, number] }[] };
  sleep?: { cd: [number, number]; pre: [number, number]; dur: [number, number]; wake: number; wakeR: number };
  meleeState?: { antic: number; hit: number; dealAt: number; lunge: number; hitR: number; infront: number; bw?: number; bl?: number; offZ?: number; disc?: number; tile?: number };
  ranged?: { id: number; damage?: number; cd: (number | null)[]; range?: number; entity?: string; speed?: number; sprite?: CreatureAnim; gm?: string };
  loot?: number; radius: number; hostile: boolean; sprite?: string; anims: CreatureAnim[]; events?: EventFx;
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
