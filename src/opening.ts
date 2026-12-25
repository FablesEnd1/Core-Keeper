// The game's opening: the five story pictures, waking up out of the Core, and the first hints.
// [data: Scenes/Intro.unity, TheCore / SpawnEffect / Player prefabs and their clips, I2Languages; decompiled: IntroHandler,
// PugTextEffectEnunciateSyllables, CutsceneHandler, TheCore.Intro_Coroutine, PlayerController.SpawningFromCoreCoroutine, TutorialRunner]
import { bitmapOf } from "./assets";
import { SLIDE_FILES } from "./config";
import { FACE, PPU, type Res, SCREEN_H, SCREEN_W, drawTextPx, loadMenuRes } from "./menuUI";
import { ROSTERS } from "./music";
import { musicDeck, musicNow, musicVolume, play, startSound } from "./sound";

// ---------- The story pictures ----------
export const SLIDES = [
  "In a place far away from anywhere else.",
  "You are part of a group of explorers, making your way through the forest.",
  "Feeling a strange presence,* you notice something between the trees.",
  "Drawn to it,* you approach this strange relic and raise a hand towards it.",
  "Upon touching its surface, a blinding light engulfs you.",
].map((text, i) => [SLIDE_FILES[i], text] as const);
const FLASH_SLIDE = 4, FIRST_WAIT = 2, SHOW = 4, HOLD_TO_SKIP = 1, FADE_OUT = 3;
const WORD = 0.1, STAR = 0.5, LETTER = 1 / 30, GLYPH_IN = 0.08, SYLLABLE = 2;

export type Spoken = { text: string; at: number[]; clicks: number[]; done: number };
// When each letter of a line comes up, in seconds; a star is a pause that isn't drawn
export function letterTimes(s: string, voice = { word: WORD, letter: LETTER }): Spoken {
  let t = 0, text = "", n = 0;
  const at: number[] = [], clicks: number[] = [];
  for (const ch of s) {
    if (ch === "*") { n = 0; t += STAR; continue; }
    text += ch;
    at.push(t);
    if (ch === " ") { n = 0; t += voice.word; continue; }
    if (ch === ".") n = 0;
    else if (n++ % SYLLABLE === 0) clicks.push(t);
    t += voice.letter;
  }
  return { text, at, clicks, done: t };
}

// Which picture shows, how clear it is, how far its words are and how white the flash is
export class SlideShow {
  i = 0;
  state: "wait" | "in" | "show" | "out" | "end" = "wait";
  alpha = 0;
  words = -1; // seconds since the words began, -1: not yet
  flash = 0;
  skipped = false;
  hold = 0;
  private t = 0;
  private doneT = 0;
  private lines = SLIDES.map(([, s]) => letterTimes(s));
  private hooks: { click(): void; flash(): void; skip(): void };
  constructor(hooks: { click(): void; flash(): void; skip(): void }) { this.hooks = hooks; }
  get line() { return this.lines[Math.min(this.i, SLIDES.length - 1)]; }
  step(dt: number, holding: boolean) {
    if (this.state === "end") { this.flash = Math.max(0, this.flash - dt * 2); return; }
    const last = SLIDES.length - 1, speed = this.i === 0 || this.i === last ? 1 : 2;
    if (!this.skipped) {
      this.hold = Math.max(0, Math.min(HOLD_TO_SKIP, this.hold + (holding ? dt : -dt)));
      if (this.hold >= HOLD_TO_SKIP) { this.skipped = true; this.i = last; this.state = "out"; this.words = -1; this.hooks.skip(); }
    }
    if (this.state === "wait") {
      this.t += dt;
      if (this.t >= (this.i === 0 ? FIRST_WAIT : 0)) this.go("in");
    } else if (this.state === "in") {
      if (this.i > 0 && this.words < 0) this.words = 0; // the first picture's words wait until it is all there
      this.alpha = Math.min(1, this.alpha + dt * speed);
      if (this.alpha >= 1) this.go("show");
    } else if (this.state === "show") {
      if (this.words < 0) this.words = 0;
      if (this.words >= this.line.done) {
        // the last one ends in a white flash: 2 s after its words, over 2 s [data: brightnessCurve = t squared]
        if (this.i === FLASH_SLIDE) {
          if (this.doneT === 0) this.hooks.flash();
          this.flash = Math.max(0, Math.min(1, (this.doneT - 2) / 2)) ** 2;
        }
        if ((this.doneT += dt) >= SHOW) this.go("out");
      }
    } else {
      this.alpha = Math.max(0, this.alpha - dt * speed);
      if (this.alpha <= 0) {
        if (this.i >= last) { this.state = "end"; this.words = -1; } else { this.i++; this.words = -1; this.go("wait"); }
      }
    }
    if (this.words >= 0) {
      const a = this.words, b = (this.words += dt);
      if (this.line.clicks.some((c) => c >= a && c < b)) this.hooks.click();
    }
  }
  private go(s: SlideShow["state"]) { this.state = s; this.t = this.doneT = 0; }
}

// Plays the story over a black page. Resolves when the last picture is gone; the page stays black until the game's canvas is up.
export async function playIntro(assets: Record<string, ArrayBuffer>): Promise<void> {
  if (!SLIDES.every(([f]) => assets[f])) return; // a folder picked before these pictures were asked for
  const root = document.createElement("div"), canvas = document.createElement("canvas");
  root.style.cssText = "position:fixed;inset:0;background:#000;display:flex;align-items:center;justify-content:center;z-index:9;user-select:none;cursor:none";
  canvas.style.imageRendering = "pixelated";
  root.appendChild(canvas);
  document.body.appendChild(root);
  const [res, ...pics] = await Promise.all([loadMenuRes(assets), ...SLIDES.map(([f]) => bitmapOf(assets[f]))] as [Promise<Res>, ...Promise<HTMLCanvasElement>[]]);
  let holding = false, hintT = 0;
  const down = (e: KeyboardEvent) => { hintT = 1; if (e.key === " " || e.key === "Enter") holding = true; void startSound(); };
  const up = (e: KeyboardEvent) => { if (e.key === " " || e.key === "Enter") holding = false; };
  const press = () => { hintT = 1; void startSound(); };
  addEventListener("keydown", down);
  addEventListener("keyup", up);
  addEventListener("pointerdown", press);
  const show = new SlideShow({ click: () => play("menuSelect2", 0.5, 0.2), flash: () => play("flashIntro", 1, 0), skip: () => play("menuSkip", 1, 0) });
  if (import.meta.env.DEV) (window as any).__intro = show;
  const ctx = canvas.getContext("2d")!, face = FACE[67108880] ?? "boldMedium";
  // units from the middle of the screen to game pixels
  const X = (x: number) => SCREEN_W / 2 + x * PPU, Y = (y: number) => SCREEN_H / 2 - y * PPU;
  let tuneOn = false, over = 0;
  await new Promise<void>((resolve) => {
    let before = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;
      show.step(dt, holding);
      if (!tuneOn && show.state === "in") { tuneOn = true; musicDeck.play(ROSTERS.intro.tracks[0], false); }
      if (show.state === "end") { if (over === 0) musicDeck.fade(FADE_OUT); over += dt; }
      musicVolume();
      const k = Math.max(1, Math.floor(Math.min(innerWidth / SCREEN_W, innerHeight / SCREEN_H)));
      if (canvas.width !== SCREEN_W * k || canvas.height !== SCREEN_H * k) { canvas.width = SCREEN_W * k; canvas.height = SCREEN_H * k; }
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
      const pic = pics[show.i];
      if (show.alpha > 0) { ctx.globalAlpha = show.alpha; ctx.drawImage(pic, X(0) - pic.width / 2, Y(2.375) - pic.height / 2); }
      if (show.flash > 0) { ctx.globalAlpha = show.flash; ctx.fillStyle = "#fff"; ctx.fillRect(X(0) - pic.width / 2, Y(2.375) - pic.height / 2, pic.width, pic.height); }
      ctx.globalAlpha = 1;
      if (show.words >= 0) drawLetters(ctx, res, face, show.line, show.words, X(0), Y(-3.5625), 15 * PPU);
      hintT = Math.max(0, hintT - dt);
      if (!show.skipped && show.state !== "end" && (hintT > 0 || show.hold > 0)) {
        drawTextPx(ctx, res, face, "Hold Space to skip intro", X(0), Y(-5.75), 1, 1, [1, 1, 1, 1]);
        ctx.fillStyle = "#737373";
        ctx.fillRect(X(-2.5), Math.round(Y(-6.4375)), 5 * PPU, 1);
        ctx.fillStyle = "#fff";
        ctx.fillRect(X(-2.5), Math.round(Y(-6.4375)), 5 * PPU * show.hold, 1);
      }
      if (show.state === "end" && (show.flash <= 0 || show.skipped)) resolve(); else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  removeEventListener("keydown", down);
  removeEventListener("keyup", up);
  removeEventListener("pointerdown", press);
  setTimeout(() => { if (musicNow().tune === ROSTERS.intro.tracks[0]) musicDeck.stop(); }, FADE_OUT * 1000);
  // the loading screen: black until the game draws
  canvas.remove();
  root.id = "opening-black";
}
export const introOver = () => document.getElementById("opening-black")?.remove();

export function drawLetters(ctx: CanvasRenderingContext2D, res: Res, face: string, l: Spoken, t: number, x: number, y: number, maxW: number, fadeIn = GLYPH_IN) {
  // the line is laid out whole, and each letter fades in at its time: the ones not yet due are drawn over with nothing
  const due = l.at.findIndex((a) => a > t), n = due < 0 ? l.text.length : due;
  if (n <= 0) return;
  // what is there already in full, the newest letters fading in one by one
  let solid = n;
  while (solid > 0 && t - l.at[solid - 1] < fadeIn) solid--;
  drawTextPx(ctx, res, face, l.text, x, y, 1, 1, [1, 1, 1, 1], maxW, 0, solid);
  for (let i = solid; i < n; i++) drawTextPx(ctx, res, face, l.text, x, y, 1, 1, [1, 1, 1, Math.max(0.01, (t - l.at[i]) / fadeIn)], maxW, i, i + 1);
}

// ---------- Waking up out of the Core ----------
export const WAKE_LENGTH = 13.5;
const APPEAR = 9.35; // 2 + 0.9 + 3 x 0.4 + 20 x 0.2 + 5 x 0.25
type Cue = { at: number; sound?: string; vol?: number; shake?: [number, number] };
export const WAKE_CUES: Cue[] = ([
  { at: 2, sound: "coreBell", vol: 0.8, shake: [1, 1] }, { at: 2, sound: "earthquakeSpawn", vol: 0.5 },
  ...[0, 1, 2].map((i) => ({ at: 2.9 + i * 0.4, shake: [0.5, 2] as [number, number] })),
  ...Array.from({ length: 20 }, (_, i) => ({ at: 4.1 + i * 0.2, shake: [0.25, 3] as [number, number] })),
  { at: 4.5, sound: "electricShock1", vol: 0.25 }, { at: 5.5, sound: "electricShock2", vol: 0.25 }, { at: 8, sound: "magicBuildup", vol: 0.4 },
  ...Array.from({ length: 5 }, (_, i) => ({ at: 8.1 + i * 0.25, shake: [0.25, 2] as [number, number] })),
  { at: APPEAR, sound: "darkgleam", vol: 1 }, { at: APPEAR + 3.6, sound: "twitch", vol: 0.8 },
] as Cue[]).sort((a, b) => a.at - b.at);

const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
// the pictures of the fire: it catches (0-5), burns (5-8 over and over) and goes out (10-17), 12 a second
export function fireFrame(t: number): number {
  const i = Math.floor(t * 12);
  if (i < 0 || i >= 82) return -1;
  if (i < 6) return i;
  return i < 74 ? 5 + ((i - 6) % 4) : i - 64;
}
export function wakeAt(t: number) {
  const on = t >= 2 && t < 9.5, back = t - APPEAR, bolt = (from: number, first: number) => (t >= from && t < from + 3 / 16 ? first + Math.floor((t - from) * 16) : -1);
  const eyeT = t - 3;
  const gone = Math.max(0, Math.min(1, back)), beam = back >= 0 && back < 1.35 ? 1 - gone * gone * (3 - 2 * gone) : 0;
  return {
    glow: on ? mix(0, 1, (t - 2) / 2) : t >= 9.5 ? mix(1, 0, t - 9.5) : 0,
    range: on ? mix(5.5, 9.5, (t - 2) / 2) : t >= 9.5 ? mix(9.5, 5.5, t - 9.5) : 5.5,
    open: t >= 3 && t < 9.5,
    fire: fireFrame(eyeT),
    // the eye lights up over 0.4 s and goes out again from 6.5 s [data: IntroLightUp.anim]
    eye: eyeT < 0 || eyeT >= 7.25 ? -1 : eyeT < 6.5 ? Math.min(3, Math.floor(eyeT * 8)) : 2 - Math.floor((eyeT - 6.5) * 4),
    bolt: Math.max(bolt(4.5, 0), bolt(5.5, 3)),
    swirl: t >= 8.25 && t < 8.25 + 14 / 12 ? Math.floor((t - 8.25) * 12) : -1,
    swirlT: t - 8.25,
    shown: back >= 0,
    flash: back >= 0 ? Math.max(0, 1 - back) : 0,
    beam,
    light: back < 0 || back > 5 / 6 ? 0 : back < 1 / 12 ? mix(6, 8, back * 12) : mix(8, 0, (back - 1 / 12) / 0.75),
    face: (back < 1.7 ? "down" : back < 2.3 ? "right" : back < 3.1 ? "left" : "down") as "down" | "right" | "left",
    ask: back >= 3.6,
  };
}
// the swirl's colour over time [data: Swirl.anim m_Color]
export function swirlColor(t: number): number[] {
  const at = [0, 0.5, 0.75], c = [[0.0623, 0.5041, 0.5283, 0.0235], [0.0308, 0.5943, 0.4277, 1], [1, 1, 1, 1]];
  if (t <= 0) return c[0];
  for (let i = 1; i < 3; i++) if (t < at[i]) return c[i].map((v, k) => mix(c[i - 1][k], v, (t - at[i - 1]) / (at[i] - at[i - 1])));
  return c[2];
}

// ---------- The first hints ----------
// Each waits until the one before is done, then 60 s (600 s for smelting), then you say it again every so often until you did it;
// while a recipe is wanted the bag's button glows, and the recipe in the open bag [data: Player prefab delayAfterConditionsMet,
// emoteRepeatIntervalSeconds]. Having had any of `known`, or a boss beaten, counts as done.
export type Hint = { id: number; after?: number; needs?: string; want: string; known: string[]; say: string; delay: number; again: number; make?: boolean };
export const HINTS: Hint[] = [
  { id: 1, want: "Wood", known: [], say: "I should make use of all of this wood...", delay: 60, again: 60 },
  { id: 2, after: 1, want: "Torch", known: [], say: "I wish I had a light source...", delay: 60, again: 60, make: true },
  { id: 3, after: 2, want: "WoodMiningPick", known: ["CopperMiningPick"], say: "Breaking walls would be easier if I had a tool...", delay: 60, again: 60, make: true },
  { id: 4, after: 3, want: "WoodenWorkBench", known: ["WoodSword", "CopperBar"], say: "I could craft more complex tools if I had a place to tinker...", delay: 60, again: 60, make: true },
  { id: 5, after: 4, needs: "CopperOre", want: "CopperBar", known: ["CopperMiningPick", "CopperSword"], say: "This ore isn't very useful unless I smelt it down...", delay: 600, again: 180 },
];
export class Hints {
  done = new Set<number>();
  active: Hint | null = null;
  private metAt = new Map<number, number>();
  private t = 0;
  private checkT = 0;
  private sayT = 0;
  private host: { had(object: string): boolean; bossBeaten(): boolean; bagOpen(): boolean; say(text: string): void };
  constructor(host: Hints["host"]) { this.host = host; }
  // what glows now: the bag's button, and the object whose recipe is wanted
  glow(): { bag: boolean; recipe: string | null } {
    const a = this.active;
    return { bag: !!a?.make, recipe: a?.make && this.host.bagOpen() ? a.want : null };
  }
  update(dt: number) {
    this.t += dt;
    const h = this.host;
    if (this.active) {
      if (h.had(this.active.want)) { this.done.add(this.active.id); this.active = null; return; }
      this.sayT -= dt;
      if (this.sayT <= 0 && !(this.active.make && h.bagOpen())) { h.say(this.active.say); this.sayT = this.active.again; }
      return;
    }
    if ((this.checkT -= dt) > 0) return;
    this.checkT = 1;
    for (const k of HINTS) if (!this.done.has(k.id) && (h.bossBeaten() || h.had(k.want) || k.known.some((o) => h.had(o)))) this.done.add(k.id);
    for (const k of HINTS) {
      if (this.done.has(k.id) || (k.after && !this.done.has(k.after)) || (k.needs && !h.had(k.needs))) continue;
      if (!this.metAt.has(k.id)) this.metAt.set(k.id, this.t);
      if (this.t - this.metAt.get(k.id)! >= k.delay) { this.active = k; this.sayT = 0; return; }
    }
  }
}
