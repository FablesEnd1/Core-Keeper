// The messages at the bottom left: new items, catches, extra items, talent points, souls... [decompiled: ChatWindow.AddInfoText;
// data: ChatMessageText*.prefab, I2Languages]. Each comes in at the bottom, pushes the older ones up and is gone after 4 s, the Core's after 12.
import { RARITY_TEXT, say } from "./hover";

export const MESSAGE = { life: 4, width: 8.5, top: 10 }; // seconds; tiles wide; tiles up, where one is taken away
const YELLOW = 0xffe339, GOLD = 0xffb428, BLUE = 0x6bf5fa, RED = 0xff393b;
// the game's word for it, ours, its colour (none: the item's rarity's) and how long it stays [data: fadeOutTime]
const KINDS = {
  newItem: ["newItem", "New item: {0}"],
  caught: ["caughtItem", "Caught: {0}"],
  extra: ["additionalItemGained", "Gained {0} extra {1}!"],
  gained: ["gainedItem", "Gained {0}!"],
  talent: ["newTalentPoint", "New talent point available in {0}!", YELLOW],
  soul: ["gainedSoul", "Gained soul of {0}!", GOLD],
  pet: ["petLeveledUp", "Pet reached level {0}!", BLUE],
  worn: ["durabilityLost", "Some durability on equipment was lost.", RED],
  core: ["TheCore/TalkToTheCore", "A whisper echoes from the Core...", GOLD, 12],
  lost: ["hardcoreDeathMessage", "You died. Character has been lost.", RED],
} as const;
export type MessageKind = keyof typeof KINDS;
export type Message = { text: string; color: number; t: number; life: number };

export const message = (kind: MessageKind, words: (string | number)[] = [], rarity = 0): Message => {
  const [term, ours, color, life = MESSAGE.life] = KINDS[kind] as readonly [string, string, number?, number?];
  return { text: say(term, ours, ...words), color: color ?? RARITY_TEXT[rarity + 1] ?? 0xffffff, t: 0, life };
};
/** How much of it shows after t seconds: all of it for 3.2, then it goes in 0.8 [data: PugTextEffectMaxFade fadeOutCurve, fadeOutTime 4]. */
export const messageAlpha = (t: number, life = MESSAGE.life): number => {
  const k = (t / life - 0.8) / 0.2;
  if (k <= 0) return 1;
  if (k >= 1) return 0;
  return 2 * k ** 3 - 3 * k ** 2 + 1 - 0.2 * (k ** 3 - k ** 2);
};
/** All of them a little older; the ones that are over go. */
export const ageMessages = (list: Message[], dt: number) => {
  for (const m of list) m.t += dt;
  for (let i = list.length - 1; i >= 0; i--) if (list[i].t >= list[i].life) list.splice(i, 1);
};
