// Reads what kind of food each cooking ingredient is (plant, fish or meat) from your own Core Keeper export and writes
// src/ingredientData.ts (names only; no game files are copied). Run it after extract-food.cjs. Usage:
//   node tools/extract-ingredients.cjs <path to ExportedProject/Assets>
const fs = require("fs"), path = require("path");
const A = process.argv[2];
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-ingredients.cjs <ExportedProject/Assets>"); process.exit(1); }
const names = [...fs.readFileSync(path.join(__dirname, "../src/foodData.ts"), "utf8").split("FOOD_ROWS")[1].split("\n];")[0].matchAll(/^\["(\w+)",\d+,"/gm)].map((m) => m[1]);
const kinds = { 1: [], 2: [], 3: [] }, missing = [];
for (const n of names) {
  const f = path.join(A, "GameObject", `${n.replace("TulipFlower", "Tulip")}Entity.prefab`), k = fs.existsSync(f) && /ingredientType: (\d)/.exec(fs.readFileSync(f, "utf8"))?.[1];
  if (kinds[k]) kinds[k].push(n); else missing.push(n);
}
fs.writeFileSync(path.join(__dirname, "../src/ingredientData.ts"), `// Written by tools/extract-ingredients.cjs from the game's own files: don't edit by hand. [data]
export const PLANTS_EATEN = ${JSON.stringify(kinds[1])};
export const FISH_EATEN = ${JSON.stringify(kinds[2])};
export const MEATS_EATEN = ${JSON.stringify(kinds[3])};
`);
console.log(names.length, "ingredients:", kinds[1].length, "plants,", kinds[2].length, "fish,", kinds[3].length, "meats; no kind:", missing.join());
