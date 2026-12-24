// The player's own options, kept in this browser [decompiled: PrefsManager, PrefsData; the defaults are the game's]
export const prefs = {
  music: 1, sfx: 1, // [approximation: the volume goes straight with the setting; full is how loud it was before]
  shake: true, damage: true, minimap: true, keyHints: true, arrows: true, numbers: true, hints: true,
};
type Prefs = typeof prefs;
/** The options in the Settings screen: what they change, their name in the game's texts, and its English [data: I2Languages]. */
export const OPTIONS: [keyof Prefs, string, string][] = [
  ["music", "settingMusicVol", "Music"], ["sfx", "settingSfxVol", "SFX"], ["shake", "settingScreenShakes", "Screen shakes"],
  ["damage", "Menu/ShowDamageNumbers", "Show damage numbers"], ["minimap", "Menu/ShowMinimap", "Show minimap"],
  ["keyHints", "Menu/ShowKeyHints", "Show key hints"], ["arrows", "Menu/ShowHotbarArrows", "Show hotbar arrows"],
  ["numbers", "Menu/ShowHotbarKeyboardNumbersPC", "Show keyboard numbers on hotbar"], ["hints", "Menu/EnableTutorial", "In-game hints"],
];
const KEY = "cavekit-prefs";
/** Takes over what is saved, leaving out anything that isn't one of these options. */
export function readPrefs(text: string | null) {
  let saved: Record<string, unknown> = {};
  try { saved = JSON.parse(text ?? "{}") ?? {}; } catch { /* not readable: the defaults stay */ }
  for (const [k] of OPTIONS) {
    const v = saved[k];
    if (typeof v !== typeof prefs[k]) continue;
    (prefs as Record<string, unknown>)[k] = typeof v === "number" ? Math.min(1, Math.max(0, v)) : v;
  }
}
/** Turns an option over; a volume goes a tenth up or down, and round again when it is clicked (way 0). */
export function changePref(k: keyof Prefs, way: -1 | 0 | 1) {
  const p = prefs as Record<string, number | boolean>, v = p[k];
  if (typeof v === "boolean") p[k] = !v;
  else {
    const n = Math.round(v * 10) + (way || 1);
    p[k] = (way ? Math.min(10, Math.max(0, n)) : n > 10 ? 0 : n) / 10;
  }
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage blocked */ }
}
try { readPrefs(localStorage.getItem(KEY)); } catch { /* no storage here */ }
