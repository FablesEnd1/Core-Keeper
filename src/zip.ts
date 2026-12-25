// ---------- Reading game files straight out of zips ----------
// Phones often can't pick a folder, or unpack thousands of files badly, so a zip can be picked as it is. Only the list at its end is
// read at first; each file is unpacked when it is wanted.
export type Picked = { name: string; size: number; arrayBuffer(): Promise<ArrayBuffer> };

export async function openZip(file: Blob): Promise<Picked[]> {
  const tail = Math.min(file.size, 65557), end = new DataView(await file.slice(file.size - tail).arrayBuffer());
  let e = tail - 22; while (e >= 0 && end.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("not a whole zip");
  const count = end.getUint16(e + 10, true), size = end.getUint32(e + 12, true), start = end.getUint32(e + 16, true);
  if (count === 0xffff || start === 0xffffffff) throw new Error("the zip is too big to read here");
  const list = new DataView(await file.slice(start, start + size).arrayBuffer()), text = new TextDecoder(), out: Picked[] = [];
  for (let at = 0, i = 0; i < count; i++) {
    if (at + 46 > list.byteLength || list.getUint32(at, true) !== 0x02014b50) throw new Error("not a whole zip");
    const flags = list.getUint16(at + 8, true), how = list.getUint16(at + 10, true), packed = list.getUint32(at + 20, true), full = list.getUint32(at + 24, true), n = list.getUint16(at + 28, true), from = list.getUint32(at + 42, true);
    const path = text.decode(new Uint8Array(list.buffer, at + 46, n)); at += 46 + n + list.getUint16(at + 30, true) + list.getUint16(at + 32, true);
    const name = path.split(/[\\/]/).pop()!;
    if (!name || path.startsWith("__MACOSX")) continue;
    out.push({ name, size: full, arrayBuffer: async () => {
      if (flags & 1) throw new Error("the zip has a password");
      const head = new DataView(await file.slice(from, from + 30).arrayBuffer()), at0 = from + 30 + head.getUint16(26, true) + head.getUint16(28, true), body = file.slice(at0, at0 + packed);
      if (how !== 0 && how !== 8) throw new Error("a kind of zip that can't be read here");
      const data = how ? await new Response(body.stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer() : await body.arrayBuffer();
      if (data.byteLength !== full) throw new Error(`${name} is damaged`);
      return data;
    } });
  }
  return out;
}
// what was picked, with every zip among it opened up; bad: the zips that couldn't be read
export async function unpacked(files: File[]): Promise<{ all: Picked[]; bad: string[] }> {
  const all: Picked[] = [], bad: string[] = [];
  for (const f of files) {
    if (!/\.zip$/i.test(f.name) && !/zip/.test(f.type)) { all.push(f); continue; }
    try { for (const p of await openZip(f)) all.push(p); } catch (err) { console.warn("Could not open", f.name, err); bad.push(f.name); }
  }
  return { all, bad };
}
