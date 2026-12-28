const fs = require("fs");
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
module.exports = readPng;
