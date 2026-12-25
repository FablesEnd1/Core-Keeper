// Reads which sounds objects, creatures and tiles make when hit and broken, and how each sound is played, into
// src/soundsData.ts (names and numbers only).
// node tools/extract-sounds.cjs <ExportedProject/Assets> [sfx.json]
// [data: SfxTableElement assets, here from sfx.json (the same tables with their sounds' names); EntityMonoBehaviour.soundOptions
// takeDamageSfx / deathSfx of each object's graphical prefab; TileEffectAuthoring sfxTableDamageId / sfxTableDestroyId]
const fs = require("fs"), path = require("path");
const A = process.argv[2], JSN = process.argv[3] || path.join(A, "../../some more files/sfx.json");
const tables = JSON.parse(fs.readFileSync(JSN, "utf8").replace(/^\uFEFF/, ""));
const byId = new Map(tables.map((t) => [t.id, t])), byName = new Map(tables.map((t) => [t.internalName, t]));
// played by name in the code
const NAMED = ["robotBossSmallProjectileAttackSfx", "robotBossEnragedSmallProjectileAttackSfx", "robotBossFootstepLayer1Sfx", "robotBossAngrySfx", "robotBossAnticipationLongSfx", "robotBossChargeRangeAttackSfx", "robotBossEnrageLaughSfx", "robotBossBigProjectileAttackSfx", "robotBossEnragedBigProjectileAttackSfx", "robotBossAnticipationSfx",
  "robotBossMortarAttackLaunchSfx", "robotBossMortarFireAttackLaunchSfx", "robotBossDamagedLegSfx", "robotBossBigChargeAttackSfx", "EchoExplosion", "electricProjectileSpawnSfx", "birdBossStoneSpawn", "birdBossStoneDeath", "voidBruteAttackSfx", "cavelingShamanIdleSfx", "cocoonHatchDefaultSfx", "pettingSound", "conveyorBeltSfx", "electricityGeneratorSfx", "undergroundGeneratorSfx", "robotArmSfx", "robotFarmArmSfx", "seedArmRotateSfx", "shredderSfx", "incineratorSfx", "seedExtractorSfx",
  "waypointStartup", "waypointActivate", "portalTakeDamage", "portalDeath",
  "itemCollectorScanSfx", "torchFireSfx", "flamethrowerStartSfx", "flamethrowerLoopSfx", "flamethrowerEndSfx", "bigFireworkCountDown", "bigFireworkExplode", "bigFireworkTakeOff", "fireworkExplode",
  "wallBossBulbSplatter", "wallBossBulbTakeDamage", "wallBossDeathExplosion", "wallBossDeathScream", "wallBossDeathThud", "wallBossEarthquakeLoop", "wallBossHeadEmerge", "wallBossHeadTakeDamage",
  "snakeBossGrowl", "snakeBossGrowlLoop", "snakeBossGrowlUnderwaterLoop", "snakeBossHurt", "snakeBossDeath", "snakeBossElectricChargeUp", "waterLoop",
  "hydraBossActivateGrowl", "hydraBossBiteAnticipation", "hydraBossBiteAttack", "hydraBossDeath", "hydraBossEmergeFromGround", "hydraBossEmergeFromWater", "hydraBossEmergeGhost", "hydraBossIceShardDeath", "hydraBossIceShardImpact", "hydraBossIceShardShoot",
  "hydraBossIceShardTakeDamage", "hydraBossImpactGround", "hydraBossImpactWater", "hydraBossLaserBeamAnticipation", "hydraBossLaserBeamAttack", "hydraBossLavaShoot", "hydraBossLavaShotImpact", "hydraBossMovingBeneathGroundLoop", "hydraBossMovingBeneathWaterLoop",
  "hydraBossScream", "hydraBossShockwaveAnticipation", "hydraBossShockwaveDamage", "hydraBossSubmergeIntoGround", "hydraBossSubmergeIntoWater", "hydraBossTakeDamage", "hydraBossVulnerableEnterState", "hydraBossVulnerableExitState", "windOrganNature", "windOrganSea", "windOrganDesert", "voidRift2Sfx", "voidHydraMovingBeneathGroundLoopSfx", "voidHydraBiteAnticipationSfx", "voidHydraBiteAttackSfx", "voidHydraDeathSfx", "voidHydraEmergeSfx",
  "voidHydraEnterVulnerableStateSfx", "voidHydraExitVulnerableStateSfx", "voidHydraLaserBeamAnticipationSfx", "voidHydraLaserBeamAttackSfx", "voidHydraScreamSfx", "voidHydraTakeDamageSfx",
  "bossLarvaTakeDamage", "bossLarvaDeath", "bossDeathAnticipation", "giantCicadaDeathParasiteExit", "giantCicadaVoidAttackSpawn", "coreBossVoidAttackSpawn", "coreBossCastAttackAnticipation", "coreBossCastAttackAzeosBeams", "coreBossCastAttackOmorothWhirlwinds", "coreBossCastAttackRaAkaarTriangles", "coreBossDeathAnticipation", "coreBossDeathExplosion", "coreBossDie", "coreBossFallToGroundPowerDown", "coreBossGroundCrashArmsThud", "coreBossGroundCrashImpact", "coreBossOrbPowerDown", "coreBossOrbPowerUp", "coreBossOrbSpawn", "coreBossPhaseChangeBurst", "coreBossPhaseChangeCrack1", "coreBossPhaseChangeCrack2", "coreBossPhaseChangeCrack3", "coreBossRiseFromGroundPowerUp", "coreBossSoulPowerUp", "coreBossVoidAttackAmbienceLoop", "coreBossVoidAttackAnticipation", "meteorCrack1", "meteorCrack2", "meteorCrack3", "meteorGeiger", "meteorHumming", "meteorShatter", "giantCicadaArmSlamAnticipation", "giantCicadaDeathWeakSpotExplosion", "giantCicadaDeathArmExplosion", "giantCicadaDeathBodyExplosion", "giantCicadaDeathExplosion", "giantCicadaDeathParasiteAppear", "giantCicadaDeathParasiteLoop", "giantCicadaEmerge", "giantCicadaScream", "giantCicadaDeathScream", "giantCicadaArmSlam", "giantCicadaArmFlex", "giantCicadaActivate", "giantCicadaHeartbeat", "sandDestroy", "slimeBigSplat", "shamanBossDeathFireWhoosh", "playerInteractWithInactiveCore", "bombDeath", "explodingWallBlockCountDown", "fishingNetSplashSfx", "useCattleCage", "cowMountSaddleOnSfx", "cowMountOnSfx", "grubzookaProjectileSpawn", "grubzookaProjectileImpact", "larvaHiveBossMortarProjectileImpact",
  ...["harp", "flute", "cello", "ocarina", "drumkit", "piano"].flatMap((i) => ["OwlBoyMainTheme", "CoreKeeperBaseTheme", "CookServeDelicious3ItsDangerousToGoAlone"].map((s) => i + s)), // the sheets' songs
  "christmasPresent", "christmasPresentLuxary", "valentinePresent", "lunarRedEnvelopeOpen", "santaHohoho", "valentineMerchant", "anniversaryMerchant", "halloweenMerchant", "lunarMerchant", "seasonalMerchantLaugh", "crystalMerchantInteract", "crystalMerchantScannerOpen", "crystalMerchantScannerClose", "voidMerchantInteractSfx", "voidMerchantEmoteSfx", "cobraMerchantInteractSfx", "DtDSfxCobraLaugh", "eventTerminalBeep", "eventTerminalComplete", "eventTerminalShockwave", "eventTerminalStart", "eventTerminalTurnRed", "spawnCreature", "spawnCreatureAnticipation", "upgradeForgeTier1", "upgradeForgeTier2", "upgradeForgeTier3", "upgradeForgeTier4", "snowballProjectileSpawn", "snowballProjectileImpact", "inventorySFXCraftingTier",
  "fireworkExplodeSparkles", "fireworkLingeringSparkles", "fireworkTakeOff", "defaultTileDamage", "defaultTileDestroy", "oreHit", "weakHit", "playerTakeDamage", "PlayerTakeBarrierDamage", "defaultTakeDamage", "defaultDeath"];
const files = new Map();
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ogg|wav|mp3)$/.test(e.name)) files.set(e.name.replace(/\.\w+$/, ""), p);
  }
})(path.join(A, "Audio"));
const guid = {};
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".prefab.meta")) { const g = /guid: ([0-9a-f]{32})/.exec(fs.readFileSync(p, "utf8")); if (g) guid[g[1]] = p.slice(0, -5); }
  }
})(A);
const used = new Set();
const nameOf = (id) => { const t = byId.get(id); if (!t || !t.variants.length) return ""; used.add(t.internalName); return t.internalName; };
const gfx = {};
for (const f of fs.readdirSync(path.join(A, "Data/GraphicalObjectDataBlock"))) {
  if (!f.endsWith(".asset")) continue;
  const t = fs.readFileSync(path.join(A, "Data/GraphicalObjectDataBlock", f), "utf8");
  const m = /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(t), g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(t);
  if (m && g && guid[g[1]]) gfx[m[1]] = guid[g[1]];
}
// the objects and creatures this edition has
const src = (f) => fs.readFileSync(path.join(__dirname, "../src", f), "utf8");
const want = new Set([...src("propsData.ts").matchAll(/"id":(\d+),"variation"/g), ...src("creaturesData.ts").matchAll(/"?\bid"?: ?(\d+)/g)].map((m) => Number(m[1])));
const objects = {}, named = {}, tiles = {}, soundsIn = new Map();
const quoted = new Set([...src("config.ts").matchAll(/"([A-Z]\w+)"/g)].map((m) => m[1])); // entities config.ts names
const dir = path.join(A, "GameObject");
for (const f of fs.readdirSync(dir)) {
  if (!/Entity\d*\.prefab$/.test(f)) continue;
  const t = fs.readFileSync(path.join(dir, f), "utf8");
  const td = /\n\s+sfxTableDamageId:\s*(?:\n\s+value: )?(-?\d+)/.exec(t), tb = /\n\s+sfxTableDestroyId:\s*(?:\n\s+value: )?(-?\d+)/.exec(t);
  if ((td || tb) && /^(Wall|Ground|Floor|Thin|Bridge|Fence|Rug)/.test(f)) {
    const v = [nameOf(Number(td?.[1])), nameOf(Number(tb?.[1]))];
    if (v[0] || v[1]) tiles[f.slice(0, -7)] = v;
  }
  const id = Number((/\n  objectInfo:\s*\n    objectID: (\d+)/.exec(t) || /objectID: (\d+)/.exec(t) || [])[1]);
  const byItsName = quoted.has(f.slice(0, -7)) || (f.endsWith("Entity.prefab") && quoted.has(f.slice(0, -13)));
  if (!byItsName && (!want.has(id) || objects[id])) continue;
  const gr = /graphicalRef:\s+m_address:\s+m_low: (-?\d+)/.exec(t), gp = gr && gfx[gr[1]];
  if (!gp) continue;
  if (!soundsIn.has(gp)) {
    const m = /\n  soundOptions:\s*\n\s+takeDamageSfx:\s*\n\s+value: (-?\d+)\s*\n\s+deathSfx:\s*\n\s+value: (-?\d+)/.exec(fs.readFileSync(gp, "utf8"));
    soundsIn.set(gp, m ? [nameOf(Number(m[1])), nameOf(Number(m[2]))] : null);
  }
  const v = soundsIn.get(gp);
  if (v && (v[0] || v[1])) {
    if (want.has(id)) objects[id] ??= v;
    if (byItsName) named[quoted.has(f.slice(0, -7)) ? f.slice(0, -7) : f.slice(0, -13)] = v;
  }
}
// what creatures' animations play (see extract-creatures.cjs: run it first)
for (const m of src("creaturesData.ts").matchAll(/"\w+":\["(\w+)",-?[\d.]+[,\]]/g)) if (byName.has(m[1])) used.add(m[1]);
for (const n of NAMED) if (byName.has(n)) used.add(n); else console.warn("no table", n);
const out = {}, oggs = new Set();
let missing = 0;
for (const n of [...used].sort()) {
  const t = byName.get(n);
  const vs = t.variants.map((v) => v.sounds.filter((s) => files.has(s.sound) || (missing++, false)).map((s) => {
    const f = path.basename(files.get(s.sound));
    oggs.add(f);
    return [f, +s.volume.toFixed(3), +s.pitch.toFixed(3), +(s.pitchDev || 0).toFixed(3)];
  })).filter((v) => v.length);
  if (vs.length) out[n] = [t.settings.dontUseSpatialSound ? 0 : t.settings.maxSpatialDistance, t.settings.maxSpatialBlendDistance, vs];
}
// (a sound with no file in the export, like dynamitePackDeath, stays silent)
for (const list of [objects, named, tiles]) for (const v of Object.values(list)) for (const i of [0, 1]) if (v[i] && !out[v[i]]) v[i] = "";
const bytes = [...oggs].reduce((n, f) => n + fs.statSync(files.get(f.replace(/\.\w+$/, ""))).size, 0);
let s = "// Generated by tools/extract-sounds.cjs: names and numbers only.\n";
s += "// a sound: how far it is heard (tiles; 0: everywhere the same), from how far the distance counts in full, then its\n// versions, each a few files played together [file, volume, pitch, how much the pitch varies]\n";
s += "export type Sfx = [number, number, [string, number, number, number][][]];\n";
s += "export const GEN_SFX: Record<string, Sfx> = {\n" + Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n") + "\n};\n";
s += "// object id -> the sounds it makes when hit and when broken or killed\nexport const GEN_OBJECT_SFX: Record<number, [string, string]> = {\n" + Object.entries(objects).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n") + "\n};\n";
s += "// the same for objects known by name\nexport const GEN_NAMED_SFX: Record<string, [string, string]> = {\n" + Object.entries(named).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n") + "\n};\n";
s += "// the same for tiles, by their entity\nexport const GEN_TILE_SFX: Record<string, [string, string]> = {\n" + Object.entries(tiles).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n") + "\n};\n";
fs.writeFileSync(path.join(__dirname, "../src/soundsData.ts"), s);
console.log(`${Object.keys(out).length} sounds, ${Object.keys(objects).length} of ${want.size} objects, ${Object.keys(named).length} named, ${Object.keys(tiles).length} tiles, ${oggs.size} files (${(bytes / 1e6).toFixed(1)} MB), ${missing} missing; ${(s.length / 1024).toFixed(0)} KB`);
