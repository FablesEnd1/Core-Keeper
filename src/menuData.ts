import { MENU_SPRITES, MENU_TERMS } from "./menuLayout";
import { SEASON_LOGO } from "./season";

for (const { logo: [l, h], icon: [i, w, ih, px, py] } of Object.values(SEASON_LOGO)) {
  MENU_SPRITES[l] = { tex: `${l}.png`, r: [0, 0, 165, h], pv: [0.5, 0.5] };
  MENU_SPRITES[i] = { tex: `${i}.png`, r: [0, 0, w, ih], pv: [px, py] };
}

// ---------- Menu data the generated menuLayout.ts doesn't have ----------

// The world icons in the game's order: [sheet, x, y] of a 16x16 sprite, y from the sheet's bottom
// [data: Scriptable Objects/WorldInfoTable.asset worldIcons; Sprite/*.asset rects]
const L = "lootsprites_0.png", W = "wall_loot_0.png", F = "food_lootsprites.png", A = "sactx-0-512x512-Uncompressed-LootSprites-Armor";
const ICONS: [string, number, number][] = [
  [L, 144, 176], [L, 32, 208], [L, 256, 176], [L, 176, 208], [L, 320, 112], [L, 64, 208], [L, 96, 208], [W, 16, 96], [W, 48, 96], [W, 16, 80],
  [W, 0, 32], [W, 48, 48], [W, 160, 16], [F, 16, 80], [F, 0, 16], [L, 288, 176], [L, 752, 192], [L, 16, 176], [L, 304, 176], [L, 256, 144],
  [L, 816, 208], [L, 784, 208], [L, 176, 16], [L, 208, 16], [L, 96, 80], [W, 0, 48], [L, 832, 176], [L, 784, 176], [A, 468, 144], [A, 36, 234],
  [A, 360, 18], [F, 32, 16], [W, 176, 0], [L, 304, 16], [W, 112, 64], ["paintings.png", 16, 0], [W, 112, 32], [W, 48, 0], [A, 180, 270], [A, 252, 72],
];
export const WORLD_ICONS = ICONS.map(([tex, x, y], i) => {
  const name = `worldIcon${i}`;
  MENU_SPRITES[name] = { tex, r: [x, y, 16, 16], pv: [0.5, 0.5] };
  return name;
});

// Each background's starting skill and items, in MENU_ROLES order [data: RolePerksTable.asset, by
// ObjectID: SmallLantern 8302, FoodRation 9602, CopperMiningPick 3, CopperSword 8900, ...]
export const ROLE_PERKS: { skill?: string; items: [string, number][] }[] = [
  { skill: "running", items: [["SmallLantern", 1], ["FoodRation", 3]] },
  { skill: "mining", items: [["CopperMiningPick", 1], ["FoodRation", 3]] },
  { skill: "melee", items: [["CopperSword", 1], ["FoodRation", 3]] },
  { skill: "cooking", items: [["CookingPot", 1], ["Mushroom", 8]] },
  { skill: "gardening", items: [["CopperHoe", 1], ["WaterCan", 1]] },
  { skill: "fishing", items: [["TinFishingRod", 1], ["FoodRation", 3]] },
  { skill: "range", items: [["WoodBow", 1], ["FoodRation", 3]] },
  { skill: "magic", items: [["BasicStaff", 1], ["FoodRation", 3]] },
  { skill: "summoning", items: [["BasicScepter", 1], ["TomeOfRange", 1]] },
  { skill: "explosives", items: [["SmallBomb", 10], ["Grenade", 10]] },
  { items: [] },
];

// The content bundles a player can pick, in the game's order [data: ContentBundleDataBlock assets with
// canBeActivatedByPlayer, by createdForVersion then displayOrder; decompiled: WorldContentMenu.GetMissingBundles].
// All are in new worlds by default (automaticallyAddedToNewWorlds) and none needs another.
export const CONTENT_BUNDLES: { id: string; title: string; desc: string }[] = [
  { id: "GiantCicadaBossDungeon", title: "Queen of the Burrowed Sands", desc: "A palace has risen among the dunes... but what remains beneath?" },
  { id: "NatureBiomeCicadas", title: "The Queen's Offspring", desc: "The Queen's influence extends into nearby areas as well." },
  { id: "GuaranteedOases", title: "Guaranteed Oases", desc: "Is it a mirage, or are there really oases up ahead?" },
  { id: "AbioticFactor", title: "Abiotic Factor Collab", desc: "A fragment of a research facility has appeared through an extradimensional rift!" },
  { id: "BiomeStatues", title: "Titan Shrines", desc: "Mystical monuments capable of calling upon titans have surfaced!" },
  { id: "MossBiomeDungeons", title: "Guaranteed Bryobasks", desc: "Insular dens of the evergreen and ever-prehistoric have been unearthed!" },
  { id: "LegendaryScepterDungeon", title: "Chamber of the Veil Crux", desc: "A foreboding pentagram of altars has surfaced!" },
  { id: "DaveTheDiver", title: "Dave the Diver Collab", desc: "A seafood restaurant has ended up in the marine underground!" },
];

// Character types [data: CharacterTypeSelectionMenu typeColors; SaveSlot hardcoreColor / casualColor]
export const TYPE_TERM = { standard: "Menu/Standard", hardcore: "Menu/Hardcore", casual: "Menu/Casual" } as const;
export const TYPE_COLOR = { standard: [1, 1, 1, 1], hardcore: [1, 0.3044, 0.2123, 1], casual: [0.0706, 0.8588, 0.2706, 1] };
export const TYPE_SLOT_COLOR = { standard: [1, 1, 1, 1], hardcore: [1, 0.1294, 0.1294, 1], casual: [0.0706, 0.8588, 0.2706, 1] };

// [data: Resources/I2Languages.asset]
Object.assign(MENU_TERMS, {
  "Menu/HardcoreDesc": "Hardcore characters are permanently lost when they die and cannot be revived.",
  "Menu/CasualDesc": "Casual characters keep their inventory on death and enjoy a more forgiving experience with adjusted hunger, parries, and potion cooldowns.",
  "Menu/ClassicWorldFormat": "{0} - Classic world",
  "Menu/WorldSettingsContentTabTitle": "Content",
  on: "On", off: "Off",
});
