// Reads which picture each timed effect has under the health bar from your own Core Keeper export and writes
// src/conditionData.ts (names and numbers only; no game files are copied). Usage:
//   node tools/extract-conditions.cjs <path to ExportedProject/Assets> <path to Decompiled>
const fs = require("fs"), path = require("path");
const A = process.argv[2], D = process.argv[3];
if (!A || !D) { console.error("usage: node tools/extract-conditions.cjs <ExportedProject/Assets> <Decompiled>"); process.exit(1); }
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r/g, "");
const names = {};
let next = 0;
for (const m of read(path.join(D, "Pug.Base/ConditionID.cs")).matchAll(/^\s+(\w+)(?: = (\d+))?,?\s*$/gm)) { if (m[2] !== undefined) next = +m[2]; names[next++] = m[1]; }
// the pictures' places in buff_debuff_icons.png, counted from the top
const HEIGHT = 56, rects = {};
for (const f of fs.readdirSync(path.join(A, "Sprite"))) {
  if (!/^buff_debuff_icons.*\.asset$/.test(f)) continue;
  const [, x, y, , h] = read(path.join(A, "Sprite", f)).match(/m_Rect:[\s\S]*?x: ([\d.]+)\s+y: ([\d.]+)\s+width: ([\d.]+)\s+height: ([\d.]+)/).map(Number);
  rects[read(path.join(A, "Sprite", f + ".meta")).match(/guid: (\w+)/)[1]] = [x, HEIGHT - y - h];
}
const rows = [], bit = (b, k) => (new RegExp(`\\b${k}: 1`).test(b) ? 1 : 0);
for (const b of read(path.join(A, "Resources/ConditionsTable.asset")).split(/\n    - Id: /).slice(1)) {
  const id = +b.match(/^\d+/)[0], r = rects[b.match(/icon: \{fileID: \d+, guid: (\w+)/)?.[1]];
  if (r && names[id]) rows.push(`  ${names[id]}: [${id}, ${r[0]}, ${r[1]}, ${bit(b, "isNegative")}, ${bit(b, "showDecimal")}, ${bit(b, "skipShowingSignInfrontOfValue")}],`);
}
fs.writeFileSync(path.join(__dirname, "../src/conditionData.ts"), `// Written by tools/extract-conditions.cjs from ConditionsTable.asset. Don't edit by hand.
// name: [the game's number, x and y of its 14x14 picture in buff_debuff_icons.png, 1 for a bad one, 1 when counted in tenths, 1 when written without a sign]
export const CONDITIONS: Record<string, [number, number, number, number, number, number]> = {
${rows.join("\n")}
};
`);
console.log(rows.length, "conditions");
