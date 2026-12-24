// Minimal parser for Unity's YAML (prefabs, .asset, .mat): turns each "--- !u!<type> &<id>" document
// into { type, id, data } with nested plain objects/arrays. Handles block maps, "- " lists, flow maps
// ({x: 0, y: 1}), flow lists ([]) and plain scalars (numbers become numbers). Not a general YAML parser.
const fs = require("fs");

function scalar(s) {
  s = s.trim();
  if (s === "") return null;
  if (s.startsWith("{")) return flow(s);
  if (s === "[]") return [];
  if (s.startsWith("[")) return s.slice(1, -1).split(",").map((x) => scalar(x));
  if (/^-?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return +s;
  if (s.startsWith("'") && s.endsWith("'")) return s.slice(1, -1).replace(/''/g, "'");
  if (s.startsWith('"') && s.endsWith('"')) return s.slice(1, -1);
  return s;
}
function flow(s) {
  const out = {};
  const body = s.trim().slice(1, -1);
  let depth = 0, cur = "";
  const parts = [];
  for (const ch of body) {
    if (ch === "{" || ch === "[") depth++;
    if (ch === "}" || ch === "]") depth--;
    if (ch === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  for (const p of parts) { const i = p.indexOf(":"); out[p.slice(0, i).trim()] = scalar(p.slice(i + 1)); }
  return out;
}

// lines: [{ind, text}] ; parse a block starting at index i with indentation ind
function block(lines, i, ind) {
  if (i >= lines.length) return [null, i];
  if (lines[i].text.startsWith("- ") && lines[i].ind === ind) {
    const arr = [];
    while (i < lines.length && lines[i].ind === ind && lines[i].text.startsWith("- ")) {
      const rest = lines[i].text.slice(2);
      if (/^[\w.]+:( |$)/.test(rest) && !rest.startsWith("{")) {
        // a map item: re-indent its first line by 2 and parse as a map
        lines[i] = { ind: ind + 2, text: rest };
        const [m, j] = map(lines, i, ind + 2);
        arr.push(m); i = j;
      } else { arr.push(scalar(rest)); i++; }
    }
    return [arr, i];
  }
  return map(lines, i, ind);
}
function map(lines, i, ind) {
  const obj = {};
  while (i < lines.length && lines[i].ind === ind && !lines[i].text.startsWith("- ")) {
    const t = lines[i].text, c = t.indexOf(":");
    const key = t.slice(0, c), rest = t.slice(c + 1);
    i++;
    if (rest.trim() !== "") { obj[key] = scalar(rest); continue; }
    if (i < lines.length && (lines[i].ind > ind || (lines[i].ind === ind && lines[i].text.startsWith("- ")))) {
      const [v, j] = block(lines, i, lines[i].ind);
      obj[key] = v; i = j;
    } else obj[key] = null;
  }
  return [obj, i];
}

function parseDocs(text) {
  const docs = [];
  for (const d of text.split(/\n--- !u!/)) {
    const m = /^(\d+) &(-?\d+)/.exec(d);
    if (!m) continue;
    const lines = d.split("\n").slice(1).filter((l) => l.trim() && !l.trim().startsWith("#"))
      .map((l) => ({ ind: l.length - l.trimStart().length, text: l.trim() }));
    const [data] = block(lines, 0, 0);
    const root = data && Object.keys(data)[0];
    docs.push({ type: +m[1], id: m[2], data: root ? data[root] : {}, kind: root });
  }
  return docs;
}
const parseFile = (f) => parseDocs(fs.readFileSync(f, "utf8"));
module.exports = { parseDocs, parseFile };
