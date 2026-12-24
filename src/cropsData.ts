// Made by tools/extract-crops.cjs from the game export; names, numbers and file references only.
// a picture: file, pivot x and y (from the bottom left), pictures in its strip, how many a second, its glowing sprite
export type CropPic = [string, number, number, number, number, string?];
export type CropGlow = { em: number[]; light: number[]; unlit?: boolean };
// stages: stage 1-3 and ripe; seedArt: dry and watered; glow: ripe, the usual one and the golden one; spread: [min s, max s, tileset]
export type GenCrop = { seed: string; plant: string; oid: number; crop: string; rare?: string; stages: CropPic[]; seedArt: CropPic[]; gm?: string; gold?: string;
  glow?: [CropGlow, CropGlow]; bottom?: CropPic; spread?: [number, number, number] };
export const GEN_CROPS: GenCrop[] = [
  {"seed":"HeartBerrySeed","plant":"HeartBerryPlantEntity","oid":8002,"crop":"HeartBerry","rare":"HeartBerryRare","stages":[["plant_stage1.png",0.5,0.4375,1,10],["plant_stage2.png",0.5,0.3125,1,10],["plant_stage3.png",0.5625,0.25,1,10],["plant_ripe.png",0.5,0.25,8,10]],"seedArt":[["seedHeartBerry.png",0.5,0.5714286,1,0],["seedHeartBerry_watered.png",0.5,0.5714286,1,0]],"gm":"gm_heartberry.asset","gold":"gm_heartberry_gold.asset"},
  {"seed":"GlowingTulipSeed","plant":"GlowingTulipPlantEntity","oid":8005,"crop":"GlowingTulipFlower","rare":"GlowingTulipFlowerRare","stages":[["plant_glowTulip_stage1.png",0.5,0.4375,1,10],["plant_glowTulip_stage2.png",0.5,0.25,1,10],["plant_glowTulip_stage3.png",0.5,0.25,1,10],["plant_glowTulip_ripe.png",0.5,0.25,8,10]],"seedArt":[["seedGlowTulip.png",0.5,0.5714286,1,0],["seedGlowTulip_watered.png",0.5,0.5714286,1,0]],"gm":"gm_plant_glowTulip.asset","gold":"gm_plant_glowTulip_gold.asset","glow":[{"em":[0,0,0],"light":[0,3.4039,3.4039],"unlit":true},{"em":[0,0,0],"light":[4.4,3.2,0],"unlit":true}]},
  {"seed":"BombPepperSeed","plant":"BombPepperPlantEntity","oid":8008,"crop":"BombPepper","rare":"BombPepperRare","stages":[["plant_bombPepper_stage1.png",0.5,0.4375,1,10],["plant_bombPepper_stage2.png",0.5,0.25,1,10],["plant_bombPepper_stage3.png",0.5625,0.25,1,10],["plant_bombPepper_ripe.png",0.5625,0.1875,8,10]],"seedArt":[["seedBombPepper.png",0.5714286,0.5,1,0],["seedBombPepper_watered.png",0.5714286,0.5,1,0]],"gm":"gm_plant_bombPepper.asset","gold":"gm_plant_bombPepper_gold.asset"},
  {"seed":"CarrockSeed","plant":"CarrockPlantEntity","oid":8011,"crop":"Carrock","rare":"CarrockRare","stages":[["plant_carrock_stage1.png",0.5625,0.375,1,10],["plant_carrock_stage2.png",0.5625,0.3125,1,10],["plant_carrock_stage3.png",0.5625,0.25,1,10],["plant_carrock_ripe.png",0.5714286,0.2857143,8,10]],"seedArt":[["seedCarrock.png",0.5714286,0.5,1,0],["seedCarrock_watered.png",0.5714286,0.5,1,0]],"gm":"gm_plant_carrock.asset","gold":"gm_plant_carrock_gold.asset"},
  {"seed":"PuffungiSeed","plant":"PuffungiPlantEntity","oid":8014,"crop":"Puffungi","rare":"PuffungiRare","stages":[["plant_puffungi_stage1.png",0.5,0.375,1,10],["plant_puffungi_stage2.png",0.5625,0.3125,1,10],["plant_puffungi_stage3.png",0.5,0.25,1,10],["plant_puffungi_ripe.png",0.5,0.25,8,10]],"seedArt":[["seedPuffungi.png",0.5,0.5,1,0],["seedPuffungi_watered.png",0.5,0.5,1,0]],"gm":"gm_plant_puffungi.asset","gold":"gm_plant_puffungi_gold.asset"},
  {"seed":"RootSeed","plant":"RootPlantEntity","oid":8017,"crop":"Wood","stages":[["plant_root_stage1.png",0.42857143,0.2857143,1,10],["plant_root_stage2.png",0.5,0.2,1,10],["plant_root_stage3.png",0.53333336,0.2,1,10],["plant_root_ripe.png",0.5263158,0,8,10]],"seedArt":[["seedRoot.png",0.42857143,0.42857143,1,0],["seedRoot_watered.png",0.42857143,0.42857143,1,0]],"bottom":["plant_root_bottom_.png",0.5263158,1,1,0],"spread":[120,180,0]},
  {"seed":"GrubKapokSeed","plant":"GrubKapokPlantEntity","oid":8019,"crop":"Fiber","stages":[["plant_fiber_stage1.png",0.5,0.4375,1,10],["plant_fiber_stage2.png",0.5,0.375,1,10],["plant_fiber_stage3.png",0.5625,0.25,1,10],["plant_fiber_ripe.png",0.5,0.2857143,8,10]],"seedArt":[["seedFiber.png",0.5,0.5,1,0],["seedFiber_watered.png",0.5,0.5,1,0]],"gm":"gm_plant_fiber.asset","gold":"gm_plant_fiber_gold.asset"},
  {"seed":"CoralRootSeed","plant":"CoralRootPlantEntity","oid":8021,"crop":"CoralWood","stages":[["plant_rootCoral_stage1.png",0.5,0.375,1,10],["plant_rootCoral_stage2.png",0.5,0.2,1,10],["plant_rootCoral_stage3.png",0.5833333,0.26666668,1,10],["plant_rootCoral_ripe.png",0.5,0,8,10]],"seedArt":[["seedCoralRoot.png",0.5,0.5,1,0],["seedCoralRoot_watered.png",0.5,0.5,1,0]],"bottom":["plant_rootCoral_bottom_.png",0.5,1,1,0],"spread":[120,180,10]},
  {"seed":"BloatOatSeed","plant":"BloatOatPlantEntity","oid":8023,"crop":"BloatOat","rare":"BloatOatRare","stages":[["plant_bloatOat_stage1.png",0.5625,0.125,1,10],["plant_bloatOat_stage2.png",0.5625,0.125,1,10],["plant_bloatOat_stage3.png",0.5625,0.125,1,10],["plant_bloatOat_ripe.png",0.5625,0.09375,8,10]],"seedArt":[["seedBloatOat.png",0.5555556,0.5714286,1,0],["seedBloatOat_watered.png",0.5555556,0.5714286,1,0]],"gm":"gm_plant_bloatOat.asset","gold":"gm_plant_bloatOat_gold.asset"},
  {"seed":"PewpayaSeed","plant":"PewpayaPlantEntity","oid":8026,"crop":"Pewpaya","rare":"PewpayaRare","stages":[["plant_pewpaya_stage1.png",0.5,0.20833333,1,10],["plant_pewpaya_stage2.png",0.5,0.083333336,1,10],["plant_pewpaya_stage3.png",0.5,0.083333336,1,10],["plant_pewpaya_ripe.png",0.5,0.0625,8,10]],"seedArt":[["seedPewpaya.png",0.5,0.5714286,1,0],["seedPewpaya_watered.png",0.5,0.5714286,1,0]],"gm":"gm_plant_pewpaya.asset","gold":"gm_plant_pewpaya_gold.asset"},
  {"seed":"PinegrappleSeed","plant":"PinegrapplePlantEntity","oid":8029,"crop":"Pinegrapple","rare":"PinegrappleRare","stages":[["plant_pinegrapple_stage1.png",0.5,0.16666667,1,10],["plant_pinegrapple_stage2.png",0.5,0.16666667,1,10],["plant_pinegrapple_stage3.png",0.5,0.16666667,1,10],["plant_pinegrapple_ripe.png",0.5555556,0.115384616,8,10]],"seedArt":[["seedPinegrapple.png",0.5,0.6666667,1,0],["seedPinegrapple_watered.png",0.5,0.6666667,1,0]],"gm":"gm_plant_pinegrapple.asset","gold":"gm_plant_pinegrapple_gold.asset"},
  {"seed":"GrumpkinSeed","plant":"GrumpkinPlantEntity","oid":8032,"crop":"Grumpkin","rare":"GrumpkinRare","stages":[["plant_grumpkin_stage1.png",0.5,0.375,1,10],["plant_grumpkin_stage2.png",0.5,0.3125,1,10],["plant_grumpkin_stage3.png",0.5,0.25,1,10],["plant_grumpkin_ripe.png",0.5,0.3,8,10]],"seedArt":[["seedGrumpkin.png",0.5,0.5714286,1,0],["seedGrumpkin_watered.png",0.5,0.5714286,1,0]],"gm":"gm_plant_grumpkin.asset","gold":"gm_plant_grumpkin_gold.asset"},
  {"seed":"SunriceSeed","plant":"SunricePlantEntity","oid":8035,"crop":"Sunrice","rare":"SunriceRare","stages":[["plant_sunRice_stage1.png",0.5,0.375,1,10],["plant_sunRice_stage2.png",0.5,0.25,1,10],["plant_sunRice_stage3.png",0.5,0.17391305,1,10,"plant_sunRice_stage3_emissive.png"],["plant_sunRice_ripe.png",0.5,0.10526316,8,10,"plant_sunRice_ripe_emissive.png"]],"seedArt":[["seedSunRice.png",0.4,0.5,1,0],["seedSunRice_watered.png",0.4,0.5,1,0]],"gm":"gm_plant_sunRice.asset","gold":"gm_plant_sunRice_gold.asset","glow":[{"em":[0.8113,0.287,0.287],"light":[7.4039,2.1961,3.0118]},{"em":[1,1,1],"light":[4.4,3.2,0]}]},
  {"seed":"LunacornSeed","plant":"LunacornPlantEntity","oid":8038,"crop":"Lunacorn","rare":"LunacornRare","stages":[["plant_lunacorn_stage1.png",0.5,0.4375,1,10],["plant_lunacorn_stage2.png",0.5,0.25,1,10],["plant_lunacorn_stage3.png",0.5,0.17391305,1,10],["plant_lunacorn_ripe.png",0.5,0.071428575,8,10,"plant_lunacorn_ripe_emissive.png"]],"seedArt":[["seedLunacorn.png",0.5,0.5714286,1,0],["seedLunacorn_watered.png",0.5,0.5714286,1,0]],"gm":"gm_plant_lunacorn.asset","gold":"gm_plant_lunacorn_gold.asset","glow":[{"em":[1.8652,0.712,4],"light":[1.3573,0.9623,4]},{"em":[4,2.6499,0.712],"light":[4.4,3.2,0]}]},
  {"seed":"GleamRootSeed","plant":"GleamRootPlantEntity","oid":8041,"crop":"GleamWood","stages":[["plant_rootGleam_stage1.png",0.5555556,0.33333334,1,10],["plant_rootGleam_stage2.png",0.5,0.22222222,1,10],["plant_rootGleam_stage3.png",0.5,0.2,1,10],["plant_rootGleam_ripe.png",0.5,0,8,10,"plant_rootGleam_ripe_emissive.png"]],"seedArt":[["seedGleamRoot.png",0.5555556,0.44444445,1,0],["seedGleamRoot_watered.png",0.5555556,0.44444445,1,0]],"glow":[{"em":[2.9805,3.912,3.9533],"light":[0.8474,4.0644,4.2371]},{"em":[1.1,0.8,0],"light":[1.1,0.8,0]}],"bottom":["plant_rootGleam_bottom_.png",0.47058824,1,1,0,"plant_rootGleam_bottom__emissive.png"],"spread":[120,180,55]},
];
// what the seed extractor makes of things: [object, least, most (0: the machine's own amount)]
export const GEN_EXTRACT: Record<string, [string, number, number][]> = {
  BloatOat: [["BloatOatSeed",0,0]],
  BloatOatRare: [["BloatOatSeed",2,2],["GoldOre",1,1]],
  BombPepper: [["BombPepperSeed",0,0]],
  BombPepperRare: [["BombPepperSeed",2,2],["GoldOre",1,1]],
  Carrock: [["CarrockSeed",0,0]],
  CarrockRare: [["CarrockSeed",2,2],["GoldOre",1,1]],
  GlowingTulipFlower: [["GlowingTulipSeed",0,0]],
  GlowingTulipFlowerRare: [["GlowingTulipSeed",2,2],["GoldOre",1,1]],
  Grumpkin: [["GrumpkinSeed",0,0]],
  GrumpkinRare: [["GrumpkinSeed",2,2],["GoldOre",1,1]],
  HeartBerry: [["HeartBerrySeed",0,0]],
  HeartBerryRare: [["HeartBerrySeed",2,2],["GoldOre",1,1]],
  Lunacorn: [["LunacornSeed",0,0]],
  LunacornRare: [["LunacornSeed",2,2],["GoldOre",1,1]],
  Pewpaya: [["PewpayaSeed",0,0]],
  PewpayaRare: [["PewpayaSeed",2,2],["GoldOre",1,1]],
  Pinegrapple: [["PinegrappleSeed",0,0]],
  PinegrappleRare: [["PinegrappleSeed",2,2],["GoldOre",1,1]],
  Puffungi: [["PuffungiSeed",0,0]],
  PuffungiRare: [["PuffungiSeed",2,2],["GoldOre",1,1]],
  Sunrice: [["SunriceSeed",0,0]],
  SunriceRare: [["SunriceSeed",2,2],["GoldOre",1,1]],
};
