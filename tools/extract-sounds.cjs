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
const NAMED = [
  // the windows, what you do in them, and every explosion [decompiled: UIMouse, UIManager, CharacterWindowUI, SkillUIElement; data: Explosion.prefab]
  "seaMageStaffAttackSfx", "AFSFXPortalAppear", "legendaryScepterPuzzleUnlock1Sfx", "zealotSwordAttack", "zealotSwordImpact", "inventorySFXCharacterTab", "inventorySFXCraftingTier", "inventorySFXEquipmentTab", "inventorySFXHotbarEquip", "inventorySFXInfoTab", "inventorySFXLockModeOff", "inventorySFXLockModeOn", "inventorySFXReinforceOff",
  "inventorySFXReinforceOn", "inventorySFXRepairOff", "inventorySFXRepairOn", "inventorySFXSkill", "inventorySFXSort", "playerSwapItem", "lowHealth", "playerDeath", "uiBinMoveSfx",
  "trainingDummyHitSfx", "trainingDummyDestroySfx", "defaultTakeDamage", "defaultDeath", "gateMoveSfx", "mediumBombExplode", "smallBombExplode", "poisonGrenadeExplode", "explodingWallDesertBlockDamageDestroy", "charmGrenadeExplode", "bigGrenadeExplode", "sulfurBombExplode", "voidBombExplode", "voidBombTick", "voidBombFuse", "voidBombPreExplode", "proximityBombTick", "largeBombExplode", "scatterGrenadeExplode", "stunGrenadeExplode", "fieryGrenadeExplode", "poisonGrenadeExplode",
"robotBossSmallProjectileAttackSfx", "robotBossEnragedSmallProjectileAttackSfx", "robotBossFootstepLayer1Sfx", "robotBossAngrySfx", "robotBossAnticipationLongSfx", "robotBossChargeRangeAttackSfx", "robotBossEnrageLaughSfx", "robotBossBigProjectileAttackSfx", "robotBossEnragedBigProjectileAttackSfx", "robotBossAnticipationSfx",
  "explodingWallBlockDamage", "explodingWallBlockWobble", "explodingWallDesertBlockDamage", "explodingWallDesertBlockCountDown", "explodingWallDesertBlockWobble", "plushie", "squeakyToy", "singingCrystalInteract", "magicMirror", "magicMirrorWow",
  "drillToolStart", "drillToolLoop", "drillToolJam", "drillToolEnd", "scarletDrillToolStart", "scarletDrillToolLoop", "scarletDrillToolJam", "scarletDrillToolEnd", "laserDrillToolStart", "laserDrillToolLoop", "laserDrillToolImpactLoop", "laserDrillToolJam", "laserDrillToolEnd", "acidBeamStartSfx", "acidBeamLoopSfx",
  "voidCavelingTakeDamageSfx", "voidCavelingDeathSfx", "voidBruteTakeDamageSfx", "voidBruteDeathSfx", "cavelingShamanTakeDamage", "cavelingShamanDeath", "cicadaWalk", "robotMinerIdleSfx", "robotPatrollerMovementSfx",
  "coreAudioLoop", "AFSFXPortalLoop", "larvaHiveEggTakeDamage", "larvaHiveEggDeath", "radiationCrystalLoop", "ImmunityZoneEmitterAudioLoop", "snarePlantDestroyed", "cicadaCharge", "cicadaEmerge", "laserGunLoop", "robotMinerChargeStartSfx", "robotMinerChargeSfx", "robotMinerShieldSfx", "robotEnemyAnticipation1Sfx", "seekerBombFuse", "sunStaffProjectileLoop", "voidOrbGunProjectileLoop", "electricProjectileImpact", "critterMunchSfx", "serpentSplashSfx", "snore", "voidBruteTauntSfx",
 "placeWater", "placeLava", "refillLava", "inventorySFXGodmodeOn", "inventorySFXGodmodeOff", "inventorySFXWorldPauseOn", "inventorySFXWorldPauseOff",
  "ambDistantWormSfx", "voidCocoonEruptSfx", "amoebaGiantGrowl", "menuSkip", "robotBossMortarAttackLaunchSfx", "robotBossMortarFireAttackLaunchSfx", "robotBossDamagedLegSfx", "robotBossBigChargeAttackSfx", "EchoExplosion", "electricProjectileSpawnSfx", "affixFireBombSfx", "footstepGlass", "footstepStone", "footstepMetalSfx", "footstepMeadow", "footstepScrapSfx", "footstepMossSfx", "cowMountStep2Sfx", "cowMountHonkSfx", "goatMountHonkSfx", "rolyPolyMountHonkSfx", "turtleMountHonkSfx", "dodoMountHonkSfx", "camelMountHonkSfx", "raptorMountHonkSfx", "cicadaBuzzAttackThump", "cicadaBuzzPreAttack", "cicadaChargeAttackLanding", "crystalSnailShellBreaking", "crystalBigSnailShellTakeDamage", "cicadaAnticipateAttack", "fireBombExplosionSfx", "magicBeamStartSfx", "magicBeamLoopSfx", "magicBeamEndSfx", "birdBossStoneSpawn", "birdBossStoneDeath", "voidBruteAttackSfx", "cavelingShamanIdleSfx", "wormDiggingLoop", "wormSegmentSplatDeath", "cowMountOffSfx", "fallingRockImpact", "ambDistantBirdSfx", "ambDistantGhormSfx", "ambDistantMalguazSfx", "ambDistantUrschleimSfx", "commandMinionAttack", "commandMinionMove", "MinionDetonationImpending", "inventorySFXSlotLock", "inventorySFXSlotUnlock", "uiBinLockedClickSfx", "uiBinToggleOnSfx", "uiBinToggleOffSfx", "uiBinMoveSfx", "spawnBatMinion", "spawnSkeletonMinion", "spawnFireMiteMinion", "spawnJellyFishMinion", "spawnPickaxeMinionSfx", "spawnPoisonMinion", "spawnHandMinion", "cocoonHatchDefaultSfx", "pettingSound", "conveyorBeltSfx", "electricityGeneratorSfx", "undergroundGeneratorSfx", "robotArmSfx", "robotFarmArmSfx", "seedArmRotateSfx", "shredderSfx", "incineratorSfx", "seedExtractorSfx",
  "legendaryEnergyProjectileSpawn", "legendaryEnergyProjectileImpact", "bubblePlayerProjectileSpawn", "bubblePlayerProjectileImpact", "assassinDaggerProjectileSpawn", "assassinDaggerProjectileImpact", "burnzookaProjectileSpawn", "burnzookaProjectileImpact",
  "scarabMortarProjectileSpawn", "scarabMortarProjectileImpact", "galaxiteChakramProjectileSpawn", "galaxiteChakramProjectileImpact", "voidOrbGunProjectileSpawn", "voidOrbGunProjectileImpact", "minigunProjectileSFX", "minigunProjectileImpactSFX", "minigunBeginSFX", "minigunEndSFX",
  "scepterProjectileShoot2Sfx", "scepterProjectileShoot3Sfx", "scepterProjectileShoot4Sfx", "scepterProjectileShoot5Sfx", "scepterProjectileShoot6Sfx", "scepterProjectileImpactSfx", "scepterProjectileNatureUltimateSfx", "scepterChargeLegendaryUltimateSfx", "scepterProjectileLegendaryUltimateSfx",
  "DtDSfxHarpoonShoot", "DtDSfxHarpoonCatch", "sniperRifleNormalShotSfx", "sniperRifleBigShotSfx", "flintlockMusketProjectileImpact", "sunStaffProjectileSpawn", "sunStaffProjectileImpact", "fireballStaffAttack", "poisonGrenadeExplode", "mortarFireLaunchAttackSfx", "mortarAttackLaunchSfx",
  "gokartPrimitiveMotorSfx", "gokartRenegadeMotorSfx", "gokartSpeederMotorSfx", "gokartHandBrakeSfx", "gokartBrakeLoopSfx", "gokartPrimitiveHonk", "gokartRenegadeHonk", "gokartSpeederHonk",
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
const objects = {}, named = {}, tiles = {}, soundsIn = new Map(), seen = new Set();
// what an object's own class plays besides its sound options [decompiled: OnTakeDamage, OnDeath, HandleAnimationTrigger of
// each class]: class -> [when hit, when broken], each a list of [sound, volume, pitch, how much the pitch varies] or a table
const LEAF = [["dirtImpact", 0.2, 1.1, 0.05]], CRATE = [["wall", 0.4, 1, 0.1], ["breakCrate", 1, 0.7, 0.1]];
const coral = (p) => [[["coralDamage", 0.8, p, 0.125]], [["coralDestroy2", 0.8, p, 0.125]]];
const CODE = {
  WoodenDestructible: [[], CRATE], LavaWoodenDestructible: [[], CRATE], BrokenCoreSentry1: [[], [["dirtImpact", 1, 0.7, 0.05], ["wall", 1, 0.7, 0.05]]],
  SurfaceCoral1Large: coral(1), SurfaceCoral2Large: coral(1), SurfaceCoral3Large: coral(1), SurfaceCoral1Medium: coral(1.1),
  SurfaceCoral1Small: coral(1.2), SurfaceCoral2Small: coral(1.2), SurfaceCoral3Small: coral(1.2),
};
for (const c of ["AncientFeather", "BirdPoop", "Bush", "DesertBush", "DesertDestructible", "NatureDestructible", "JellyfishDestructable", "RedEnvelope", "ScarabWingcover", "SeaShell", "TallGrass", "TallCrystalGrass",
  "SmallCrystalGrass", "ValentineLetter", "Plant", "RootPlant", "ChristmasTree", "DeadTree", "GraveTree", "KelpTree", "LucentOakTree", "MeadowTree", "MoldTree", "PineTree", "PlumeTree"]) CODE[c] = [[], LEAF];
const BY_ID = { 8021: [[], ["coralDestroy"]], 8041: [[], ["woodCrystalDestroy"]] }; // (Plant.OnDeath: the coral and gleam root plants)
// Unity's id of a class in a DLL: the first 4 bytes of MD4("s\0\0\0" + namespace + class)
function md4(buf) {
  const rol = (x, n) => (x << n) | (x >>> (32 - n)), len = buf.length, b = Buffer.alloc(((len + 72) >> 6) << 6);
  buf.copy(b); b[len] = 0x80; b.writeUInt32LE(len * 8, b.length - 8);
  let [a, c, d, e] = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
  for (let o = 0; o < b.length; o += 64) {
    const x = Array.from({ length: 16 }, (_, i) => b.readInt32LE(o + i * 4)), s = [a, c, d, e];
    let v = s.slice();
    const F = [(p, q, r) => (p & q) | (~p & r), (p, q, r) => (p & q) | (p & r) | (q & r), (p, q, r) => p ^ q ^ r], K = [0, 0x5a827999, 0x6ed9eba1], R = [[3, 7, 11, 19], [3, 5, 9, 13], [3, 9, 11, 15]];
    const I = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], [0, 4, 8, 12, 1, 5, 9, 13, 2, 6, 10, 14, 3, 7, 11, 15], [0, 8, 4, 12, 2, 10, 6, 14, 1, 9, 5, 13, 3, 11, 7, 15]];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) v = [v[3], rol((v[0] + F[r](v[1], v[2], v[3]) + x[I[r][i]] + K[r]) | 0, R[r][i % 4]), v[1], v[2]];
    a = (s[0] + v[0]) | 0; c = (s[1] + v[1]) | 0; d = (s[2] + v[2]) | 0; e = (s[3] + v[3]) | 0;
  }
  return a;
}
const CLASS = new Map(Object.keys(CODE).map((c) => [String(md4(Buffer.from("s\0\0\0" + c))), c]));
const mixes = new Map(); // a table's sound with a class's own added: name -> [table, list]
const mixed = (table, list, tag) => {
  if (!list?.length) return table;
  const name = `${table}+${tag}`;
  for (const l of list) if (typeof l === "string" && byName.has(l)) used.add(l);
  mixes.set(name, [table, list]);
  return name;
};
const quoted = new Set([...src("config.ts").matchAll(/"([A-Z]\w+)"/g)].map((m) => m[1])); // entities config.ts names
const dir = path.join(A, "GameObject");
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith(".prefab")) continue; // (most are <Name>Entity, the anvils, workbenches and trophies aren't)
  const t = fs.readFileSync(path.join(dir, f), "utf8");
  const td = /\n\s+sfxTableDamageId:\s*(?:\n\s+value: )?(-?\d+)/.exec(t), tb = /\n\s+sfxTableDestroyId:\s*(?:\n\s+value: )?(-?\d+)/.exec(t);
  if (td || tb) { // (roots, "WoodFence", "StoneFloor" and the like too)
    const v = [nameOf(Number(td?.[1])), nameOf(Number(tb?.[1]))];
    if (v[0] || v[1]) tiles[f.slice(0, -7)] = v;
  }
  const id = Number((/\n  objectInfo:\s*\n    objectID: (\d+)/.exec(t) || /objectID: (\d+)/.exec(t) || [])[1]);
  const byItsName = quoted.has(f.slice(0, -7)) || (f.endsWith("Entity.prefab") && quoted.has(f.slice(0, -13)));
  if (!byItsName && (!want.has(id) || objects[id])) continue;
  const gr = /graphicalRef:\s+m_address:\s+m_low: (-?\d+)/.exec(t), gp = gr && gfx[gr[1]];
  if (!gp) continue;
  if (!soundsIn.has(gp)) {
    const g = fs.readFileSync(gp, "utf8"), m = /\n  soundOptions:\s*\n\s+takeDamageSfx:\s*\n\s+value: (-?\d+)\s*\n\s+deathSfx:\s*\n\s+value: (-?\d+)/.exec(g);
    const cls = m && CLASS.get((/m_Script: \{fileID: (-?\d+)/.exec(g.slice(g.lastIndexOf("\n--- ", m.index), m.index)) || [])[1]);
    if (cls) seen.add(cls);
    soundsIn.set(gp, m ? [nameOf(Number(m[1])), nameOf(Number(m[2])), cls] : null);
  }
  const o = soundsIn.get(gp), more = BY_ID[id] ?? CODE[o?.[2]], tag = BY_ID[id] ? String(id) : o?.[2];
  const v = o && [mixed(o[0], more?.[0], tag), mixed(o[1], more?.[1], tag)];
  if (v) { // (both empty: it is silent in the game too)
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
  if (vs.length) out[n] = [t.settings.dontUseSpatialSound ? 0 : t.settings.maxSpatialDistance, t.settings.maxSpatialBlendDistance, vs, ...(t.settings.stackable ? [] : [1])];
}
const file = (n) => { const p = files.get(n); if (!p) { console.warn("no file", n); return null; } oggs.add(path.basename(p)); return path.basename(p); };
for (const [name, [table, list]] of mixes) {
  const base = out[table] ?? [16, 10, [[]]];
  const add = list.flatMap((l) => (typeof l === "string" ? out[l]?.[2][0] ?? [] : [[file(l[0]), ...l.slice(1)]])).filter((l) => l[0]);
  out[name] = [base[0], base[1], base[2].map((v) => [...v, ...add])];
}
// played by file in the code: [heard everywhere?, sound, volume, pitch, how much the pitch varies]
// [decompiled: UIManager 868-1023, UIMouse.UIPickUpSound / UIPutDownSound, MapUI, EffectEventExtensions EatDefault, DrinkPotionDefault, PlayerController.SpawnSkillIncreasePopup, TriggerPickupGraveSystem]
for (const [n, ui, ...s] of [["uiPick", 1, "uiPickup", 1, 1.1, 0.2], ["uiPut", 1, "uiPickup", 1, 0.4, 0.1], ["inventoryOpen", 1, "inventoryOpen", 0.5, 1, 0.15], ["inventoryClose", 1, "inventoryClose", 0.5, 1, 0.15],
  ["chestOpen", 1, "chestopen", 0.5, 1, 0.15], ["chestClose", 1, "chestclose", 0.3, 1, 0.1], ["mapOpen", 1, "paper", 1, 1, 0.1], ["mapClose", 1, "paper2", 1, 1, 0.1],
  ["barnacleBrush", 0, "barnacleGrassInteract", 0.2, 1.15, 0.125], ["featherBrush", 0, "featherTreeInteract6", 0.25, 1.2, 0.25], ["featherBrush2", 0, "featherTreeInteract3", 0.1, 1.1, 0.125],
  ["biomeTitle", 1, "biomeTitle", 0.4, 0.7, 0], ["maxHealthUp", 0, "maxHealthUp1", 1, 1, 0.1], ["startGame", 1, "ui_start_game_2_1_6_01", 0.62, 1, 0], ["insectLoop", 0, "insectLoop", 0.4, 1, 0], ["acidLoop", 0, "AcidLoop", 1, 1, 0],
  ["proximityOn", 0, "proximity_sensor_set", 0.15, 1, 0.08], ["proximityOff", 0, "proximity_sensor_off", 0.05, 0.9, 0.08],
  ["eatFood", 0, "nom2", 1, 1, 0.1], ["drinkPotion", 0, "drinking", 1, 1.1, 0.15], ["skillUp", 0, "skillPointHighTwinkle1", 0.4, 1, 0.1], ["graveOpen", 0, "chestopen", 1, 1, 0.1]]) {
  const f = file(s[0]);
  if (f) out[n] = [ui ? 0 : 16, 10, [[[f, ...s.slice(1)]]]];
}
// digging and hoeing [decompiled: EffectEventExtensions DigGround, DigDugUpGround]
for (const [n, p] of [["shovelDig", 1], ["shovelDigDugUp", 1.5]]) out[n] = [16, 10, [[[file("shoveldig"), 1, p, 0.2]]]];
console.log("classes with sounds of their own:", [...seen].join(" "));
// (a sound with no file in the export, like dynamitePackDeath, stays silent)
for (const list of [objects, named, tiles]) for (const v of Object.values(list)) for (const i of [0, 1]) if (v[i] && !out[v[i]]) v[i] = "";
const bytes = [...oggs].reduce((n, f) => n + fs.statSync(files.get(f.replace(/\.\w+$/, ""))).size, 0);
let s = "// Generated by tools/extract-sounds.cjs: names and numbers only.\n";
s += "// a sound: how far it is heard (tiles; 0: everywhere the same), from how far the distance counts in full, then its\n// versions, each a few files played together [file, volume, pitch, how much the pitch varies]\n";
s += "export type Sfx = [number, number, [string, number, number, number][][], 1?]; // 1: a new one cuts off the one still sounding\n";
s += "export const GEN_SFX: Record<string, Sfx> = {\n" + Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n") + "\n};\n";
s += "// object id -> the sounds it makes when hit and when broken or killed\nexport const GEN_OBJECT_SFX: Record<number, [string, string]> = {\n" + Object.entries(objects).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n") + "\n};\n";
s += "// the same for objects known by name\nexport const GEN_NAMED_SFX: Record<string, [string, string]> = {\n" + Object.entries(named).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n") + "\n};\n";
s += "// the same for tiles, by their entity\nexport const GEN_TILE_SFX: Record<string, [string, string]> = {\n" + Object.entries(tiles).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n") + "\n};\n";
fs.writeFileSync(path.join(__dirname, "../src/soundsData.ts"), s);
console.log(`${Object.keys(out).length} sounds, ${Object.keys(objects).length} of ${want.size} objects, ${Object.keys(named).length} named, ${Object.keys(tiles).length} tiles, ${oggs.size} files (${(bytes / 1e6).toFixed(1)} MB), ${missing} missing; ${(s.length / 1024).toFixed(0)} KB`);
