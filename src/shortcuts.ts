// The window beside the bag that tells which buttons do what [data: Main Manager > ShortCutsWindow, ShortCutEntry; decompiled: ShortCutsWindow]
import { padSign } from "./gamepad";
import { say } from "./hover";

export type ShortcutMode = "" | "lock" | "trash";
// x, y: its middle at its smallest, w, h: its size then; pad: above each thing you can do, gap: between that and its keys, last: above the last;
// end: below it all; most: from this height on it moves up
export const SHORTCUTS = { x: -11.8125, y: 2.5625, w: 6, h: 3.25, title: 1.1295, left: -2.6875, top: 0.875, wrap: 5.2, pad: 0.375, gap: 0.0625, last: 0.5, end: 0.25, most: 12.125, does: 0xa5cada, keys: 0x2d96ff, alpha: 0.953 };
export const SHORTCUT_LOOK: Record<ShortcutMode, { back: number; title: number }> = {
  "": { back: 0xbcbcbc, title: 0xffffff }, trash: { back: 0xff0100, title: 0xa80000 }, lock: { back: 0xf1ff00, title: 0xdbcc47 },
};
export type ShortcutLine = { text: string; color: number; before: number };

export const shortcutTitle = (mode: ShortcutMode) =>
  mode === "lock" ? say("Menu/UiItemLockTitle", "Item Locking") : mode === "trash" ? say("Menu/UiQuickTrashTitle", "Item Removal") : say("shortcutsPC", "Shortcuts");
/** What it says. */
export function shortcutLines(mode: ShortcutMode, pad = false): ShortcutLine[] {
  const S = SHORTCUTS, plain = (text: string) => ({ text, color: 0xffffff, before: S.pad });
  if (mode === "lock") return [say("Menu/UiItemLockLine1", "Tap items to lock them in place."), say("Menu/UiItemLockLine2", "Locked items are blocked from quick stacking or sorting."), say("Menu/UiItemLockLine3", "Tap again to unlock.")].map(plain);
  if (mode === "trash") return [say("Menu/UiQuickTrashLine1", "Select items to send to the trash slot."), say("Menu/UiQuickTrashLine2", "Tap another slot or the trash icon to delete the item."), say("Menu/UiQuickTrashLine3", "Deleted items are permanently removed.")].map(plain);
  const all: [string, string][] = pad ? [
    [say("pickUpOne", "Pick up one:"), padSign("rb")], [say("pickUpHalf", "Pick up half:"), padSign("lb")], [say("dropToWorld", "Drop item:"), padSign("lt")],
    [say("quickMove", "Quick stash:"), padSign("rt")], [say("holdToCompareWithKey", "Compare equipment:"), padSign("rs")], [say("toggleShortcuts", "Toggle this window:"), padSign("ls")],
  ] : [
    [say("pickUpOne", "Pick up one:"), "Right Click"], [say("pickUpHalf", "Pick up half:"), "Shift + Right Click"],
    [say("quickMove", "Quick stash:"), "Shift + Left Click"], [say("holdToCompareWithKey", "Compare equipment:"), "Ctrl"],
    [say("toggleShortcuts", "Toggle this window:"), "S"],
  ];
  return all.flatMap(([does, key], i) => [{ text: does, color: S.does, before: i === all.length - 1 ? S.last : S.pad }, { text: key, color: S.keys, before: S.gap }]);
}
/** Where each line goes, down from the top of the list, and how tall the window gets. lh: a line's height. */
export function shortcutLayout(lines: ShortcutLine[], wrap: (s: string, max: number) => string[], lh: number) {
  const out: { text: string; y: number; color: number }[] = [];
  let at = 0;
  for (const l of lines) { at -= l.before; for (const text of wrap(l.text, SHORTCUTS.wrap)) { out.push({ text, y: at - lh / 2, color: l.color }); at -= lh; } }
  const h = -at + lh + SHORTCUTS.end;
  return { rows: out, h, up: Math.max(0, h - SHORTCUTS.most) };
}
