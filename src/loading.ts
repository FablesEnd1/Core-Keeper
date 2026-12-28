// The page that asks for the game files and shows how far they are, and the hourglass while a world loads.
// The page comes before any game file is there, so all of its art is drawn here by hand; nothing of it is from the game.
import { GAME_SUBTITLE, GAME_TITLE } from "./config";

// ---------- Lettering: 5 x 7 dots, a row per number ----------
const DOTS: Record<string, string> = {
  A: "0E11111F111111", B: "1E11111E11111E", C: "0E11101010110E", D: "1E11111111111E", E: "1F10101E10101F", F: "1F10101E101010", G: "0E11101711110F",
  H: "1111111F111111", I: "0E04040404040E", J: "0702020202120C", K: "11121418141211", L: "1010101010101F", M: "111B1515111111", N: "11191513111111",
  O: "0E11111111110E", P: "1E11111E101010", Q: "0E11111115120D", R: "1E11111E141211", S: "0F10100E01011E", T: "1F040404040404", U: "1111111111110E",
  V: "11111111110A04", W: "111111151B1B11", X: "11110A040A1111", Y: "11110A04040404", Z: "1F01020408101F",
  0: "0E11131519110E", 1: "040C040404040E", 2: "0E11010608101F", 3: "1E01010E01011E", 4: "02060A121F0202", 5: "1F101E0101110E", 6: "0608101E11110E",
  7: "1F010204080808", 8: "0E11110E11110E", 9: "0E11110F01020C", "%": "18190204081303", ".": "00000000000C0C", "-": "0000001F000000", "/": "01010204081010",
};
export const dotsOf = (ch: string): number[] => (DOTS[ch] ?? "").match(/../g)?.map((h) => parseInt(h, 16)) ?? [];
function lettering(text: string, k: number, top: string, low: string, edge: string): HTMLCanvasElement {
  const c = document.createElement("canvas"), up = text.toUpperCase();
  c.width = up.length * 6 + 1; c.height = 10;
  c.style.cssText = `width:${c.width * k}px;max-width:100%;image-rendering:pixelated;display:block`;
  c.setAttribute("role", "img"); c.setAttribute("aria-label", text);
  const g = c.getContext("2d")!;
  const put = (dx: number, dy: number, paint: (row: number) => string) => [...up].forEach((ch, i) => dotsOf(ch).forEach((bits, y) => { for (let x = 0; x < 5; x++) if (bits & (16 >> x)) { g.fillStyle = paint(y); g.fillRect(1 + i * 6 + x + dx, 1 + y + dy, 1, 1); } }));
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2], [1, 1], [-1, 1]]) put(dx, dy, () => edge);
  put(0, 0, (y) => (y < 3 ? top : low));
  return c;
}

// ---------- The cave behind it ----------
const CELL = 16;
const noise = (x: number, y: number, s = 0) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
type Cave = { still: HTMLCanvasElement; torches: [number, number][]; core: [number, number] };
function digCave(w: number, h: number): Cave {
  const still = document.createElement("canvas"); still.width = w; still.height = h;
  const g = still.getContext("2d")!, cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL), mx = cols / 2, my = rows / 2;
  const open = (x: number, y: number) => ((x + 0.5 - mx) / (mx - 1.6)) ** 2 + ((y + 0.5 - my - 0.6) / (my - 1.4)) ** 2 < 0.94 + noise(x, y) * 0.16;
  const box = (c: string, x: number, y: number, a: number, b: number) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
  const torches: [number, number][] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const X = x * CELL, Y = y * CELL;
    if (open(x, y)) {
      box(noise(x, y, 1) < 0.5 ? "#4a3527" : "#463225", X, Y, CELL, CELL);
      for (let i = 0; i < 5; i++) box(noise(x, y, 10 + i) < 0.5 ? "#3b291e" : "#5a4231", X + Math.floor(noise(x, y, 20 + i) * 14), Y + Math.floor(noise(x, y, 30 + i) * 15), 1 + (i & 1), 1);
      if (noise(x, y, 2) < 0.07) { box("#6e5a48", X + 5, Y + 8, 4, 3); box("#8a745d", X + 5, Y + 8, 3, 1); box("#2e2018", X + 5, Y + 11, 4, 1); }
      if (noise(x, y, 3) < 0.05) { box("#cbb9a0", X + 8, Y + 8, 2, 4); box("#b5432f", X + 6, Y + 5, 6, 3); box("#e07a55", X + 7, Y + 5, 2, 1); } // a mushroom
      if (!open(x, y - 1)) box("rgba(0,0,0,.38)", X, Y, CELL, 5);
    } else if (open(x, y + 1)) { // the front of a wall, in rough blocks
      box("#2a1b14", X, Y, CELL, CELL);
      for (const [a, b, n, m] of [[0, 1, 9, 6], [10, 1, 6, 6], [0, 8, 5, 6], [6, 8, 10, 6]]) { box("#7a5338", X + a, Y + b, n, m); box("#a0714b", X + a, Y + b, n, 1); box("#583a28", X + a, Y + b + m - 1, n, 1); }
      if (noise(x, y, 4) < 0.2) for (const [a, b] of [[3, 3], [11, 4], [8, 10]]) { box("#e08a3c", X + a, Y + b, 2, 2); box("#ffd08a", X + a, Y + b, 1, 1); } // ore
      if (x % 7 === 3 && y < rows / 2 && Math.abs(X + 8 - w / 2) > 40) torches.push([X + 8, Y + 9]);
    } else {
      box("#1b1310", X, Y, CELL, CELL);
      if (noise(x, y, 5) < 0.4) box("#241915", X + Math.floor(noise(x, y, 6) * 10), Y + Math.floor(noise(x, y, 7) * 12), 4, 2);
      if (open(x, y - 1)) box("#5d402d", X, Y, CELL, 2);
      if (open(x - 1, y)) box("#4a3324", X, Y, 2, CELL);
      if (open(x + 1, y)) box("#4a3324", X + CELL - 2, Y, 2, CELL);
    }
  }
  // four more stand on the floor lower down
  for (const [a, b] of [[0.13, 0.66], [0.87, 0.66], [0.3, 0.87], [0.7, 0.87]]) torches.push([Math.round(w * a), Math.round(h * b)]);
  return { still, torches, core: [Math.round(w / 2), Math.round(CELL * 2.6)] };
}
function drawCave(g: CanvasRenderingContext2D, dark: CanvasRenderingContext2D, cave: Cave, t: number) {
  const { width: w, height: h } = g.canvas, lights: [number, number, number, string][] = [];
  g.drawImage(cave.still, 0, 0);
  const box = (c: string, x: number, y: number, a: number, b: number) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
  cave.torches.forEach(([x, y], i) => {
    const f = Math.floor(t * 9 + i * 1.7) % 3;
    box("#5b3a22", x - 1, y, 2, 6); box("#e2571e", x - 2, y - 4, 4, 4); box("#ffb13b", x - 1 - (f === 1 ? 1 : 0), y - 5 - (f === 2 ? 1 : 0), 2 + (f & 1), 4); box("#fff0b0", x - 1, y - 2, 2, 2);
    lights.push([x, y, 74 + Math.sin(t * 7 + i * 2) * 3, "255,196,120"]);
  });
  // a crystal of our own at the top, breathing
  const [cx, cy0] = cave.core, cy = cy0 + Math.round(Math.sin(t * 1.4) * 2), p = 0.5 + 0.5 * Math.sin(t * 2.1);
  for (let y = -13; y <= 13; y++) { const r = Math.round((13 - Math.abs(y)) * 0.62); box("#0f4a63", cx - r - 1, cy + y, r * 2 + 2, 1); box("#2ba9c9", cx - r, cy + y, r, 1); box("#6be2ee", cx, cy + y, r, 1); }
  for (let y = -7; y <= 7; y++) { const r = Math.round((7 - Math.abs(y)) * 0.5); box(p > 0.5 ? "#f2ffff" : "#c9fbff", cx - r, cy + y, r * 2, 1); }
  lights.push([cx, cy, 96 + p * 10, "150,235,255"]);
  for (let i = 0; i < 26; i++) { // dust
    const x = (noise(i, 1) * w + Math.sin(t * 0.3 + i) * 9 + w) % w, y = (noise(i, 2) * h - t * (2 + noise(i, 3) * 4)) % h;
    box(`rgba(255,226,170,${0.15 + 0.35 * Math.abs(Math.sin(t + i))})`, Math.round(x), Math.round((y + h) % h), 1, 1);
  }
  // the dark, with holes where there is light
  dark.globalCompositeOperation = "source-over"; dark.clearRect(0, 0, w, h); dark.fillStyle = "rgba(6,4,8,.86)"; dark.fillRect(0, 0, w, h);
  dark.globalCompositeOperation = "destination-out";
  for (const [x, y, r] of lights) { const q = dark.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, "rgba(0,0,0,.95)"); q.addColorStop(0.5, "rgba(0,0,0,.5)"); q.addColorStop(1, "rgba(0,0,0,0)"); dark.fillStyle = q; dark.fillRect(x - r, y - r, r * 2, r * 2); }
  g.drawImage(dark.canvas, 0, 0);
  g.globalCompositeOperation = "lighter";
  for (const [x, y, r, c] of lights) { const q = g.createRadialGradient(x, y, 0, x, y, r * 0.7); q.addColorStop(0, `rgba(${c},.2)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.globalCompositeOperation = "source-over";
}

// ---------- The page ----------
export type FilePage = {
  ask(picked: (files: File[]) => void): void; // shows the button
  note(text: string, bad?: boolean): void;
  bar(label: string, part?: number, detail?: string): void; // without a part: busy, nobody knows how long
  close(): void;
};
const CSS = `
.ckp{position:fixed;inset:0;z-index:60;background:#060408;color:#eadfca;font:15px/1.55 ui-monospace,Consolas,Menlo,monospace;transition:opacity .45s;overflow:auto}
.ckp>canvas{position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated}
.ckp main{position:relative;min-height:100%;box-sizing:border-box;padding:23vh 16px 24px;display:flex;flex-direction:column;align-items:center;gap:12px}
.ckp section{box-sizing:border-box;width:min(580px,100%);margin-top:18px;padding:22px 26px 24px;background:#241812;border:4px solid #0d0806;
 box-shadow:inset 0 0 0 4px #9a6a3f,inset 0 0 0 8px #4a2f1e,0 0 0 4px #5d3d27,0 0 0 8px #0d0806,0 18px 0 -2px rgba(0,0,0,.45);text-align:center}
.ckp p{margin:0 0 12px}.ckp b{color:#ffcf7a;font-weight:600}.ckp small{display:block;color:#b8a68c;font-size:13px}
.ckp button{margin:6px 0 16px;padding:13px 22px 15px;border:4px solid #0d0806;background:#c9742c;box-shadow:inset 0 4px 0 #f2ab5a,inset 0 -5px 0 #8a4517;cursor:pointer}
.ckp button:hover{background:#dd8536}.ckp button:active{box-shadow:inset 0 4px 0 #8a4517;transform:translateY(2px)}
.ckp button:focus-visible{outline:4px solid #7fe7f2;outline-offset:3px}
.ckp .n{margin:14px 0 0;color:#eadfca;overflow-wrap:anywhere}.ckp .n.bad{color:#ffb35c}.ckp .n:empty{display:none}
.ckp .l{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:26px;text-align:left}
.ckp .t{position:relative;height:22px;border:4px solid #0d0806;background:#120b08;box-shadow:inset 0 0 0 2px #3d281b}
.ckp .f{height:100%;width:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,.2) 0 2px,transparent 2px 12px),linear-gradient(#a6f4fa 0 25%,#3fc3dc 25% 70%,#1b7f9d 70%)}
.ckp .s{position:absolute;bottom:20px;width:28px;height:20px;margin-left:-14px;animation:ckhop .55s infinite}
.ckp .busy .f{width:22%!important;animation:cksweep 1.5s infinite alternate ease-in-out}.ckp .busy .s{animation:ckhop .55s infinite,ckslide 1.5s infinite alternate ease-in-out}
.ckp [hidden]{display:none!important}
@keyframes ckhop{0%,100%{transform:scale(1.15,.8);transform-origin:bottom}45%{transform:translateY(-11px) scale(.92,1.1)}}
@keyframes cksweep{from{margin-left:0}to{margin-left:78%}}@keyframes ckslide{from{left:11%}to{left:89%}}
@media (max-height:500px){.ckp main{padding:18px 16px 16px;gap:6px;justify-content:center}.ckp section{margin-top:10px;padding:16px 22px}.ckp button{margin:4px 0 8px;padding:9px 18px 11px}.ckp .l{margin-bottom:22px}}
@media (prefers-reduced-motion:reduce){.ckp .s,.ckp .busy .f,.ckp .busy .s{animation:none}}`;
function slime(): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = 14; c.height = 10; c.className = "s"; c.style.imageRendering = "pixelated";
  const g = c.getContext("2d")!, box = (q: string, x: number, y: number, a: number, b: number) => { g.fillStyle = q; g.fillRect(x, y, a, b); };
  box("#7a2f0c", 3, 0, 8, 10); box("#7a2f0c", 1, 2, 12, 8); box("#7a2f0c", 0, 5, 14, 5); box("#e8792a", 3, 1, 8, 8); box("#e8792a", 1, 5, 12, 4); box("#ffb45e", 4, 1, 5, 2); box("#2b0f05", 4, 5, 2, 2); box("#2b0f05", 9, 5, 2, 2);
  return c;
}
export function filePage(): FilePage {
  const root = document.createElement("div"); root.className = "ckp";
  root.innerHTML = `<style>${CSS}</style><canvas aria-hidden="true"></canvas><main><section>
    <div class="q" hidden><p>Pick the <b>Assets</b> folder you exported from your own copy of the game. It is the one that holds <b>Texture2D</b> and <b>AudioClip</b>.</p>
      <button type="button" class="z"></button> <button type="button" class="d"></button><small>A zip can be picked as it is, without unpacking it. If you have several, pick them all at once, or one after the other. Your browser may call this an upload, but nothing leaves this device: the files are only read here and kept for next time.</small></div>
    <div class="b" hidden><div class="l"><span></span><span></span></div><div class="t" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="f"></div></div></div>
    <p class="n" role="status"></p></section></main>`;
  document.body.style.margin = "0"; document.body.style.background = "#060408";
  document.body.appendChild(root);
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const q = $(".q"), b = $(".b"), track = $(".t"), fill = $(".f"), note = $(".n"), [label, side] = Array.from(root.querySelectorAll<HTMLElement>(".l span")), hopper = track.appendChild(slime());
  const big = innerWidth < 560 || innerHeight < 500 ? 4 : 7; // (a phone, either way up)
  $("main").prepend(lettering(GAME_TITLE, big, "#ffe9b0", "#f0a040", "#3a1c0c"), lettering(GAME_SUBTITLE, big > 4 ? 3 : 2, "#c9fbff", "#5cd0e2", "#0c2d3a"));
  const button = $<HTMLButtonElement>(".d"), zips = $<HTMLButtonElement>(".z");
  button.appendChild(lettering("Choose folder", 3, "#fff6df", "#ffe2ad", "#5a2a0c")); zips.appendChild(lettering("Choose zips", 3, "#fff6df", "#ffe2ad", "#5a2a0c"));
  if (!matchMedia("(pointer:coarse)").matches) zips.before(button, " "); // a phone's first choice is a zip, a computer's a folder

  const cv = $<HTMLCanvasElement>("canvas"), g = cv.getContext("2d")!, dark = document.createElement("canvas").getContext("2d")!;
  let cave!: Cave, on = true, last = -1;
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const fit = () => { const k = Math.max(2, Math.round(innerHeight / 270)); cv.width = dark.canvas.width = Math.ceil(innerWidth / k); cv.height = dark.canvas.height = Math.ceil(innerHeight / k); cave = digCave(cv.width, cv.height); last = -1; };
  fit(); addEventListener("resize", fit);
  const frame = (ms: number) => { if (!on) return; const t = ms / 1000; if (last < 0 || (!still && t - last > 0.05)) { last = t; drawCave(g, dark, cave, still ? 0 : t); } requestAnimationFrame(frame); };
  drawCave(g, dark, cave, 0); requestAnimationFrame(frame);

  const chooser = (folder: boolean) => { const i = document.createElement("input"); i.type = "file"; i.multiple = true; if (folder) (i as any).webkitdirectory = true; i.hidden = true; root.appendChild(i); return i; };
  const input = chooser(true), loose = chooser(false); // (loose takes any file: phones often don't know a zip when they see one)
  let picked: ((files: File[]) => void) | null = null, shown = "";
  const say = (text: string, bad = false) => { note.textContent = text; note.classList.toggle("bad", bad); };
  // (the browser lists the whole folder before it tells the page anything)
  button.addEventListener("click", () => { say("Waiting for your browser to list the folder. A full export can take a minute."); input.click(); });
  zips.addEventListener("click", () => { say(""); loose.click(); });
  for (const i of [input, loose]) {
    i.addEventListener("cancel", () => say(""));
    i.addEventListener("change", () => { const files = Array.from(i.files ?? []); i.value = ""; say(""); picked?.(files); });
  }
  return {
    ask(f) { picked = f; q.hidden = false; b.hidden = true; $<HTMLButtonElement>("button").focus({ preventScroll: true }); },
    note: say,
    bar(text, part, detail = "") {
      q.hidden = true; b.hidden = false; b.classList.toggle("busy", part === undefined);
      const n = part === undefined ? "" : `${Math.floor(Math.max(0, Math.min(1, part)) * 100)}%`;
      label.innerHTML = ""; label.append(text, ...(detail ? [Object.assign(document.createElement("small"), { textContent: detail })] : []));
      if (n !== shown) { shown = n; side.replaceChildren(...(n ? [lettering(n, 3, "#ffe9b0", "#f0a040", "#3a1c0c")] : [])); }
      fill.style.width = hopper.style.left = n; track.setAttribute("aria-label", text);
      if (n) track.setAttribute("aria-valuenow", String(parseInt(n))); else track.removeAttribute("aria-valuenow");
    },
    close() { on = false; removeEventListener("resize", fit); root.style.pointerEvents = "none"; root.style.opacity = "0"; setTimeout(() => root.remove(), 450); },
  };
}

// ---------- The game's own hourglass ----------
// The empty picture with the full one over it, showing from below in 32 steps, twice its size on a black screen 270 pixels high; it
// stays half a second when full [data: Loading.unity, loading_icon_empty / _filled; decompiled: LoadingProgressBar, LoadingScene].
// The game shows it as it starts and only fades to black on the way into a world; ours has the long wait there, so it's there [approximation]
export const HOURGLASS = { file: "loading_icon.png", steps: 32, hold: 500, fade: 500 };
export const hourglassFill = (part: number) => Math.round(Math.max(0, Math.min(1, part)) * HOURGLASS.steps) / HOURGLASS.steps;
// how many pictures a world load goes through is remembered from the last time; the first time it's what a whole export took here
const COUNT = "cavekit-loadsteps";
export type WorldLoading = { step(): void; done(): void; fail(): void };
export function worldLoading(icon?: ArrayBuffer): WorldLoading {
  const root = document.createElement("div"), k = Math.max(1, Math.floor(innerHeight / 270)) * 2, px = 32 * k;
  root.style.cssText = `position:fixed;inset:0;z-index:50;background:#000;display:flex;align-items:center;justify-content:center;transition:opacity ${HOURGLASS.fade}ms;color:#eadfca;font:16px/1.5 ui-monospace,Consolas,monospace;text-align:center`;
  const url = icon ? URL.createObjectURL(new Blob([icon], { type: "image/png" })) : "", art = `background:url(${url}) 0 0/${px * 2}px ${px}px no-repeat;image-rendering:pixelated;`;
  const glass = document.createElement("div"), full = document.createElement("div");
  glass.style.cssText = `position:relative;width:${px}px;height:${px}px;${url ? art : ""}`;
  full.style.cssText = `position:absolute;inset:0;${url ? art : "background:#3fc3dc;"}background-position:-${px}px 0;clip-path:inset(100% 0 0 0)`;
  glass.setAttribute("role", "progressbar"); glass.setAttribute("aria-label", "Loading the world");
  glass.appendChild(full); root.appendChild(glass); document.body.appendChild(root);
  let n = 0, all = 4700, over = false;
  try { all = Number(localStorage.getItem(COUNT)) || all; } catch { /* storage blocked */ }
  const show = (part: number) => { full.style.clipPath = `inset(${100 - hourglassFill(part) * 100}% 0 0 0)`; };
  return {
    step() { if (!over) show(Math.min(0.97, ++n / all)); },
    done() {
      if (over) return;
      over = true; show(1);
      try { localStorage.setItem(COUNT, String(n)); } catch { /* storage blocked */ }
      root.style.pointerEvents = "none";
      setTimeout(() => { root.style.opacity = "0"; setTimeout(() => { root.remove(); if (url) URL.revokeObjectURL(url); }, HOURGLASS.fade); }, HOURGLASS.hold);
    },
    fail() { if (!over) { over = true; glass.remove(); root.textContent = "The world could not be loaded. Reload the page to try again; your saves are safe."; } },
  };
}
