/** A phone's screen is smaller than the game's picture: the page is laid out bigger and shown smaller, so that all of it fits. */
export const PHONE = { w: 960, h: 540 };
export const pageWidth = (w: number, h: number) => Math.max(PHONE.w, Math.ceil((PHONE.h * w) / h) + 1);
let phone: boolean | undefined;
export const isPhone = () => (phone ??= typeof matchMedia !== "undefined" && matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) < PHONE.h);
let laid = 0;
function layPhone() {
  if (document.activeElement instanceof HTMLInputElement) return; // (the keyboard is up: it isn't the screen that shrank)
  const w = pageWidth(innerWidth, innerHeight);
  if (Math.abs(w - laid) < 3) return;
  laid = w;
  document.querySelector('meta[name="viewport"]')?.setAttribute("content", `width=${w}, user-scalable=no`);
}
let fitted = false;
/** From here on the page keeps fitting the phone, whichever way it is held (called when the title screen is up) */
export function fitPhone() {
  if (fitted || !isPhone()) return;
  fitted = true; layPhone(); addEventListener("resize", layPhone);
}

// How many screen pixels one of the UI's pixels takes: the game's screen is 480 x 270 of them and always 16:9 [data], ours can be any
// shape. The UI reaches 7.87 units from the middle (the hotbar's lower edge), so a lower window gets a smaller UI, not a cut one [ours].
export const UI_TALL = 2 * 7.875 * 16;
export const uiScale = (w: number, h: number, phone: boolean) =>
  Math.max(1, phone ? Math.floor(Math.min(w / 480, h / 270)) : Math.min(Math.round(w / 480), Math.floor(h / UI_TALL)));
