// The game's ending, played from the Core once the Core Commander is dead and you have all the souls: its farewell, the scan,
// six pictures and "The End". [data: Scenes/Outro.unity, IntroHandler.controller and its clips; decompiled: IntroHandler, TheCore.StartOutro,
// PugTextEffectEnunciateSyllables] The words come from the player's own I2Languages.asset; without it short ones of ours stand in.
import { bitmapOf } from "./assets";
import { ENDING_FILES } from "./endingFiles";
import { say } from "./hover";
import { FACE, PPU, type Res, SCREEN_H, SCREEN_W, drawTextPx, loadMenuRes } from "./menuUI";
import { ROSTERS } from "./music";
import { type Spoken, drawLetters, letterTimes } from "./opening";
import { musicDeck, musicVolume, play } from "./sound";

const [CORE, IRIS, SCAN, P1, P2, P3, P4, P5, P6] = ENDING_FILES;
type Slide = { pic: string; term?: string; ours?: string; keep?: 1; show?: number; inDelay?: number; outDelay?: number; core?: 1; does?: "glow" | "scan" | "dark" | "person" | "end" };
const speech = (n: number, ours: string, more: Partial<Slide> = {}): Slide => ({ pic: CORE, term: `TheCore/CoreFinalSpeechSentence${n}`, ours, keep: 1, core: 1, ...more });
const story = (n: number, pic: string, ours: string, more: Partial<Slide> = {}): Slide => ({ pic, term: `Outro/Slide${n}`, ours, ...more });
// keep: the picture stays as it goes to the next one; show: seconds it stays after its last word
export const ENDING: Slide[] = [
  speech(1, "Everything wakes...", { show: 1, inDelay: 4, does: "glow" }), speech(2, "Something was here. It is gone.", { show: 3 }), speech(4, "I thank you.", { show: 2 }),
  speech(5, "Together we can send you home."), { pic: CORE, keep: 1, core: 1, does: "scan" }, speech(7, "I have found it.", { show: 2 }),
  speech(8, "Should you ever return, let us do good."), speech(9, "Goodbye, traveller...", { show: 7, outDelay: 2, does: "dark" }),
  story(1, P1, "Somewhere far away."), story(2, P2, "Your friends are here."), story(3, P3, "They help you up. Something is at your back."),
  story(4, P4, "A humming crystal. Now you remember..."), story(5, P5, "...what you did together.", { keep: 1, does: "person" }), story(6, P6, "However far apart, a way leads back.", { keep: 1, show: 2 }),
  { pic: P6, show: 6, does: "end" },
];
const FLASH = 7, SHOW = 4, FIRST_WAIT = 2, AFTER_FLASH = 4, HOLD = 1;
export const SCAN_TIME = 10.1;
const CORE_VOICE = { word: 0, letter: 0.1 }, STORY_VOICE = { word: 0.1, letter: 1 / 30 };

type Hooks = { click(core: boolean): void; flash(): void; skip(): void; scan(): void; song(): void };
export class EndingShow {
  i = 0; state: "wait" | "in" | "show" | "out" | "end" = "wait";
  alpha = 0; pic = 0; words = -1; flash = 0; hold = 0; skipped = false;
  glow = 0; scan = -1; person = -1; end = -1; clock = 0;
  readonly lines: Spoken[];
  private t = 0; private fade = 0; private lit = false; private doneT = 0;
  private hooks: Hooks;
  constructor(hooks: Hooks, text: (s: Slide) => string = (s) => (s.term ? say(s.term, s.ours!) : "")) {
    this.hooks = hooks; this.lines = ENDING.map((s) => letterTimes(text(s), s.core ? CORE_VOICE : STORY_VOICE));
  }
  get slide() { return ENDING[Math.min(this.i, ENDING.length - 1)]; }
  get line() { return this.lines[Math.min(this.i, ENDING.length - 1)]; }
  step(dt: number, holding: boolean) {
    const last = ENDING.length - 1, s = this.slide, speed = this.i === last ? 0.3 : this.i === 0 ? 1 : 2;
    this.clock += dt; this.t += dt;
    this.glow = Math.max(0, Math.min(1, this.glow + (this.lit ? dt : -dt) / 0.55));
    if (this.scan >= 0 && (this.scan += dt) > SCAN_TIME) this.scan = -1;
    if (this.person >= 0) this.person += dt;
    if (this.end >= 0) this.end += dt;
    if (this.i !== FLASH) this.flash = Math.max(0, this.flash - dt * 2);
    if (this.state === "end") return;
    if (!this.skipped) {
      this.hold = Math.max(0, Math.min(HOLD, this.hold + (holding ? dt : -dt)));
      if (this.hold >= HOLD) { this.skipped = true; this.i = last; this.words = -1; this.lit = false; this.scan = this.person = -1; this.hooks.skip(); this.go("out"); return; }
    }
    if (this.words >= 0) {
      const a = this.words, b = (this.words += dt);
      if (this.line.clicks.some((c) => c >= a && c < b)) this.hooks.click(!!s.core);
    }
    if (this.state === "wait") {
      if (this.t >= (this.i === 0 ? FIRST_WAIT : this.i === FLASH + 1 ? AFTER_FLASH : 0)) { this.go("in"); this.words = 0; this.begin(s); }
    } else if (this.state === "in") {
      if (this.t < (s.inDelay ?? 0)) return;
      if (s.does === "glow") this.lit = true;
      this.fade = Math.min(1, this.fade + dt * speed);
      if (!ENDING[this.i - 1]?.keep) this.pic = this.fade;
      if (this.fade >= 1) this.go("show");
    } else if (this.state === "show") {
      if (this.words < this.line.done) return;
      if (this.i === FLASH) { if (this.doneT === 0) this.hooks.flash(); this.flash = Math.max(0, Math.min(1, (this.doneT - 2) / 2)) ** 2; }
      if ((this.doneT += dt) >= (s.show ?? SHOW)) this.go("out");
    } else {
      if (s.does === "dark") this.lit = false;
      if (this.t < (s.outDelay ?? 0)) return;
      this.fade = Math.max(0, this.fade - dt * speed);
      if (!s.keep) this.pic = this.fade;
      if (this.fade <= 0) { if (this.i >= last) { this.state = "end"; this.words = -1; } else { this.i++; this.words = -1; this.go("wait"); } }
    }
  }
  private begin(s: Slide) {
    if (s.does === "scan") { this.scan = 0; this.hooks.scan(); }
    if (s.does === "person") this.person = 0;
    if (s.does === "end") this.end = 0;
    if (this.i === FLASH + 1) this.hooks.song();
  }
  private go(to: EndingShow["state"]) { this.state = to; this.t = this.doneT = 0; }
}
/** How much of the fifth picture lies over the sixth [data: FadeCharacter.anim]. */
export const personAt = (t: number) => (t < 0 ? 0 : t < 2 ? t / 2 : t < 12 ? 1 : Math.max(0, 13 - t));

/** Plays it over everything. Resolves when it is over, false when the pictures aren't there. */
export async function playEnding(assets: Record<string, ArrayBuffer>): Promise<boolean> {
  if (![CORE, P1, P2, P3, P4, P5, P6].every((f) => assets[f])) return false;
  const [res, ...art] = await Promise.all([loadMenuRes(assets), ...ENDING_FILES.map((f) => (assets[f] ? bitmapOf(assets[f]) : null))] as [Promise<Res>, ...(Promise<HTMLCanvasElement> | null)[]]);
  const pics = new Map(ENDING_FILES.map((f, i) => [f, art[i]]));
  const root = document.createElement("div"), canvas = document.createElement("canvas");
  root.style.cssText = "position:fixed;inset:0;background:#000;display:flex;align-items:center;justify-content:center;z-index:9;user-select:none;cursor:none";
  canvas.style.imageRendering = "pixelated"; root.appendChild(canvas); document.body.appendChild(root);
  let holding = false, hintT = 0;
  // (nothing typed or clicked here may reach the game behind it)
  const key = (e: KeyboardEvent) => { e.stopImmediatePropagation(); e.preventDefault(); hintT = 1; if (e.key === " " || e.key === "Enter") holding = e.type === "keydown"; };
  const press = (e: Event) => { e.stopImmediatePropagation(); hintT = 1; holding = e.type === "pointerdown"; }; // (a finger held down skips too)
  const on: [string, (e: any) => void][] = [["keydown", key], ["keyup", key], ["pointerdown", press], ["pointerup", press], ["pointercancel", press], ["mousedown", press], ["mouseup", press]];
  for (const [n, f] of on) addEventListener(n, f, true);
  const show = new EndingShow({
    click: (core) => play("menuSelect2", core ? 0.6 : 0.5, core ? 0.1 : 0.2, core ? 0.7 : 1), // [guess: which sound the Core speaks with]
    flash: () => play("flashIntro", 1, 0), skip: () => play("menuSkip", 1, 0), scan: () => play("coreBell", 1, 0), song: () => musicDeck.play(ROSTERS.ending.tracks[0], false),
  });
  if (import.meta.env.DEV) (window as any).__ending = show;
  const ctx = canvas.getContext("2d")!, face = FACE[67108880] ?? "boldMedium", endFace = FACE[16777264] ?? face, theEnd = letterTimes(say("Outro/Slide6OnSlideText", "The End"), { word: 0, letter: 0 });
  const X = (x: number) => SCREEN_W / 2 + x * PPU, Y = (y: number) => SCREEN_H / 2 - y * PPU, W = 240, H = 140, left = X(0) - W / 2, top = Y(2.375) - H / 2;
  musicDeck.fade(1.4);
  await new Promise<void>((resolve) => {
    let before = performance.now(), over = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - before) / 1000); before = now;
      show.step(dt, holding); musicVolume();
      const k = Math.max(1, Math.floor(Math.min(innerWidth / SCREEN_W, innerHeight / SCREEN_H)));
      if (canvas.width !== SCREEN_W * k || canvas.height !== SCREEN_H * k) { canvas.width = SCREEN_W * k; canvas.height = SCREEN_H * k; }
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
      const pic = pics.get(show.slide.pic);
      if (pic && show.pic > 0) { ctx.globalAlpha = show.pic; ctx.drawImage(pic, left, top); }
      const iris = pics.get(IRIS), core = show.slide.pic === CORE;
      if (iris && core && show.glow > 0) { ctx.globalAlpha = show.glow * show.pic; ctx.drawImage(iris, [0, 1, 2, 1][Math.floor(show.clock * 4) % 4] * 44, 0, 44, 34, X(0) - 22, Y(2.375 - 2.8125) - 10, 44, 34); }
      // the scan: a wave of light going out from the middle [approximation: its shader isn't in the export]
      const mask = pics.get(SCAN);
      if (show.scan >= 0 && core) {
        const n = (show.scan % 5.05) / 5.05, r = n * W * 0.75;
        ctx.save(); ctx.beginPath(); ctx.rect(left, top, W, H); ctx.clip(); ctx.globalCompositeOperation = "lighter";
        const g = ctx.createRadialGradient(X(0), Y(-0.44), Math.max(0, r - 26), X(0), Y(-0.44), r + 1);
        g.addColorStop(0, "rgba(40,120,255,0)"); g.addColorStop(0.85, `rgba(70,170,255,${0.4 * (1 - n)})`); g.addColorStop(1, `rgba(190,235,255,${0.8 * (1 - n)})`);
        ctx.fillStyle = g; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(X(0), Y(-0.44), r + 1, 0, Math.PI * 2); ctx.fill();
        if (mask) { ctx.globalAlpha = 0.12 * Math.sin(Math.PI * n); ctx.drawImage(mask, left, top); }
        ctx.restore();
      }
      if (core && show.glow > 0) { // the light on the ground before it
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 128);
        g.addColorStop(0, "rgba(45,103,255,0.55)"); g.addColorStop(1, "rgba(45,103,255,0)");
        ctx.save(); ctx.beginPath(); ctx.rect(left, top, W, H); ctx.clip(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = show.glow * show.pic;
        ctx.translate(X(0), Y(-1.8)); ctx.scale(3, 0.3); ctx.fillStyle = g; ctx.fillRect(-128, -128, 256, 256); ctx.restore();
      }
      const p5 = pics.get(P5), over5 = personAt(show.person);
      if (p5 && over5 > 0 && show.i > 11 && show.pic > 0) { ctx.globalAlpha = over5 * show.pic; ctx.drawImage(p5, left, top); }
      if (show.end >= 0 && show.pic > 0) {
        const due = theEnd.at.findIndex((a) => a > show.end), n = due < 0 ? theEnd.text.length : due;
        if (n > 0) drawTextPx(ctx, res, endFace, theEnd.text, X(-5), Y(-1.3), 1, 1, [0.1686, 0.1686, 0.1686, show.pic], 15 * PPU, 0, n);
      }
      if (show.flash > 0) { ctx.globalAlpha = show.flash; ctx.fillStyle = "#fff"; ctx.fillRect(left, top, W, H); }
      ctx.globalAlpha = 1;
      if (show.words >= 0 && show.flash < 0.9 && show.line.text) drawLetters(ctx, res, face, show.line, show.words, X(0), Y(-3.5625), 15 * PPU, show.slide.core ? 0.4 : 0.08);
      hintT = Math.max(0, hintT - dt);
      if (!show.skipped && show.state !== "end" && (hintT > 0 || show.hold > 0)) {
        drawTextPx(ctx, res, face, say("holdToSkipOutro", "Hold {0} to skip", "Space"), X(0), Y(-5.75), 1, 1, [1, 1, 1, 1]);
        ctx.fillStyle = "#737373"; ctx.fillRect(X(-2.5), Math.round(Y(-6.4375)), 5 * PPU, 1);
        ctx.fillStyle = "#fff"; ctx.fillRect(X(-2.5), Math.round(Y(-6.4375)), 5 * PPU * show.hold, 1);
      }
      if (show.state === "end") { if (over === 0) musicDeck.fade(2); over += dt; }
      if (over > 2) resolve(); else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  for (const [n, f] of on) removeEventListener(n, f, true);
  musicDeck.stop(); canvas.remove(); // the page stays black while the title comes up
  return true;
}
