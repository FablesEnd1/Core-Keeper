// The game fills the screen, as the real one does when it starts. A browser only allows that right after a press, so it happens
// at the first one on the title screen [ours]. The Window mode setting says whether it does, and is kept.
import { isPhone } from "./phone";
import { changePref, prefs } from "./prefs";

type Keys = { lock?: (keys: string[]) => Promise<void> };
let armed = false, left = false, locked = false;
export const canFill = () => typeof document !== "undefined" && !!document.fullscreenEnabled;
const filled = () => !!document.fullscreenElement;
/** Whether a press should fill the screen now. `left`: they went out of it themselves, which holds until the next start */
export const wantsFill = (s: { on: boolean; can: boolean; filled: boolean; left: boolean; key?: string }) =>
  s.on && s.can && !s.filled && !s.left && !(s.key !== undefined && (s.key === "Escape" || /^F\d+$/.test(s.key) || ["Shift", "Control", "Alt", "Meta"].includes(s.key)));

async function fill() {
  try { await document.documentElement.requestFullscreen({ navigationUI: "hide" }); } catch { return; }
  if (isPhone()) try { await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.("landscape"); } catch { /* it turns with the phone */ }
  // Escape stays the game's own key where the browser can do that (holding it still leaves); elsewhere it leaves at once
  try { const k = (navigator as unknown as { keyboard?: Keys }).keyboard; if (k?.lock) { await k.lock(["Escape"]); locked = true; } } catch { locked = false; }
}
/** Turns it over from the settings page */
export function flipFill() {
  const on = !filled();
  if (prefs.full !== on) changePref("full", 0);
  left = !on;
  if (on) void fill(); else void document.exitFullscreen().catch(() => {});
}
/** From here on a press fills the screen (called when the title screen is up: choosing files would throw it out again) */
export function armFill() {
  if (armed || !canFill()) return;
  armed = true;
  const press = (e: Event) => {
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    if (wantsFill({ on: prefs.full, can: true, filled: filled(), left, key: e instanceof KeyboardEvent ? e.key : undefined })) void fill();
  };
  // (after the press has done its own work, so that the Window mode line isn't turned over twice)
  addEventListener("pointerup", press); addEventListener("keyup", press);
  // where Escape can't be the game's own, it both opens the menu and leaves: the next press fills the screen again
  document.addEventListener("fullscreenchange", () => { if (!filled() && locked) left = true; });
}
