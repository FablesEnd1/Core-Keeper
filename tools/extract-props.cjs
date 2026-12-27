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
const DEC = process.env.CK_DECOMPILED || path.join(A, "../../Decompiled");
function md4(buf) {
  const n = buf.length, len = (((n + 8) >> 6) + 1) << 4, X = new Array(len).fill(0);
  for (let i = 0; i < n; i++) X[i >> 2] |= buf[i] << ((i % 4) * 8);
  X[n >> 2] |= 0x80 << ((n % 4) * 8); X[len - 2] = n * 8;
  let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476;
  const rl = (x, s) => (x << s) | (x >>> (32 - s));
  const F = (x, y, z) => (x & y) | (~x & z), G = (x, y, z) => (x & y) | (x & z) | (y & z), H = (x, y, z) => x ^ y ^ z;
  for (let i = 0; i < len; i += 16) {
    const [A, B, C, D] = [a, b, c, d], x = X.slice(i, i + 16);
    for (const k of [0, 4, 8, 12]) { a = rl(a + F(b, c, d) + x[k], 3); d = rl(d + F(a, b, c) + x[k + 1], 7); c = rl(c + F(d, a, b) + x[k + 2], 11); b = rl(b + F(c, d, a) + x[k + 3], 19); }
    for (const k of [0, 1, 2, 3]) { a = rl(a + G(b, c, d) + x[k] + 0x5a827999, 3); d = rl(d + G(a, b, c) + x[k + 4] + 0x5a827999, 5); c = rl(c + G(d, a, b) + x[k + 8] + 0x5a827999, 9); b = rl(b + G(c, d, a) + x[k + 12] + 0x5a827999, 13); }
    for (const k of [0, 2, 1, 3]) { a = rl(a + H(b, c, d) + x[k] + 0x6ed9eba1, 3); d = rl(d + H(a, b, c) + x[k + 8] + 0x6ed9eba1, 9); c = rl(c + H(d, a, b) + x[k + 4] + 0x6ed9eba1, 11); b = rl(b + H(c, d, a) + x[k + 12] + 0x6ed9eba1, 15); }
    a = (a + A) | 0; b = (b + B) | 0; c = (c + C) | 0; d = (d + D) | 0;
  }
  return a; // first 4 bytes as LE int32
}
const SCRIPT = (cls) => md4(Buffer.from("s\0\0\0" + cls));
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
  // melody murals (in the MelodyMuralScene rooms)
  "MelodyListenerMuralDirtEntity", "MelodyListenerMuralClayEntity", "MelodyListenerMuralStoneEntity", "MelodyListenerMuralNatureEntity", "MelodyListenerMuralDesertEntity",
];
// objects only the player places (from the Creative item browser's lists), not used by world generation. Left out: doors,
// traps, explosives, vehicles and summoning items, which need more than a picture.
// (as above: add new ones at the end, after these, whichever list they're for)
const PLACEABLES = [
  "AFBottledAnomalyEntity", "AFVendingMachineEntity", "AFWaterCoolerEntity", "AFWhiteboardEntity", "AFWoodenDestructibleEntity",
  "AcidLarvaTrophyEntity", "AdvancedAutomationTableEntity", "AdvancedJewelryWorkBenchEntity", "AlchemyTableEntity", "AlienChestEntity",
  "AlienFloorVentEntity", "AlienObeliskShortEntity", "AlienObeliskTallEntity", "AlienTechCrystalLightEntity", "AlienTechDestructibleEntity",
  "AlienTechSpireEntity", "AncientChestEntity", "AncientGiantEntity", "AncientHologramPodEntity", "AquariumBeachEntity", "AquariumCrystalEntity",
  "AquariumDesertEntity", "AquariumEntity", "AquariumNatureEntity", "AquariumPassageEntity", "AtlantianWormBossChestEntity",
  "AtlantianWormTrophyEntity", "AutomationTableEntity", "AzeosTrophyEntity", "BannerEntity", "BigFloorTileCavelingEntity",
  "BigFloorTileGemstoneEntity", "BigFloorTileScholarEntity", "BigIndustrialTableEntity", "BigJungleTreeEntity", "BigLarvaTrophyEntity",
  "BigLarvaVampireTrophyEntity", "BirdBossChestEntity", "BlueSlimeTrophyEntity", "BoatWorkBenchEntity", "BrokenGraveEntity", "CandleEntity",
  "CandleStackEntity", "CandleStickExcavationEntity", "CarpenterEntity", "CartographyTableEntity", "CattleWorkBenchEntity",
  "CavelingAssassinTrophyEntity", "CavelingBruteTrophyEntity", "CavelingFarmerTrophyEntity", "CavelingHunterTrophyEntity",
  "CavelingInfectedTrophyEntity", "CavelingMonumentBrokenEntity", "CavelingMonumentEntity", "CavelingMummyTrophy", "CavelingShamanTrophyEntity",
  "CavelingShipBeachedEntity", "CavelingSkirmisherTrophyEntity", "CavelingSpearmanTrophyEntity", "CavelingTrophyEntity", "CherryTreePinkEntity",
  "ChineseFoldingScreenEntity", "ChineseGuardianLionEntity", "ChineseLanternEntity", "ChristmasBruteTrophyEntity", "ChristmasCavelingTrophyEntity",
  "ChristmasFireplaceEntity", "ChristmasShamanTrophyEntity", "ChristmasShroomanTrophyEntity", "ChristmasSlimeTrophyEntity", "ChristmasSnowmanEntity",
  "ChristmasSpikedSlimeTrophyEntity", "ChristmasStoolEntity", "ChristmasTableEntity", "ChristmasTreeEntity", "ChristmasWorkBenchEntity",
  "ChronicleGalleryEntity", "CicadaNatureTrophyEntity", "CicadaNymphTrophyEntity", "CityDestructibleEntity", "ClayWormTrophyEntity",
  "CobraMerchantIdolEntity", "CocoonTrophyEntity", "ColossCicadaEntity", "ColossalAmoebaTrophyEntity", "ColumnMonumentEntity",
  "ContributorItem0Entity", "ContributorItem1Entity", "CopperAnvil", "CopperChestEntity", "CopperWorkBenchEntity", "CoreBossChestEntity",
  "CoreCommanderTrophyEntity", "CoreTrophyEntity", "CrabTrophyEntity", "CritterCatcherEntity", "CrystalCicadaEntity", "CrystalLampEntity",
  "CrystalTentEntity", "CultistCicadaEntity", "DesertBiomeChestEntity", "DesertTempleDestructibleEntity", "DistilleryTableEntity",
  "DresserEerieEntity", "DriftwoodStoolEntity", "DriftwoodTableEntity", "DrillMonumentEntity", "EasterAzeosTrophyEntity", "EasterEggFlowerPotEntity",
  "EasterEggLampEntity", "EasterGoldenEggEntity", "EasterMeadowStoolEntity", "EasterMeadowTableEntity", "EasterPedestalEntity", "EasterPillarEntity",
  "EasterTitanChestEntity", "EasterWorkbench", "EerieChestEntity", "EerieRugEntity", "EerieStoolEntity", "EerieTableEntity", "EerieTreeLightEntity",
  "EggIncubatorEntity", "ElectricityGeneratorEntity", "ElectricityStickEntity", "ElectroPestTrophyEntity", "ElectronicsTableEntity",
  "EmberPitEntity", "EmptyGraveEntity", "ExcavationBiomeChestEntity", "ExcavationPedestalEntity", "ExcavationStatueEntity",
  "ExcavationWorkbenchEntity", "FishingNetRackEntity", "FishingWorkBenchEntity", "FlamethrowerTurretEntity", "FloatingTitanChestEntity",
  "FloorPillowEntity", "FrankensteinCavelingBruteTrophyEntity", "FuryForgeEntity", "GalaxiteAnvil", "GalaxiteChestEntity", "GalaxiteWorkBenchEntity",
  "GearMonumentEntity", "GhormTrophyEntity", "GhostBlanketCavelingTrophyEntity", "GiantCicadaBossChestEntity", "GiantCicadaBossTrophyEntity",
  "GingerbreadChestEntity", "GlassSmelterEntity", "GlassWorkbenchEntity", "GlurchTrophyEntity", "GoldenRoseBouquetEntity", "GolemTrophyEntity",
  "GrimeyBookshelfLargeEntity", "GrimeyBookshelfSmallEntity", "GrimeyStoneTableEntity", "GrimyStonePillarEntity", "HalloweenWorkbench",
  "HiveBigLarvaTrophyEntity", "HiveChestEntity", "HiveHalloweenBossTrophyEntity", "HiveLarvaTrophyEntity", "HiveMotherTrophyEntity",
  "HivemotherBossChestEntity", "HivemotherHalloweenBossChestEntity", "HuntingSceneRockEntity", "HydraBossDesertChestEntity", "HydraBossDesertTrophy",
  "HydraBossNatureChestEntity", "HydraBossNatureTrophy", "HydraBossSeaChestEntity", "HydraBossSeaTrophy", "HydraBossVoidChestEntity",
  "HydraBossVoidTrophy", "IgneousTrophyEntity", "IncineratorEntity", "InfoBoardBrokenEntity", "InfoBoardLargeEntity", "InfoBoardSmallEntity",
  "IntactGraveEntity", "IronAnvil", "IronChestEntity", "IronWorkBenchEntity", "ItemCollectorEntity", "IvyBossChestEntity", "IvyTrophyEntity",
  "JewelryWorkBenchEntity", "KelpTreeEntity", "KeyCraftingTable", "KingSlimeChestEntity", "KingSlimeTrophyEntity", "LaboratoryTableEntity",
  "LargeAlienTechDestructibleEntity", "LargeCityDestructibleEntity", "LargeDesertTempleDestructibleEntity", "LargeMoldDestructibleEntity",
  "LargeShinyGlimmeringObjectEntity", "LargeTempleRugEntity", "LarvaBossChestEntity", "LarvaTrophyEntity", "LavaBiomeChestEntity",
  "LavaButterflyTrophyEntity", "LavaPost1Entity", "LavaPost2Entity", "LavaSlimeBossChestEntity", "LavaSlimeTrophyEntity",
  "LavaWoodenDestructibleEntity", "LiquidMetalBasinEntity", "LiquidMetalVentEntity", "LockedCopperChestEntity", "LockedGalaxiteChestEntity",
  "LockedIronChestEntity", "LockedKingTreasureChestEntity", "LockedOctarineChestEntity", "LockedPrinceTreasureChestEntity",
  "LockedQueenTreasureChestEntity", "LockedReluciteChestEntity", "LockedScarletChestEntity", "LockedSolariteChestEntity", "LoomSpinningWheelEntity",
  "LuckyCatEntity", "MagicMirrorEntity", "MalugazChestEntity", "MalugazTrophyEntity", "MammothFossilEntity", "MetalTableEntity", "MeteorRockEntity",
  "MimiteTrophyEntity", "MoldChestEntity", "MoldCicadaEntity", "MoldCicadaWithoutSickleEntity", "MoldDestructibleEntity", "MoldPillarEntity",
  "MoldTentacleTrophyEntity", "MoldTreeEntity", "MoldWellEntity", "MorphaBossChestEntity", "MorphaTrophyEntity", "MushroomEnemyTrophyEntity",
  "MusicSheetStandEntity", "MusicWorkbenchEntity", "MysteriousIdolEntity", "NilipedeTrophyEntity", "OasisSucculentEntity",
  "OasisSucculentLargeEntity", "ObeliskShortEntity", "ObeliskTallEntity", "OceanKingFossilEntity", "OctarineAnvil", "OctarineChestEntity",
  "OctarineWorkBenchEntity", "OmorothChestEntity", "OmorothTrophyEntity", "OrbitalTurretTrophyEntity", "PaintersTableEntity", "PassageChestEntity",
  "PassageCraftingStatueEntity", "PetBedBirdStickEntity", "PetBedCatTreeEntity", "PetBedDogHouseEntity", "PetBedEntity", "PileOfChumEntity",
  "PinkRoseBouquetEntity", "PlanterBoxEntity", "PlayerGraveEntity", "PottedAlienFlowerEntity", "PottedCherryTreeEntity", "PottedEnvelopeTreeEntity",
  "PottedGlowberryTreeEntity", "PottedLandKelpEntity", "PottedLucentTreeEntity", "PottedMagmaTulipEntity", "PottedPlumeTreeEntity",
  "PottedPuffSticksEntity", "PouchWorkbenchEntity", "PressurePedestalEntity", "PumpkinHeadCavelingShamanTrophyEntity", "PurpleSlimeTrophyEntity",
  "RaAkarTrophyEntity", "RedSlimeTrophyEntity", "RedWarningSignEntity", "ReluciteChestEntity", "RobotBossChestEntity", "RobotBossTrophyEntity",
  "RobotMinerTrophyEntity", "RobotPatrollerTrophyEntity", "RobotSwarmerTrophyEntity", "RuinsCavelingPillarEntity", "RuinsCoreReliefEntity",
  "RuinsFireplaceEntity", "RuinsShelfLargeEntity", "RuinsShelfSmallEntity", "RuinsStoolEntity", "RuinsTableEntity", "RuinsTableSmallEntity",
  "SahabarMonumentEntity", "SantasLittleHelperEntity", "ScarabBossChestEntity", "ScarletAnvil", "ScarletChestEntity", "ScarletWorkBenchEntity",
  "ScholarTrophyEntity", "SeaBiomeChestEntity", "SeedExtractorEntity", "SerpentTrophyEntity", "ShredderEntity", "ShroomanBruteTrophy",
  "SignArrowEntity", "SignPostBruteEntity", "SignTextEntity", "SignTextExcavationEntity", "SignTextMetropolisEntity", "SingingCrystalEntity",
  "SirenLampEntity", "SkeletonPedestal2Entity", "SkeletonPedestalEntity", "SlimeOilEntity", "SlimeTrophyEntity", "SmallIndustrialTableEntity",
  "SmallTempleRugEntity", "SmelterKilnEntity", "SmithingBellowEntity", "SnarePlantTrophyEntity", "SnowballPyramidEntity", "SolariteAnvil",
  "SolariteChestEntity", "SolariteWorkBenchEntity", "SpeakerEntity", "SprinklerEntity", "StoneLanternEntity", "SulfurWormTrophyEntity",
  "SushiBarLampEntity", "SushiBarSignEntity", "SushiBarStoolEntity", "SushiBarTableEntity", "TableSawEntity", "TempleAzeosUrnEntity",
  "TempleGlyphBlockBrokenEntity", "TempleGlyphBlockEntity", "TempleGlyphWall1Entity", "TempleGlyphWall2Entity", "TempleGuardianStatueEntity",
  "TempleGuardianStatueRaidedEntity", "TempleOmorothUrnEntity", "TemplePedestalEntity", "TemplePillarEntity", "TempleRaAkarUrnEntity",
  "TempleThroneEntity", "TentacleTrophyEntity", "TerrariumBeachEntity", "TerrariumCrystalEntity", "TerrariumDesertEntity", "TerrariumEntity",
  "TerrariumNatureEntity", "TerrariumPassageEntity", "ThumperEntity", "TiltedGraveEntity", "TinAnvil", "TinWorkBenchEntity", "TitanChestEntity",
  "TurtleRockEntity", "UnleashedCoreCommanderTrophyEntity", "UnlockedKingChestEntity", "UnlockedPrinceChestEntity", "UnlockedQueenChestEntity",
  "UpgradeForgeEntity", "ValentineCandlesEntity", "ValentineChestEntity", "ValentinePlushieEntity", "ValentineRugEntity", "ValentineWorkbench",
  "VendingMachineBrokenEntity", "VendingMachineEntity", "VoidAltarWorkbenchEntity", "VoidCavelingBruteTrophyEntity", "VoidCavelingMinerTrophyEntity",
  "VoidCavelingShamanTrophyEntity", "VoidLarvaCocoonTrophyEntity", "VoidLarvaTrophyEntity", "VoidMerchantIdolEntity", "WallBossChestEntity",
  "WallBossTrophy", "WaterReedEntity", "WheelbarrowEntity", "WhiteRoseBouquetEntity", "WinglingTrophyEntity", "WoodWorkBenchEntity",
  "YellowWarningSignEntity",
  // hung on a wall's side, one entity per side
  "CalendarBackWallEntity", "CalendarRightWallEntity", "CalendarFrontWallEntity", "CalendarLeftWallEntity", "ChineseKnotBackWallEntity",
  "ChineseKnotRightWallEntity", "ChineseKnotFrontWallEntity", "ChineseKnotLeftWallEntity", "ChineseWallLanternBackWallEntity",
  "ChineseWallLanternRightWallEntity", "ChineseWallLanternFrontWallEntity", "ChineseWallLanternLeftWallEntity",
  "ChristmasLightDecorationMixBackWallEntity", "ChristmasLightDecorationMixRightWallEntity", "ChristmasLightDecorationMixFrontWallEntity",
  "ChristmasLightDecorationMixLeftWallEntity", "ChristmasLightDecorationBlueBackWallEntity", "ChristmasLightDecorationBlueRightWallEntity",
  "ChristmasLightDecorationBlueFrontWallEntity", "ChristmasLightDecorationBlueLeftWallEntity", "ChristmasWallDecorationABackWallEntity",
  "ChristmasWallDecorationARightWallEntity", "ChristmasWallDecorationAFrontWallEntity", "ChristmasWallDecorationALeftWallEntity",
  "ChristmasWallDecorationBBackWallEntity", "ChristmasWallDecorationBRightWallEntity", "ChristmasWallDecorationBFrontWallEntity",
  "ChristmasWallDecorationBLeftWallEntity", "ChristmasWallDecorationCBackWallEntity", "ChristmasWallDecorationCRightWallEntity",
  "ChristmasWallDecorationCFrontWallEntity", "ChristmasWallDecorationCLeftWallEntity", "ChristmasWallDecorationDBackWallEntity",
  "ChristmasWallDecorationDRightWallEntity", "ChristmasWallDecorationDFrontWallEntity", "ChristmasWallDecorationDLeftWallEntity",
  "ChristmasWallDecorationEBackWallEntity", "ChristmasWallDecorationERightWallEntity", "ChristmasWallDecorationEFrontWallEntity",
  "ChristmasWallDecorationELeftWallEntity", "DecorativeTorch1Entity", "DecorativeTorch1BackWallEntity", "DecorativeTorch1RightWallEntity",
  "DecorativeTorch1FrontWallEntity", "DecorativeTorch1LeftWallEntity", "EasterGarlandEntity", "EasterGarlandRightEntity", "EasterGarlandFrontEntity",
  "EasterGarlandLeftEntity", "GeodeDisplayBackWallEntity", "GeodeDisplayRightWallEntity", "GeodeDisplayFrontWallEntity",
  "GeodeDisplayLeftWallEntity", "PaintingBackWallEntity", "PaintingRightWallEntity", "PaintingFrontWallEntity", "PaintingLeftWallEntity",
  "SushiBarPaintingBackWallEntity", "SushiBarPaintingRightWallEntity", "SushiBarPaintingFrontWallEntity", "SushiBarPaintingLeftWallEntity",
  "WallTapestryBackEntity", "WallTapestryRightEntity", "WallTapestryFrontEntity", "WallTapestryLeftEntity", "TorchBackWallEntity",
  "TorchFrontWallEntity", "ValentinePaintingBackWallEntity", "ValentinePaintingRightWallEntity", "ValentinePaintingFrontWallEntity",
  "ValentinePaintingLeftWallEntity", "ValentineWallHeartsBackWallEntity", "ValentineWallHeartsRightWallEntity", "ValentineWallHeartsFrontWallEntity",
  "ValentineWallHeartsLeftWallEntity", "WallGaugeEntity", "WallGaugeRightEntity", "WallGaugeFrontEntity", "WallGaugeLeftEntity",
  "WallLightBulbEntity", "WallLightBulbRightEntity", "WallLightBulbFrontEntity", "WallLightBulbLeftEntity", "WallMetalSheetEntity",
  "WallMetalSheetRightEntity", "WallMetalSheetFrontEntity", "WallMetalSheetLeftEntity", "WallThermostatEntity", "WallThermostatRightEntity",
  "WallThermostatFrontEntity", "WallThermostatLeftEntity",
  // doors and fence gates: closed, open, closed upright, open upright
  "CoralDoorEntity", "CoralDoorHorOpenEntity", "CoralDoorVertEntity", "CoralDoorVertOpenEntity", "CoralFenceGateHorEntity",
  "CoralFenceGateHorOpenEntity", "CoralFenceGateVertEntity", "CoralFenceGateVertOpenEntity", "GalaxiteDoorEntity", "GalaxiteDoorHorOpenEntity",
  "GalaxiteDoorVertEntity", "GalaxiteDoorVertOpenEntity", "GalaxiteFenceGateHorEntity", "GalaxiteFenceGateHorOpenEntity",
  "GalaxiteFenceGateVertEntity", "GalaxiteFenceGateVertOpenEntity", "GleamWoodDoorEntity", "GleamWoodDoorHorOpenEntity", "GleamWoodDoorVertEntity",
  "GleamWoodDoorVertOpenEntity", "GleamWoodFenceGateHorEntity", "GleamWoodFenceGateHorOpenEntity", "GleamWoodFenceGateVertEntity",
  "GleamWoodFenceGateVertOpenEntity", "PuzzleDoorHorClosedEntity", "PuzzleDoorHorOpenEntity", "PuzzleDoorVertClosedEntity",
  "PuzzleDoorVertOpenEntity", "ScarletDoorEntity", "ScarletDoorHorOpenEntity", "ScarletDoorVertEntity", "ScarletDoorVertOpenEntity",
  "ScarletFenceGateHorEntity", "ScarletFenceGateHorOpenEntity", "ScarletFenceGateVertEntity", "ScarletFenceGateVertOpenEntity",
  "NonPaintableDoorEntity", "NonPaintableDoorHorOpenEntity", "NonPaintableVertEntity", "NonPaintableDoorVertOpenEntity",
  "NonPaintableFenceGateHorEntity", "NonPaintableFenceGateHorOpenEntity", "NonPaintableFenceGateVertEntity", "NonPaintableFenceGateVertOpenEntity",
  "WoodDoorEntity", "WoodDoorHorOpenEntity", "WoodDoorVertEntity", "WoodDoorVertOpenEntity", "WoodFenceGateHorEntity", "WoodFenceGateHorOpenEntity",
  "WoodFenceGateVertEntity", "WoodFenceGateVertOpenEntity",
  // conveyor belts and drills, one per direction (variation 0 forward, 1 right, 2 back, 3 left)
  "ConveyorBeltForwardEntity", "ConveyorBeltRightEntity", "ConveyorBeltBackwardEntity", "ConveyorBeltLeftEntity",
  "CrudeDrillForwardEntity", "CrudeDrillRightEntity", "CrudeDrillBackwardEntity", "CrudeDrillLeftEntity",
  "DrillForwardEntity", "DrillRightEntity", "DrillBackwardEntity", "DrillLeftEntity",
  // robot arms and belt splitters, the same way
  "RobotArmForwardEntity", "RobotArmRightEntity", "RobotArmBackwardEntity", "RobotArmLeftEntity",
  "ConveyorBeltSplitterForwardEntity", "ConveyorBeltSplitterRightEntity", "ConveyorBeltSplitterBackwardEntity", "ConveyorBeltSplitterLeftEntity",
  // robot farm arms, and the circuits' other ways
  "RobotFarmArmForwardEntity", "RobotFarmArmRightEntity", "RobotFarmArmBackwardEntity", "RobotFarmArmLeftEntity",
  "TCircuit0Entity", "TCircuit1Entity", "TCircuit2Entity", "TCircuit3Entity", "LCircuit0Entity", "LCircuit1Entity", "LCircuit2Entity", "LCircuit3Entity",
  "ICircuit1Entity", "DelayCircuitForwardEntity", "DelayCircuitBackEntity",
  // the crops no room has
  "GrumpkinPlantEntity", "RootPlantEntity", "CoralRootPlantEntity", "GleamRootPlantEntity",
  "GalaxiteTurretForwardEntity", "GalaxiteTurretRightEntity", "GalaxiteTurretBackwardEntity", "GalaxiteTurretLeftEntity",
  "FireworkRedEntity", "FireworkGreenEntity", "FireworkBlueEntity", "FireworkYellowEntity", "FireworkPurpleEntity", "FireworkBigEntity",
];
// what the places past the Great Wall put down (see laterData.ts); these also come after everything above
const LATER = [
  "NatureDestructibleEntity", "SurfaceCoral1SmallEntity", "SurfaceCoral1MediumEntity", "SurfaceCoral1LargeEntity", "SurfaceCoral2SmallEntity",
  "SurfaceCoral2LargeEntity", "SurfaceCoral3SmallEntity", "SurfaceCoral3LargeEntity", "SeaShellEntity",
  "MoldVeinEntity0", "MoldVeinEntity1", "MoldVeinEntity2", "MoldVeinEntity3", "MoldVeinEntity4", "MoldVeinEntity5", "FloatyMoldEntity",
  "MoldDestructibleEntity_1", "MoldWorshipMuralEntity", "WorshipMuralEntity", "LavaRockEntity",
  "LargeAlienTechDestructibleEntity1", "LargeAlienTechDestructibleEntity2", "LargeNatureWoodenDestructibleEntity1",
  "LargeNatureWoodenDestructibleEntity2", "LargeNatureWoodenDestructibleEntity3", "LargeSeaWoodenDestructibleEntity1",
  "LargeSeaWoodenDestructibleEntity2", "LargeSeaWoodenDestructibleEntity3", "LargeLavaWoodenDestructibleEntity1",
  "LargeLavaWoodenDestructibleEntity2", "LargeLavaWoodenDestructibleEntity3", "LargeDesertTempleDestructibleEntity1",
  "LargeDesertTempleDestructibleEntity2", "LargeDesertTempleDestructibleEntity3", "LargeDesertTempleDestructibleEntity4",
  "LargeCityDestructibleEntity1", "LargeCityDestructibleEntity2", "LargeCityDestructibleEntity3", "LargeCityDestructibleEntity4",
  "PoisonSlimeDestructSmallEntity", "PoisonSlimeDestructMediumEntity", "PoisonSlimeDestructLargeEntity",
  "AncientFeatherEntity", "BirdPoopEntity", "BirdPoopEntity1", "BirdPoopEntity2", "BrokenCoreSentry1Entity", "BrokenCoreSentry2Entity",
  "WoodenSign1Entity", "WoodenSign2Entity", "RuinsGateEntity", "FishingNetRackEntity", "FishingNetEntity", "SmallIndustrialTableEntity",
  "VendingMachineEntity", "CryoPod1Entity", "CryoPod2Entity", "CryoPod3Entity", "PuzzleDoorHorLockedEntity", "LiquidMetalVentEntity1",
  "CrystalMeteorBoulderEntity", "CrystalMeteorEntity", "CrystalDestructibleDebrisEntity", "GravestoneEntity", "OldRebreatherEntity", "RebreatherSceneSproutEntity",
  "TowerShellEntity", "ConchShellEntity", "ShrineMuralEntity", "TempleMuralAzeosEntity", "TempleMuralOmorothEntity", "TempleMuralRaAkarEntity",
  "CicadaBurrowEntity", "AncientForgeEntity", "CavelingShipEntity", "GiantDrillEntity", "ExcavationDoorEntity", "ExcavationDrillDoorEntity",
  "ExcavationStatueOneEntity", "NatureBossStatueEntity", "SeaBossStatueEntity", "DesertBossStatueEntity", "HydraBossStatueEntity", "ExcavationBossStatueEntity",
  "RobotBossActivatorConsoleEntity", "EnemySpawnerPlatformEntity", "MelodyListenerMuralCrystalEntity", "MelodyListenerMuralSeaEntity",
  "MelodyListenerMuralExcavationEntity", "MelodyListenerMuralPassageEntity", "PressurePedestalLegendaryCrystalEntity", "PressurePedestalLegendaryNatureEntity",
  "PressurePedestalLegendaryPandoriumEntity", "PressurePedestalLegendarySeaEntity", "PressurePedestalLegendaryStoneEntity",
  "TempleTurretForwardEntity", "TempleTurretBackwardEntity", "TempleTurretLeftEntity", "TempleTurretRightEntity",
  "DiggingSpotLavaEntity", "DiggingSpotExcavationEntity",
];
// ids of components without fields: the first 4 bytes of MD4("s\0\0\0" + class), as Unity writes them
const SMASH = SCRIPT("DestructibleObjectAuthoring"), DONT_DROP_SELF = SCRIPT("DontDropSelfAuthoring"), PLANT = SCRIPT("PlantAuthoring"), MINEABLE = SCRIPT("MineableAuthoring"), DIGGABLE = SCRIPT("DiggableAuthoring"), INVENTORY = SCRIPT("InventoryAuthoring");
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
const EMITTER_MAT = "249d010a24241164093c1d4d9aa142bf";
// the materials that ignore light [data: Material/SpriteObject (Unlit Opaque)*.mat]
const UNLIT_MAT = /\n  material: \{fileID: \d+, guid: (?:0fec28043201a5e4f9b620e45bc7aaf6|552c87c0218c05546b0c085dcafebba4|261cb953bf13c5a47b327378757f137a|42131ff7e0703174c922eaa2de018531)/;
// A PNG's pixels (8-bit grey, RGB, grey+alpha or RGBA, not interlaced): { w, h, px: RGBA bytes }
function readPng(file) {
  const b = fs.readFileSync(file);
  let w = 0, h = 0, type = 0, depth = 0, pal = null, trns = null;
  const idat = [];
  for (let o = 8; o < b.length; ) {
    const n = b.readUInt32BE(o), t = b.toString("latin1", o + 4, o + 8), d = b.subarray(o + 8, o + 8 + n);
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; }
    else if (t === "PLTE") pal = d;
    else if (t === "tRNS") trns = d;
    else if (t === "IDAT") idat.push(d);
    o += 12 + n;
  }
  if (depth !== 8) return null;
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type], raw = require("zlib").inflateSync(Buffer.concat(idat)), row = w * ch;
  const px = Buffer.alloc(w * h * 4), cur = Buffer.alloc(row), prev = Buffer.alloc(row);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let i = 0; i < row; i++) {
      const x = raw[y * (row + 1) + 1 + i], a = i >= ch ? cur[i - ch] : 0, u = prev[i], c = i >= ch ? prev[i - ch] : 0;
      const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c);
      cur[i] = (x + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f]) & 255;
    }
    for (let x = 0; x < w; x++) {
      const s = cur.subarray(x * ch, x * ch + ch), o = (y * w + x) * 4;
      if (type === 3) { const k = s[0]; px[o] = pal[k * 3]; px[o + 1] = pal[k * 3 + 1]; px[o + 2] = pal[k * 3 + 2]; px[o + 3] = trns && k < trns.length ? trns[k] : 255; }
      else if (ch <= 2) { px[o] = px[o + 1] = px[o + 2] = s[0]; px[o + 3] = ch === 2 ? s[1] : 255; }
      else { px[o] = s[0]; px[o + 1] = s[1]; px[o + 2] = s[2]; px[o + 3] = ch === 4 ? s[3] : 255; }
    }
    cur.copy(prev);
  }
  return { w, h, px };
}
let fileIndex = null;
// A light emitter sprite's average light over its rectangle, [r, g, b, a], linear [approximation: one flat colour for the patch]
const lin1 = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const pngOf = (file) => {
  fileIndex ??= Object.fromEntries(Object.values(guidIndex).filter((f) => f.endsWith(".png")).map((f) => [path.basename(f), f]));
  try { return file && fileIndex[file] ? readPng(fileIndex[file]) : null; } catch { return null; }
};
// [data: shader SpriteObject/StandardCK, unlit] em = emissive picture x its alpha x emissiveColor; the light is
// max(picture x colour - em, 0) x alpha + em, laid over what is there (x 1 - alpha) [decompiled: SpriteObject: colour is made linear, emissiveColor isn't]
const emitOver = (file, emFile, frames, c, e) => {
  const p = pngOf(file), q = pngOf(emFile), sum = [0, 0, 0, 0];
  if (!p) return null;
  const fw = Math.floor(p.w / (frames || 1)), at = (g, x, y, k) => (g && x < g.w && y < g.h ? g.px[(y * g.w + x) * 4 + k] / 255 : 0);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < fw; x++) {
    const a = at(p, x, y, 3) * c[3];
    for (let k = 0; k < 3; k++) { const em = lin1(at(q, x, y, k)) * at(q, x, y, 3) * e[k]; sum[k] += Math.max(lin1(at(p, x, y, k)) * lin1(c[k]) - em, 0) * a + em; }
    sum[3] += a;
  }
  return sum.map((v) => v / (fw * p.h));
};
// [data: shader Amplify/Additive, blend One One] 2 x _Multiplier x _IndirectMultiplier x colour x picture x min(1, 2 x alpha)^2
const ADDITIVE = "bee23aa8df64ebf4c95707c13a515944"; // its materials: guid -> the two multipliers
const addMats = {};
for (const f of fs.readdirSync(path.join(A, "Material"))) if (f.endsWith(".mat")) {
  const m = fs.readFileSync(path.join(A, "Material", f), "utf8");
  if (!m.includes("m_Shader: {fileID: 4800000, guid: " + ADDITIVE)) continue;
  const n = (k) => Number(new RegExp("- " + k + ": ([-\\d.e]+)").exec(m)?.[1] ?? 1);
  addMats[/guid: ([0-9a-f]{32})/.exec(fs.readFileSync(path.join(A, "Material", f + ".meta"), "utf8"))[1]] = n("_Multiplier") * n("_IndirectMultiplier");
}
const emitAdd = (file, rect, c, mul) => {
  const p = pngOf(file), sum = [0, 0, 0, 0];
  if (!p) return null;
  const [x0, yb, w, h] = rect ?? [0, 0, p.w, p.h], y0 = p.h - yb - h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = ((y + y0) * p.w + x + x0) * 4, a = Math.min(1, (2 * c[3] * p.px[o + 3]) / 255);
    for (let k = 0; k < 3; k++) sum[k] += 2 * mul * lin1(c[k]) * lin1(p.px[o + k] / 255) * a * a;
  }
  return sum.map((v) => v / (w * h));
};
// a "key: {r: .., g: .., b: .., a: ..}" line of a component
const rgbaOf = (text, key) => new RegExp("\\n  " + key + ": \\{r: ([-\\d.e]+), g: ([-\\d.e]+), b: ([-\\d.e]+), a: ([-\\d.e]+)").exec(text)?.slice(1).map(Number) ?? [1, 1, 1, 1];
// two picture assets the export lost: it writes "vendingMachine" and "fishingNet" over others that differ only in capitals. Their textures are there
// [data: Texture2D; approximation: the pivots are those of vendingMachine_broken, whose prefab stands the same way]
const LOST = { "-4029344203026799224": ["vendingMachine_0.png", "vendingMachine_emissive_0.png"], "8724809961949747530": ["fishingNet.png", null] };
const texName = (guid) => (guidIndex[guid] ? path.basename(guidIndex[guid]) : null);
function spriteFiles(addr, skin) {
  const p = skin ? skinByAddr[addr] : spriteByAddr[addr];
  if (!p && !skin && LOST[addr]) return { asset: LOST[addr][0].slice(0, -4), files: [LOST[addr][0]], emissive: [LOST[addr][1]], pivots: [[0.5, 0]] };
  if (!p) return null;
  const s = fs.readFileSync(p, "utf8");
  // an animated sprite: its first animation's strip of frames
  const an = /m_animations:\s*\n\s+- m_guid: [^\n]*\n\s+m_spriteData:\s*\n\s+texture: \{fileID: \d+, guid: ([0-9a-f]{32})[^\n]*\n\s+emissiveTexture: \{fileID: \d+(?:, guid: ([0-9a-f]{32}))?[^\n]*\n[^\n]*\n\s+pivot: \{x: ([-\d.e]+), y: ([-\d.e]+)\}[\s\S]*?srcFrameCount: (\d+)\s*\n\s+fps: ([\d.]+)/.exec(s);
  if (an) return { asset: path.basename(p, ".asset"), files: [texName(an[1])], emissive: [an[2] ? texName(an[2]) : null], pivots: [[Number(an[3]), Number(an[4])]], frames: Number(an[5]), fps: Number(an[6]),
    // how it plays by itself: whether it loops, extra frames each picture is held, and how many animations there are
    loop: /^\s*\n\s+loop: 1/.test(s.slice(an.index + an[0].length)), hold: [...(/^[\s\S]*?frameData:([\s\S]*?)\n  (?:- m_guid|m_events)/.exec(s.slice(an.index + an[0].length))?.[1] ?? "").matchAll(/holdFrames: (\d+)/g)].map((m) => Number(m[1])),
    anims: (s.match(/\n  - m_guid: /g) ?? []).length };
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
// the melodies [decompiled: MelodyData.melodies, index = MelodyID - 1: note numbers per note]; a mural's candidate
// melodies [data: its AffectObjectWhenMelodyPlayedAuthoring melodyIDList, little-endian int32s]
const MELODIES = (() => {
  const f = path.join(DEC, "Pug.Other/MelodyData.cs");
  if (!fs.existsSync(f)) return [];
  const s = fs.readFileSync(f, "utf8");
  const blk = s.slice(s.indexOf("melodies = new Melody["));
  return [...blk.slice(0, blk.indexOf("};")).matchAll(/new Melody\(MelodyID\.\w+, new int\[\d+\] \{([^}]*)\}/g)].map((m) => m[1].split(",").map(Number));
})();
const muralMelodies = (t) => {
  const h = /melodyIDList: ([0-9a-f]+)/.exec(t)?.[1] ?? "";
  const ids = [];
  for (let i = 0; i + 8 <= h.length; i += 8) ids.push(parseInt(h.slice(i + 6, i + 8) + h.slice(i + 4, i + 6) + h.slice(i + 2, i + 4) + h.slice(i, i + 2), 16));
  return ids.map((id) => MELODIES[id - 1]).filter(Boolean);
};
// The end of the line: every new entity goes in here, last. A place in the list is a tile number that saved worlds keep (tests/later.test.ts)
const glowOf = {}; // pictures whose glow has a name of its own
const LAST = [
  "PassageBossStatue_PassageNorthHallway_26", "HydraBossNatureBaitEntity", "HydraBossSeaBaitEntity", "HydraBossDesertBaitEntity", "BaitOnAPoleEntity",
  "PortalEntity", "WayPointEntity", "WayPointEntity (NatureForge)", "WayPointEntity (SeaForge)", "WayPointEntity (DesertForge)", "WayPointEntity (CrystalForge)", "WayPointEntity (PassageStatue)", "WayPointEntity (ExcavationStatue)",
  "HydraBossVoidBaitEntity", "CrystalMerchantSpawnItemEntity",
  "EventTerminal_EventTerminalCrystal1", "EventTerminal_EventTerminalCrystal2", "EventTerminal_EventTerminalCrystal3", "EventTerminal_EventTerminalCrystal4", "EventTerminal_EventTerminalCrystal5",
  "EnemySpawnerPlatformRobotMinerEntity", "EnemySpawnerPlatformGolemEntity", "EnemySpawnerPlatformMushroomBruteEntity", "EnemySpawnerPlatformScarabEntity", "EnemySpawnerPlatformOrbitalTurretEntity", "EnemySpawnerPlatformMimiteEntity", "EnemySpawnerPlatformCavelingEntity", "EnemySpawnerPlatformAssassinEntity", "EnemySpawnerPlatformMushroomEntity", "EnemySpawnerPlatformRedSlimeEntity",
  "GoKartWorkBenchEntity",
  "VendingMachineEntity", "FishingNetRackEntity", "SmallIndustrialTableEntity", "RemoteExplosiveEntity", "DynamitePackEntity", "BrokenCoreEntity",
  "ImmuneZoneEmitterEntity", "ImmuneZoneEmitterMediumEntity", "ImmuneZoneEmitterLargeEntity",
  "HydraWorkbenchEntity", "GalaxiteTrapEntity",
  "KingGraveEntity", "QueenGraveEntity", "PrinceGraveEntity",
  "BombScarabTrophyEntity", "GoldenBombScarabTrophyEntity",
  "AFPortalEntity", "SpeakerLegendaryScepterEntity",
];
const early = (n) => !LAST.includes(n); // (named in the older lists too, but their pictures weren't found then)
for (const name of [...[...ENTITIES, ...PLACEABLES, ...LATER].filter(early), ...LAST]) {
  // (a room's own version of an object has only its prefab)
  const ent = path.join(A, "Data/EntityAuthoringDataBlock", name + ".asset"), own = path.join(A, "GameObject", name + ".prefab"), only = !fs.existsSync(ent) && fs.existsSync(own);
  if (!only && !fs.existsSync(ent)) { console.warn(name, "no entity data"); continue; }
  const et = only ? "" : fs.readFileSync(ent, "utf8");
  const g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(et);
  const pf = only ? own : g && guidIndex[g[1]];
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
  // (a shape whose collision response is 254 isn't bumped into: belts, plates, levers, circuits)
  const blocking = hasShape && (layer & (1 | 256 | 512)) !== 0 && num(/m_CollisionResponse:\s*\n\s+m_Override: \d\s*\n\s+m_Value: (\d+)/) !== 254;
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
  if (PLACEABLES.includes(name) || /Bait/.test(name)) row.made = 1;
  // [decompiled: PlaceableObjectConverter, DropLootSystem.DropSelfJob] can be put on any floor; drops itself when broken
  row.place = /\n  canBePlacedOnAnyWalkableTile: 1/.test(t);
  // what it can stand in instead of on the floor: water, lava, pits [data: PlaceableObjectAuthoring]
  if (!row.place) row.over = [["Water", "w"], ["Lava", "l"], ["Pit", "p"]].map(([n, c]) => (new RegExp(`\\n  canBePlacedOn${n}: 1`).test(t) ? c : "")).join("");
  // [decompiled: DirectionBasedOnVariationCD] the side of the wall it hangs on: 0 north, 1 east, 2 south, 3 west
  if (/\n  canPlaceOnSideOfWall: 1/.test(t)) row.hang = variation - (/\n  wallSideVariationStartsOnIndex1: 1/.test(t) ? 1 : 0);
  row.cap = num(/\n\s+maxDamagePerHit: (\d+)/);
  const scripts = new Set([...t.matchAll(/m_Script: \{fileID: (-?\d+)/g)].map((m) => Number(m[1])));
  row.smash = scripts.has(SMASH);
  row.dig = scripts.has(DIGGABLE);
  row.self = (scripts.has(MINEABLE) || scripts.has(DIGGABLE)) && !scripts.has(DONT_DROP_SELF) && !scripts.has(PLANT);
  // a chest's slots [data: InventoryAuthoring sizeX, sizeY]
  const inv = /\n  sizeX: (\d+)\s*\n  sizeY: (\d+)/.exec(t);
  if (row.made && inv && scripts.has(INVENTORY) && inv[1] * inv[2] >= 18) row.inv = [Number(inv[1]), Number(inv[2])];
  const co = /prefabCornerOffset: \{x: (-?\d+), y: (-?\d+)/.exec(t);
  if ((row.made || LATER.includes(name) || LAST.includes(name)) && co) row.corner = [Number(co[1]), Number(co[2])];
  if (!gp) { row.notes.push("no graphical prefab"); out.push(row); continue; }
  const gt = fs.readFileSync(gp, "utf8");
  const docs = docsOf(gt);
  row.randomFlip = /m_randomlyFlipX: 1/.test(gt);
  row.randomVariant = /m_randomSpriteVariation: 1/.test(gt);
  // transforms: game object -> transform; world position by walking parents
  const tfOfGo = {};
  for (const [fid, d] of Object.entries(docs)) if (d.type === "4") { const go = /m_GameObject: \{fileID: (-?\d+)/.exec(d.text)?.[1]; tfOfGo[go] = fid; }
  // what hangs on a wall moves with its side [decompiled: OffsetFromEntityDirectionOrVariation, by variation: 0 mid,
  // 1 up, 2 right, 3 down, 4 left], and its sprite objects take that side's variant [decompiled:
  // SpriteVariationFromEntityVariation; the hashes are its constants]
  const offsets = {}, sideOf = {};
  if (row.hang !== undefined) {
    const which = ["mid", "up", "right", "down", "left"][variation];
    for (const b of gt.split(/\n  - gameObject: \{fileID: /).slice(1)) {
      const m = new RegExp(`\\n    ${which}Offset:\\s*\\n\\s+localPosition: \\{x: ([-\\d.e]+), y: ([-\\d.e]+), z: ([-\\d.e]+)\\}\\s*\\n.*\\n\\s+active: (\\d)`).exec(b);
      if (m) offsets[/^-?\d+/.exec(b)[0]] = { p: m.slice(1, 4).map(Number), off: m[4] === "0" };
    }
    for (const m of gt.matchAll(/\n  spriteObjects:\s*\n((?:  - \{fileID: -?\d+\}\s*\n)+)  variationType: (\d)\s*\n  hasMultipleDownVariants: (\d)/g)) {
      const torch = m[2] === "1";
      let hash = (torch ? { 1: 1133833840, 2: -1577224171, 3: 1133833840, 4: 595663797 } : { 0: 1133833840, 1: 595663797, 3: 595663797 })[variation] ?? 0;
      if (variation === 2 && m[3] === "1") hash = -568891545; // (the first of its random front looks)
      for (const f of m[1].matchAll(/fileID: (-?\d+)/g)) sideOf[f[1]] = { hash, flipX: !torch && variation === 3 };
    }
  }
  const tf = (fid) => {
    const d = docs[fid]?.text ?? "";
    const lp = /m_LocalPosition: \{x: ([-\d.e]+), y: ([-\d.e]+), z: ([-\d.e]+)/.exec(d);
    const rot = Number(/m_LocalRotation: \{x: ([-\d.e]+)/.exec(d)?.[1] ?? 0);
    const off = offsets[/m_GameObject: \{fileID: (-?\d+)/.exec(d)?.[1]];
    return { p: off ? off.p : lp ? lp.slice(1).map(Number) : [0, 0, 0], rot, fa: /m_Father: \{fileID: (-?\d+)/.exec(d)?.[1], go: /m_GameObject: \{fileID: (-?\d+)/.exec(d)?.[1] };
  };
  const worldOf = (fid) => { let p = [0, 0, 0], flat = false, f = fid; while (f && f !== "0" && docs[f]) { const x = tf(f); p = p.map((v, k) => v + x.p[k]); if (Math.abs(x.rot) > 0.5) flat = true; f = x.fa; } return { p, flat }; };
  // the root (entity) transform's own offset is the prefab's placement: leave it out
  const goName = (go) => /m_Name: ([^\n]*)/.exec(docs[go]?.text ?? "")?.[1]?.trim() ?? "";
  const activeGo = (go) => /m_IsActive: (\d)/.exec(docs[go]?.text ?? "")?.[1] !== "0";
  // a door or gate shows the sprites of its variation, and only its closed ones (0, 2) block [decompiled: Gate.UpdateGraphics]
  let gate = null;
  if (row.made && /(Door|Gate|NonPaintable)\w*Entity$/.test(name) && /\n  verticalRendererOpen: /.test(gt)) {
    const ref = (k) => new RegExp(`\\n  ${k}: \\{fileID: (-?\\d+)`).exec(gt)?.[1];
    gate = new Set([["horizontalRenderer"], ["horizontalRenderer"], ["verticalRenderer", "verticalRendererSide"], ["verticalRendererOpen", "verticalRendererOpen1", "verticalRendererOpen2"]][variation].map(ref));
    row.door = variation;
    row.blocking = variation % 2 === 0;
  }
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
    const emitter = new RegExp(`\\n  material: \\{fileID: \\d+, guid: ${EMITTER_MAT}`).test(d.text);
    if (/shadow|^TableItem/i.test(nm) || (/IndirectLight/i.test(nm) && !emitter)) continue;
    const addr = /m_assetRef:\s*\n\s+m_address:\s*\n\s+m_low: (-?\d+)/.exec(d.text)?.[1];
    if (!addr || addr === "0") continue;
    let sp = spriteFiles(addr);
    // a skin for this object id (and variation) replaces the sprite asset
    const skin = skins[fid];
    // (a skin has no frame count of its own: it is its sprite's)
    if (skin) { const s2 = spriteFiles(skin, true); if (s2) sp = /BossStatue/.test(name) && !s2.frames && sp?.frames ? { ...s2, frames: sp.frames, fps: sp.fps, loop: sp.loop, hold: sp.hold, anims: sp.anims } : s2; else row.notes.push(`${nm}: skin not found`); }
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
    if (gate && !(emitter && active) ? !gate.has(fid) : vars ? !vars.includes(variation) && !vars.includes(-1) : !active) continue;
    // a light emitter isn't drawn: it lights the room [data: material "SpriteObject (Indirect Light Emitter)"]
    if (emitter) {
      let sx = 1, sy = 1;
      for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) { const m = /m_LocalScale: \{x: ([-\d.e]+), y: ([-\d.e]+)/.exec(docs[f].text); if (m) { sx *= Math.abs(Number(m[1])); sy *= Math.abs(Number(m[2])); } }
      const px = /(\d+)x(\d+)/.exec(sp.files[0] ?? "") ?? [0, 16, 16];
      const lum = emitOver(sp.files[0], sp.emissive?.[0], sp.frames, rgbaOf(d.text, "color"), rgbaOf(d.text, "emissiveColor"));
      if (lum?.some((v) => v > 0)) (row.emit ??= []).push([pos[0], pos[2], (sx * Number(px[1])) / 16, (sy * Number(px[2])) / 16, ...lum]);
      continue;
    }
    // a fixed variant: the file whose name ends in the variant's name (its hash is CRC32 of that name)
    let files = sp.files, pivots = sp.pivots, emis = sp.emissive ?? [];
    if (gate && variation < 2) {
      const k = files.findIndex((f) => f?.endsWith(variation ? "_horizontal_open.png" : "_horizontal_closed.png"));
      if (k >= 0) { files = [files[k]]; pivots = [pivots[k]]; emis = [emis[k]]; }
    }
    if (version) {
      const k = files.findIndex((f) => f?.endsWith(`_${version}.png`));
      if (k >= 0) { files = [files[k]]; pivots = [pivots[k]]; emis = [emis[k]]; }
    }
    const side = sideOf[fid];
    if (offsets[go]?.off) continue;
    const vh = side ? side.hash : Number(/m_startVariantHash: (-?\d+)/.exec(d.text)?.[1] ?? 0);
    if (vh && files.length > 1) {
      const k = files.findIndex((f) => { const n = (f ?? "").replace(/\.png$/, ""); for (let i = 1; i < n.length; i++) if (crc(n.slice(i)) === vh) return true; return false; });
      // a skin whose variants are all one picture (the titans' statues): the last is the lit one
      const same = /BossStatue/.test(name) && k < 0 && !side && files.every((f) => f && f === files[0]), last = files.length - 1;
      if (same) { files = [files[last]]; pivots = [pivots[last]]; emis = [emis[last]]; if (emis[0]) glowOf[files[0]] = emis[0]; }
      else if (k >= 0) { files = [files[k]]; pivots = [pivots[k]]; emis = [emis[k]]; } else if (side || name === "SmallIndustrialTableEntity") { /* (the table asks for "up", which its picture lacks) */ files = [files[0]]; pivots = [pivots[0]]; emis = [emis[0]]; } else { row.notes.push(`${nm}: variant ${vh} not found, left out`); continue; }
    } else if (!row.randomVariant && files.length > 1) { files = [files[0]]; pivots = [pivots[0]]; emis = [emis[0]]; }
    if (files.some((f) => !f)) { row.notes.push(`${nm}: texture missing`); continue; }
    // emissive layers named <file>_emissive.png (what the renderer loads)
    if (/^(ImmuneZone|VendingMachineEntity)/.test(name) && emis[0]) glowOf[files[0]] = emis[0];
    const emissiveOk = !!emissive && files.every((f, k) => emis[k] === (glowOf[f] ?? f.replace(/\.png$/, "_emissive.png")));
    // it animates by itself when the prefab names a start animation [data: m_startAnimationHash, CRC32 of the animation's
    // name, which ends its texture's name]; the others are started by their own code
    const start = Number(/m_startAnimationHash: (-?\d+)/.exec(d.text)?.[1] ?? 0), an0 = (files[0] ?? "").replace(/\.png$/, "");
    const named = (h) => { for (let i = 1; i < an0.length; i++) if (crc(an0.slice(i)) === h) return true; return false; };
    let anim;
    if (start && sp.frames > 1 && sp.loop) {
      if (named(start) || sp.anims === 1) { anim = { fps: sp.fps }; if (sp.hold.some((h) => h)) anim.hold = sp.hold; if (/m_randomStartTime: 1/.test(d.text)) anim.rnd = true; }
      else console.log("starts another animation, left still:", nm, files[0]);
    }
    if (/^ImmuneZone/.test(name)) anim = { fps: sp.fps }; // [decompiled: ImmuneZoneEmitter.OnSpawn plays "blink"]
    row.parts.push({ go: nm, x: pos[0], y: pos[1], z: pos[2], flat: w.flat, files, pivots, emissive: emissiveOk || undefined, frames: sp.frames, fps: sp.fps, anim, flipX: side?.flipX || undefined, unlit: UNLIT_MAT.test(d.text) || undefined });
  }
  // a renderer's skin: another sheet with the same layout, by object id [decompiled: SpriteSheetSkin; data: reskinOptions]
  const skinOf = (go) => {
    for (const [fid, d] of Object.entries(docs)) {
      if (d.type !== "114" || !/\n  skin: \{fileID/.test(d.text) || /m_GameObject: \{fileID: (-?\d+)/.exec(d.text)?.[1] !== go) continue;
      const opt = gt.split(/\n  - sourceSpriteSheetSkin: \{fileID: /).slice(1).find((b) => b.startsWith(fid + "}"));
      for (const r of opt?.split(/\n    - objectIDToUseReskinOn: /).slice(1) ?? []) {
        const any = /worksForAnyVariation: 1/.test(r), v = Number(/\n\s+variation: (-?\d+)/.exec(r)?.[1] ?? 0), tx = /textures:\s*\n\s+- \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(r);
        if (parseInt(r) === id && (any || v === variation) && !/isOnlyAppliedDuringSeason: 1/.test(r) && tx) return texName(tx[1]);
      }
      const own = /\n  skin: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(d.text);
      return own ? texName(own[1]) : undefined;
    }
  };
  // its own point lights: place, range, how bright (it flickers between two values), colour [data: Light, LightFlickerEffect]
  for (const [fid, d] of Object.entries(docs)) {
    if (d.type !== "108" || !/\n  m_Type: 2\b/.test(d.text) || /m_Enabled: 0/.test(d.text)) continue;
    const go = /m_GameObject: \{fileID: (-?\d+)/.exec(d.text)?.[1];
    let on = true, vars = null, item = false;
    for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) {
      // (an object's own light is switched on with it [decompiled: optionalLightOptimizer]; a table's or a stand's lights are
      // for what lies on it, a chest's for its opening)
      if (!activeGo(tf(f).go) && goName(tf(f).go) !== "LightOptimizer") on = false;
      if (/^(TableItem|ItemSR|LegendaryBeam|SR(Helm|BreastArmor|PantsArmor))/.test(goName(tf(f).go))) item = true;
      vars ??= enabledBy[tf(f).go] ?? null;
    }
    if (item || /Chest/.test(row.entity)) continue;
    if (vars ? !vars.includes(variation) && !vars.includes(-1) : !on) continue;
    const root = (() => { let f = tfOfGo[go]; while (tf(f).fa && tf(f).fa !== "0" && docs[tf(f).fa]) f = tf(f).fa; return tf(f).p; })(), w = worldOf(tfOfGo[go]).p;
    const val = (k) => Number(new RegExp(`\n  ${k}: ([-\\d.e]+)`).exec(d.text)?.[1] ?? 0), [r, g, b] = rgbaOf(d.text, "m_Color");
    const fl = Object.values(docs).find((e) => e.text.includes(`\n  flickeringLight: {fileID: ${fid}}`)), num2 = (k) => Number(new RegExp(`\n  ${k}: ([-\\d.e]+)`).exec(fl?.text ?? "")?.[1] ?? val("m_Intensity"));
    (row.lights ??= []).push([...w.map((v, k) => v - root[k]), val("m_Range"), num2("minIntensity"), num2("maxIntensity"), r, g, b]);
  }
  // plain Unity SpriteRenderers (some props use them instead of sprite objects): the sprite's
  // texture, and its pivot from the texture's import settings
  for (const [fid, d] of Object.entries(docs)) {
    if (d.type !== "212") continue;
    const go = /m_GameObject: \{fileID: (-?\d+)/.exec(d.text)?.[1];
    const nm = goName(go);
    // a light emitter drawn with an additive material [data: layer 21, only seen by the bounce light's camera]
    if (/\n  m_Layer: 21\b/.test(docs[go]?.text ?? "")) {
      const mul = addMats[/m_Materials:\s*\n\s+- \{fileID: -?\d+, guid: ([0-9a-f]{32})/.exec(d.text)?.[1]], sg = /m_Sprite: \{fileID: (-?\d+), guid: ([0-9a-f]{32})/.exec(d.text);
      if (mul === undefined || !sg || !guidIndex[sg[2]] || /m_Enabled: 0/.test(d.text)) continue;
      let on = true, vars = null, sx = 1, sy = 1;
      for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) {
        if (!activeGo(tf(f).go)) on = false;
        vars ??= enabledBy[tf(f).go] ?? null;
        const m = /m_LocalScale: \{x: ([-\d.e]+), y: ([-\d.e]+)/.exec(docs[f].text);
        if (m) { sx *= Math.abs(Number(m[1])); sy *= Math.abs(Number(m[2])); }
      }
      // [decompiled: Furnace.SetOffState, CookingPot.OnInactive] a station's glow is off until it works
      const station = [...gt.matchAll(/\n  (?:activeGlow|postGlow):((?:\s*\n\s+- \{fileID: -?\d+\})+)|\n  lighEmitter: (\{fileID: -?\d+\})/g)].some((m) => (m[1] ?? m[2]).includes(`{fileID: ${fid}}`));
      if (station || (vars ? !vars.includes(variation) && !vars.includes(-1) : !on)) continue;
      let file = path.basename(guidIndex[sg[2]]), rect = null;
      if (file.endsWith(".asset")) {
        const st = fs.readFileSync(guidIndex[sg[2]], "utf8"), rc = /m_Rect:\s*\n\s+serializedVersion: \d+\s*\n\s+x: ([\d.]+)\s*\n\s+y: ([\d.]+)\s*\n\s+width: ([\d.]+)\s*\n\s+height: ([\d.]+)/.exec(st);
        file = texName(/m_RD:[\s\S]*?texture: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(st)?.[1]); rect = rc?.slice(1).map(Number) ?? null;
      }
      const lum = emitAdd(file, rect, rgbaOf(d.text, "m_Color"), mul), png = pngOf(file);
      if (!lum) { row.notes.push(`${nm}: emitter picture not found`); continue; }
      const root = (() => { let f = tfOfGo[go]; while (tf(f).fa && tf(f).fa !== "0" && docs[tf(f).fa]) f = tf(f).fa; return tf(f).p; })(), w = worldOf(tfOfGo[go]).p;
      const [pw, ph] = rect ? rect.slice(2) : [png.w, png.h];
      if (lum.some((v) => v > 0)) (row.emit ??= []).push([+(w[0] - root[0]).toFixed(5), +(w[2] - root[2]).toFixed(5), (sx * pw) / 16, (sy * ph) / 16, ...lum]);
      continue;
    }
    if (/shadow|IndirectLight|^TableItem/i.test(nm) || /m_Enabled: 0/.test(d.text)) continue;
    if (row.hang !== undefined) {
      // light emitters are not art; a side's own child shows only for that side
      if (/LightEmitter/.test(nm)) continue;
      let vars = null;
      for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) { const g2 = tf(f).go; if (enabledBy[g2]) { vars = enabledBy[g2]; break; } }
      if (vars && !vars.includes(variation) && !vars.includes(-1)) continue;
    }
    const skinTex = row.made ? skinOf(go) : undefined;
    // mirrored by the renderer or a parent's negative scale (read for wall-hung objects only)
    let flipX = row.hang !== undefined && /m_FlipX: 1/.test(d.text);
    if (row.hang !== undefined) for (let f = tfOfGo[go]; f && docs[f]; f = tf(f).fa) if (/m_LocalScale: \{x: -/.test(docs[f].text)) flipX = !flipX;
    // [decompiled: MelodyListenerMural.InitializeNotes / UpdateProgress] a closed mural shows its four stone panels; the
    // glow layers ("(1)", midLight, lit orbs) switch on only while a melody plays, the unlit orbs and notes per melody note
    // (also the lit orbs and the middle light, shown as the melody is played [MelodyMuralAmplify.mat, emissive])
    const muralBit = /^MelodyListenerMural/.test(row.entity) && (/^SR_(hole|note|light) \((\d)\)$/.exec(nm) ?? /^SR_(midLight)()$/.exec(nm));
    if (/^MelodyListenerMural/.test(row.entity) && !muralBit && /^(SR_hole|SR_light|SR_note|SR_midLight)|\(\d+\)$/.test(nm)) continue;
    const sg = /m_Sprite: \{fileID: (-?\d+), guid: ([0-9a-f]{32})/.exec(d.text);
    if (!sg || !guidIndex[sg[2]]) continue;
    // a circuit's picture for its variation, and its lights while it has power [decompiled: DirectionalCircuit, CrossCircuit]
    const ways = nm === "SR" && /\n  (?:directionSprites|spriteVariants):\s*\n([\s\S]*?)(?=\n  \w|\n--- |$)/.exec(gt);
    if (ways) {
      const ids = [...(ways[1].split("- sprite:")[variation + 1] ?? "").matchAll(/guid: ([0-9a-f]{32})/g)].map((m) => m[1]);
      if (ids[0]) sg[2] = ids[0];
      row.lit = ids.slice(1).map((g) => {
        const st = fs.readFileSync(guidIndex[g], "utf8"), rc = /m_Rect:\s*\n\s+serializedVersion: \d+\s*\n\s+x: ([\d.]+)\s*\n\s+y: ([\d.]+)\s*\n\s+width: ([\d.]+)\s*\n\s+height: ([\d.]+)/.exec(st);
        return { file: texName(/m_RD:[\s\S]*?texture: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(st)[1]), rect: rc.slice(1).map(Number) };
      });
    }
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
      // a mural's orbs (SR_hole) and notes (SR_note), 8 of each in its renderer lists' order; shown per its melody
      if (muralBit) {
        row.mural ??= { melodies: muralMelodies(t) };
        const k = { hole: "orb", note: "note", light: "lit", midLight: "mid" }[muralBit[1]];
        row.mural[k] ??= { file: texName(tg[1]), rect: rc.slice(1).map(Number), pivot: [Number(pv[1]), Number(pv[2])], at: [] };
        row.mural[k].at[Math.max(0, Number(muralBit[2] || 1) - 1)] = pos2;
        continue;
      }
      row.parts.push({ go: nm, x: pos2[0], y: pos2[1], z: pos2[2], flat: w2.flat, files: [skinTex ?? texName(tg[1])], pivots: [[Number(pv[1]), Number(pv[2])]], rect: rc.slice(1).map(Number), flipX: flipX || undefined });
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
    row.parts.push({ go: nm, x: pos[0], y: pos[1], z: pos[2], flat: w.flat, files: [skinTex ?? path.basename(guidIndex[sg[2]])], pivots: [pivot], flipX: flipX || undefined });
  }
  out.push(row);
}
fs.writeFileSync(path.join(__dirname, "props-extract.json"), JSON.stringify(out, null, 1));
// ---- src/propsData.ts ----
const r5 = (v) => +Number(v).toFixed(5);
const rows = [];
for (const r of out) {
  // two parts showing the same sprite (an animation's parts): keep the standing one (a mural's panels are different
  // rectangles of one atlas: told apart by their rect)
  // effect quads (Square.png: a light glow drawn by a shader in the game) are not art
  r.parts = r.parts.filter((p) => !p.files.some((f) => /^(Square|FlareElements_0|\d+x\d+white_rounded|waypoint_glow)\.png$/i.test(f)));
  const parts = r.parts.filter((p, k) => !r.parts.some((q, j) => j !== k && q.files.join() === p.files.join() && (!/^MelodyListenerMural/.test(r.entity) || String(q.rect) === String(p.rect)) && (q.flat === false && p.flat === true || (j < k && q.flat === p.flat))));
  if (r.entity === "RemoteExplosiveEntity") parts.length = 1; // (its four sides: it faces you)
  if (!parts.length) { console.warn(r.entity, "left out:", r.notes.join("; ") || "no sprites"); continue; }
  const o = { entity: r.entity, id: r.id, variation: r.variation, size: r.size, blocking: r.blocking };
  // [data] health past a million: can't be broken (boulders, shells, dynamos)
  if (r.hp !== undefined && r.hp < 1e6) o.hp = r.hp;
  if (r.loot) o.loot = r.loot;
  if (r.randomVariant) o.randomVariant = true;
  if (r.randomFlip) o.randomFlip = true;
  if (r.elec) o.elec = r.elec;
  if (r.cap) o.cap = r.cap;
  if (r.made) o.made = true;
  if (r.place) o.place = true;
  if (r.self || /^(RemoteExplosive|DynamitePack)Entity$/.test(r.entity)) o.self = true; // [decompiled: ExplosiveSystem: broken without power it's an item again]
  if (r.smash) o.smash = true;
  if (r.over && r.hang === undefined) o.over = r.over;
  if (r.dig) o.dig = true;
  if (r.inv) o.inv = r.inv;
  if (r.lit?.length) o.lit = r.lit;
  if (r.lights) o.lights = r.lights.map(([x, y, z, ...v]) => [r5(x - (r.corner?.[0] ?? 0)), r5(y), r5(z - (r.corner?.[1] ?? 0)), ...v.map(r5)]);
  if (r.hang !== undefined) o.hang = r.hang;
  if (r.door !== undefined) o.door = r.door;
  if (r.emit) o.emit = r.emit.map(([x, z, w, h, ...c]) => [r5(x - (r.corner?.[0] ?? 0)), r5(z - (r.corner?.[1] ?? 0)), r5(w), r5(h), ...c.map(r5)]);
  if (r.corner?.some((v) => v)) o.corner = r.corner;
  const [cox, coz] = r.corner ?? [0, 0]; // positions count from the south-west tile, not the object's own spot
  if (r.mural) o.mural = r.mural;
  o.parts = parts.map((p) => {
    const q = { files: p.files, pivots: p.pivots.map((v) => v.map(r5)), x: r5(p.x - cox), y: r5(p.y), z: r5(p.z - coz) };
    if (p.flat) q.flat = true;
    if (p.emissive) q.emissive = true;
    if (p.frames > 1) q.frames = p.frames;
    if (p.anim) q.anim = p.anim;
    if (p.rect) q.rect = p.rect;
    if (p.flipX) q.flipX = true;
    if (p.unlit) q.unlit = true;
    return q;
  });
  rows.push(o);
}
const ts = `// Generated by tools/extract-props.cjs from the player's own Core Keeper export: file names and
// numbers only [data: each entity's prefab (objectID, variation, prefabTileSize, maxHealth,
// lootTableID, physics layer) and graphical prefab (sprite objects, positions, sprite assets, skins,
// variants)]. Don't edit by hand: change the tool and run it again.
// rect: a rectangle of an atlas texture [x, y from the bottom, width, height] (pixels)
export type GenPart = { files: string[]; pivots: [number, number][]; x: number; y: number; z: number; flat?: boolean; emissive?: boolean; frames?: number; anim?: PropAnim; rect?: [number, number, number, number]; flipX?: boolean; unlit?: boolean };
// a strip that plays by itself: pictures a second, extra frames each is held, whether it starts at a random moment
export type PropAnim = { fps: number; hold?: number[]; rnd?: boolean };
export type GenProp = {
  entity: string; id: number; variation: number; size: [number, number]; blocking: boolean; hp?: number; loot?: number;
  randomVariant?: boolean; randomFlip?: boolean; parts: GenPart[];
  // electricity: source energy, blocks (doesn't pass power on), circuit type (1 delay, 2 logic), connection
  // mode (2 cross, 16 I), output direction (x east, y north), trigger radius
  elec?: { source: number; blocks: boolean; circuit: number; mode: number; dir: [number, number]; radius?: number };
  // a melody mural's orbs and notes [decompiled: MelodyListenerMural.InitializeNotes]: their sprite, its rect and pivot,
  // the 8 renderers' positions, and the melodies it can pick (note numbers)
  mural?: { orb: MuralBit; note: MuralBit; lit?: MuralBit; mid?: MuralBit; melodies: number[][] };
  corner?: [number, number]; // from the tile a room names for it to its south-west tile
  // made: only placed by the player; place: can be put on any floor; self: drops itself when broken; inv: a chest's
  // columns and rows
  // cap: the most damage one hit does
  cap?: number; made?: boolean; place?: boolean; self?: boolean; smash?: boolean; over?: string; dig?: boolean; inv?: [number, number]; // (smash: a kart breaks it too [data: DestructibleObjectAuthoring])
  // its own point lights: x, height, z, range, dimmest, brightest, r, g, b
  lights?: number[][];
  // a circuit's lights while it has power
  lit?: { file: string; rect: [number, number, number, number] }[];
  // hang: on the side of a wall (0 north, 1 east, 2 south, 3 west)
  hang?: number;
  // door: 0 closed, 1 open, 2 closed and 3 open between walls to the north and south
  door?: number;
  // emit: light emitters, [x, z, width, height, r, g, b, how much of the light below it covers] in tiles from the south-west tile's centre
  emit?: number[][];
};
export type MuralBit = { file: string; rect: [number, number, number, number]; pivot: [number, number]; at: [number, number, number][] };
export const GEN_PROPS: GenProp[] = [
${rows.map((o) => "  " + JSON.stringify(o)).join(",\n")},
];
// Glow pictures not named after their own picture
export const PROP_GLOW: Record<string, string> = ${JSON.stringify(Object.fromEntries(Object.entries(glowOf).filter(([f, g]) => g !== f.replace(/\.png$/, "_emissive.png"))))};
`;
fs.writeFileSync(OUT, ts);
console.log(`${out.length} entities read, ${rows.length} written to src/propsData.ts`);
