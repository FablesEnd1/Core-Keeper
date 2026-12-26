// The colours of the game's map: for each tileset, by tile type (33 pit, 35 wall, 46 ground, 64 floor, 65 bridge, 67 rug, 74 great wall,
// 126 water, 129 ore, 131 big root, 132 ground slime, 134 chrysalis) [data: Resources/TileTypeColorTable.asset]
// node tools/extract-map.cjs <Assets>
const fs = require("fs"), path = require("path");
const t = fs.readFileSync(path.join(process.argv[2], "Resources", "TileTypeColorTable.asset"), "utf8");
const out = {};
for (const b of t.split(/\n  - (?=pugMapTileset)/).slice(1)) {
  const c = (out[/pugMapTileset: (\d+)/.exec(b)[1]] = {});
  for (const m of b.matchAll(/tileType: (\d+)\s+color:\s+serializedVersion: 2\s+rgba: (\d+)/g)) {
    const v = Number(m[2]);
    if (v >>> 24) c[m[1]] = ((v & 255) << 16) | (((v >>> 8) & 255) << 8) | ((v >>> 16) & 255);
  }
}
const body = Object.entries(out).map(([s, c]) => `  ${s}: { ${Object.entries(c).map(([k, v]) => `${k}: 0x${v.toString(16).padStart(6, "0")}`).join(", ")} },`).join("\n");
fs.writeFileSync(path.join(__dirname, "..", "src", "mapColors.ts"), `// Made by tools/extract-map.cjs: the map's colours by tileset and tile type [data: TileTypeColorTable]\nexport const MAP_COLORS: Record<number, Record<number, number>> = {\n${body}\n};\n`);
console.log(Object.keys(out).length, "tilesets");