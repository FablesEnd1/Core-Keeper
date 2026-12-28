// The player's own options, kept in this browser [decompiled: PrefsManager.SetDefault, PrefsData; the defaults are the game's]
export const prefs = {
  master: 1, music: 0.5, sfx: 0.5, ambient: 0.5, instruments: 0.5,
  vsync: true, fps: 0, full: true, brightness: 0, bloom: 2, colors: 0,
  light: 2, shadows: 2, ao: 2, particles: 1, water: 2, reflections: true, fog: true,
  shake: true, vibration: 1, faceMouse: true, squash: true, hints: true, minigame: false, season: 0,
  ui: true, keyHints: true, damage: true, names: true, minimap: true, numbers: true, arrows: true,
  cursor: 0, cursorSize: 0, aim: 0, aimOutline: 0,
};
type Prefs = typeof prefs;
type Term = [string, string]; // a text's name in the game and its English [data: I2Languages]
/** One line of a settings page. `ways`: the choices of a numbered option; `steps`: a slider with that many marks from `min`, each
 *  worth `size`; `go`: opens a page; `run`: does something. `only`: shown on the title screen or in a game alone; `dim`: shown, but not to be changed there. */
export type Row = { k?: keyof Prefs; t: Term; ways?: Term[]; steps?: number; min?: number; size?: number; go?: string; run?: "files" | "stuck" | "fullscreen" | "defaults"; only?: "title" | "game"; dim?: "game"; key?: string };

const LEVEL: Record<string, Term> = { off: ["off", "Off"], on: ["on", "On"], low: ["low", "Low"], medium: ["medium", "Medium"], high: ["high", "High"], veryHigh: ["veryHigh", "Very high"] };
const plain = (s: string): Term => ["", s];
const COLOURS = ["White", "Blue", "Red", "Green", "Yellow", "Purple"];
export const FPS = [0, 30, 45, 60, 120, 144, 165]; // [decompiled: RadicalOptionsMenuOption_TargetFrameRate]
const volume = (k: keyof Prefs, t: string, en: string): Row => ({ k, t: [t, en], steps: 8, min: 0, size: 0.125 }); // [decompiled: RadicalOptionsMenuOption_Volume]

/** The settings pages in the game's order [data: SettingsMenu, AudioSettings, DisplaySettings, GraphicsSettings, GameplaySettings, UISettings prefabs].
 *  Left out, as nothing here answers to them: language, credits, developer, console and network options, CRT filter, integer scaling
 *  (the picture is always in whole pixels), RGB lights. */
export const PAGES: Record<string, { t: Term; rows: Row[] }> = {
  main: { t: ["options", "Settings"], rows: [
    { t: ["audioOptions", "Audio settings"], go: "audio" }, { t: ["Menu/DisplayOptions", "Display settings"], go: "display" }, { t: ["Menu/GraphicsOptions", "Graphics settings"], go: "graphics" },
    { t: ["Menu/GameplayOptions", "Gameplay settings"], go: "gameplay" }, { t: ["Menu/UIOptions", "UI settings"], go: "ui" }, { t: ["controls", "Controls"], go: "controls" },
    { t: plain("Change game files"), run: "files", only: "title" }, // (changing them would drop the game you are in)
  ] },
  audio: { t: ["audioOptions", "Audio settings"], rows: [
    volume("master", "settingMasterVol", "Master"), volume("music", "settingMusicVol", "Music"), volume("sfx", "settingSfxVol", "SFX"), volume("ambient", "settingAmbientVol", "Ambience"),
    volume("instruments", "settingPlayableInstrument", "Playable instruments"),
  ] },
  display: { t: ["Menu/DisplayOptions", "Display settings"], rows: [
    { k: "vsync", t: ["settingVSync", "V-sync"] }, { k: "fps", t: ["Menu/TargetFrameRate", "Frame rate target"], ways: FPS.map((n) => (n ? plain(String(n)) : ["uncapped", "Uncapped"])) },
    { k: "brightness", t: ["Menu/Brightness", "Brightness"], steps: 10, min: -0.5, size: 0.1 }, { k: "full", t: ["Menu/WindowMode", "Window mode"], run: "fullscreen" },
    { k: "bloom", t: ["Menu/Bloom", "Bloom"], ways: [LEVEL.off, ["reduced", "Reduced"], ["normal", "Normal"]] },
    { k: "colors", t: ["Menu/ColorOutput", "Color output"], ways: [["24bit", "24-bit"], ["15bit", "15-bit"], ["15bitDither", "15-bit (Dither)"]] },
  ] },
  graphics: { t: ["Menu/GraphicsOptions", "Graphics settings"], rows: [
    { k: "light", t: ["Menu/LightQuality", "Light quality"], ways: [LEVEL.low, LEVEL.medium, LEVEL.high, LEVEL.veryHigh] },
    { k: "shadows", t: ["Menu/ObjectShadows", "Object shadows"], ways: [LEVEL.off, LEVEL.low, LEVEL.high] },
    { k: "ao", t: ["Menu/AmbientOcclusion", "Ambient occlusion"], ways: [LEVEL.low, LEVEL.medium, LEVEL.high] },
    { k: "particles", t: ["Menu/ParticlesQuality", "Particles quality"], ways: [LEVEL.low, LEVEL.high] },
    { k: "water", t: ["Menu/DynamicWater", "Dynamic water"], ways: [LEVEL.off, LEVEL.low, LEVEL.high] }, { k: "reflections", t: ["Menu/Reflections", "Reflections"] }, { k: "fog", t: ["Menu/GroundFog", "Ground fog"] },
  ] },
  gameplay: { t: ["Menu/GameplayOptions", "Gameplay settings"], rows: [
    { k: "shake", t: ["settingScreenShakes", "Screen shakes"] }, { k: "vibration", t: ["settingVibrationPC", "Vibration"], steps: 8, min: 0, size: 0.125 },
    { k: "faceMouse", t: ["Menu/FaceMouseDirection", "Face mouse direction"] }, { k: "squash", t: ["Menu/SquashBugs", "Squash bugs"] }, { k: "hints", t: ["Menu/EnableTutorial", "In-game hints"] },
    { k: "minigame", t: ["Menu/FishingMiniGame", "Legacy fishing minigame"] },
    { k: "season", t: ["Menu/OverrideSeason", "Override season"], dim: "game", ways: [["DontOverrideSeason", "Don't override season"], ["TurnOffSeasons", "Turn off seasons"],
      ...["Easter", "Halloween", "Christmas", "Valentine", "Anniversary", "CherryBlossom", "LunarNewYear"].map((s): Term => ["Seasons/" + s, s === "CherryBlossom" ? "Cherry blossom" : s === "LunarNewYear" ? "Lunar New Year" : s])] },
    { t: ["Menu/CharacterStuck", "My character is stuck!"], run: "stuck", only: "game" },
  ] },
  ui: { t: ["Menu/UIOptions", "UI settings"], rows: [
    { k: "ui", t: ["Menu/ShowInGameUI", "Show in-game UI"] }, { k: "keyHints", t: ["Menu/ShowKeyHints", "Show key hints"] }, { k: "damage", t: ["Menu/ShowDamageNumbers", "Show damage numbers"] },
    { k: "names", t: ["Menu/ShowCharacterNames", "Show character names"] }, { k: "minimap", t: ["Menu/ShowMinimap", "Show minimap"] },
    { k: "numbers", t: ["Menu/ShowHotbarKeyboardNumbersPC", "Show keyboard numbers on hotbar"] }, { k: "arrows", t: ["Menu/ShowHotbarArrows", "Show hotbar arrows"] },
    { k: "cursor", t: ["Menu/CursorStyle", "Cursor"], ways: [["Cursors/DefaultCursor", "Default"], ...COLOURS.map((c): Term => [`Cursors/${c}Cursor`, c])] },
    { k: "cursorSize", t: ["Menu/CursorSize", "Cursor size"], ways: [["Cursors/SizeDefault", "Default"], ["Cursors/SizeLarge", "Large"]] },
    { k: "aim", t: ["Menu/CrosshairStyle", "Crosshair"], ways: [["Cursors/DefaultAim", "Default"], ...COLOURS.map((c): Term => [`Cursors/${c}Aim`, c])] },
    { k: "aimOutline", t: ["Menu/CrosshairOutline", "Crosshair outline"], ways: [LEVEL.off, LEVEL.on] },
  ] },
  controls: { t: ["controls", "Controls"], rows: [] }, // (filled below)
};

// ---------- Keys ----------
/** What a key does: its number here, the game's name for it [data: I2Languages ControlMapper], and the key it starts with */
export const ACTIONS: [string, string, string][] = [
  ["MoveUp", "Move forward", "w"], ["MoveBackward", "Move backward", "s"], ["MoveLeft", "Move left", "a"], ["MoveRight", "Move right", "d"],
  ["ObjectInteract", "Interact with object", "e"], ["UseOffHand", "Use off-hand", " "], ["Rotate", "Rotate / resize", "r"],
  ["ToggleInventory", "Toggle inventory", "tab"], ["ToggleMap", "Toggle map", "m"],
  ...Array.from({ length: 10 }, (_, i): [string, string, string] => [`EquipSlot${i + 1}`, `Equip slot ${i + 1}`, String((i + 1) % 10)]),
];
export const keys: Record<string, string> = {}; // only what differs from the start
PAGES.controls.rows = [...ACTIONS.map(([id, en]): Row => ({ t: [`ControlMapper/${id}`, en], key: id })), { t: ["ControlMapper/restoreDefaultsButtonLabel", "Restore Defaults"], run: "defaults" }];
const first = (id: string) => ACTIONS.find((a) => a[0] === id)![2];
export const keyOf = (id: string) => keys[id] ?? first(id);
/** the key as it is written on the screen */
export const keyName = (id: string) => { const k = keyOf(id); return k === " " ? "Space" : k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1); };
/** The key a press stands for: the starting key of what it is set to, or nothing when its old use has moved to another key */
export function gameKey(k: string): string {
  const a = ACTIONS.find(([id]) => keyOf(id) === k);
  return a ? a[2] : ACTIONS.some((b) => b[2] === k) ? "" : k;
}
/** Gives an action a key; whoever had it takes the old one [approximation: the game asks first]. Escape stays the menu's */
export function setKey(id: string, k: string): boolean {
  if (!k || k === "escape" || /^f\d+$/.test(k) || ["shift", "control", "alt", "meta", "dead", "process", "unidentified"].includes(k)) return false;
  const old = keyOf(id), had = ACTIONS.find(([o]) => o !== id && keyOf(o) === k);
  const put = (i: string, to: string) => { if (first(i) === to) delete keys[i]; else keys[i] = to; };
  if (had) put(had[0], old);
  put(id, k);
  save();
  return true;
}
export function resetKeys() { for (const k of Object.keys(keys)) delete keys[k]; save(); }

// ---------- Keeping and changing them ----------
const KEY = "cavekit-prefs", VERSION = 2;
export const ROWS = Object.values(PAGES).flatMap((p) => p.rows).filter((r): r is Row & { k: keyof Prefs } => !!r.k);
const rowOf = (k: keyof Prefs) => ROWS.find((r) => r.k === k)!;
const range = (r: Row): [number, number] => (r.ways ? [0, r.ways.length - 1] : [r.min!, r.min! + r.steps! * r.size!]);
const snap = (r: Row, v: number) => { const [a, b] = range(r), s = r.ways ? 1 : r.size!; return Math.min(b, Math.max(a, Math.round((Math.round((v - a) / s) * s + a) * 1000) / 1000)); };
function save() { try { localStorage.setItem(KEY, JSON.stringify({ ...prefs, keys, v: VERSION })); } catch { /* storage blocked */ } }
/** Takes over what is saved, leaving out anything that isn't one of these options. */
export function readPrefs(text: string | null) {
  let saved: Record<string, unknown> = {};
  try { saved = JSON.parse(text ?? "{}") ?? {}; } catch { /* not readable: the defaults stay */ }
  for (const r of ROWS) {
    let v = saved[r.k];
    if (typeof v !== typeof prefs[r.k] || (typeof v === "number" && !Number.isFinite(v))) continue;
    // before there were pages, full volume was as loud as the game's middle now
    if (saved.v === undefined && (r.k === "music" || r.k === "sfx")) v = Math.min(1, v as number) / 2;
    (prefs as Record<string, unknown>)[r.k] = typeof v === "number" ? snap(r, v) : v;
  }
  if (saved.keys && typeof saved.keys === "object") for (const [id] of ACTIONS) { const k = (saved.keys as Record<string, unknown>)[id]; if (typeof k === "string" && k) keys[id] = k; }
}
/** how many of a slider's marks are filled */
export const marks = (r: Row) => Math.round(((prefs[r.k!] as number) - r.min!) / r.size!);
export function setMarks(r: Row, n: number) { (prefs as Record<string, unknown>)[r.k!] = snap(r, r.min! + n * r.size!); save(); }
const before: Record<string, number> = {};
/** Turns an option over: a switch the other way, a choice on or back and round again, a slider a mark up or down; pressing a volume
 *  (way 0) turns it off, and back to what it was [decompiled: RadicalOptionsMenuOption_Volume.OnActivated] */
export function changePref(k: keyof Prefs, way: -1 | 0 | 1) {
  const p = prefs as Record<string, number | boolean>, v = p[k], r = rowOf(k);
  if (typeof v === "boolean") p[k] = !v;
  else if (r.ways) p[k] = (v + (way || 1) + r.ways.length) % r.ways.length;
  else if (way) { setMarks(r, marks(r) + way); return; }
  else if (r.min === 0) { const n = marks(r); if (n) before[k] = n; setMarks(r, n ? 0 : before[k] ?? 5); return; }
  save();
}
try { readPrefs(localStorage.getItem(KEY)); } catch { /* no storage here */ }
prefs.ui = true; // back at every start [decompiled: PrefsManager 1578]
