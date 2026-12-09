import { ASSETS_KEY, BODY_OFFSET_Y, GAME_SUBTITLE, GAME_TITLE, HAIR_STYLES, WORLDS_KEY } from "./config";
import { type Look, buildCharacter, defaultLook, getPalettes, lookFromSave, normalizeLook } from "./character";
import { dbDelete, dbGet, dbSet } from "./db";
import { MENU_ROLES, MENU_TERMS, type MenuNode } from "./menuLayout";
import { type DrawItem, PPU, type Res, SCREEN_H, SCREEN_W, View, capitalize, drawTextPx, drawView, flush, loadMenuRes, textHeight } from "./menuUI";

// ---------- Title screen, characters and worlds ----------
// mode: the game's WorldMode (0 normal, 1 hard, 2 creative, 4 casual); params: the world tab's
// generation settings (0 off .. 4 extreme), kept with the world
export type WorldMeta = { id: string; name: string; seed: number; created: number; played: number; slot?: number; mode?: number; params?: number[] };
// Characters are kept apart from worlds, like the game: a character carries its own look,
// inventory and skills into any world.
export type CharMeta = { id: string; name: string; look: Look; created: number; played: number; slot?: number; role?: number };
export const CHARACTERS_KEY = "characters";
export async function loadCharacters(): Promise<CharMeta[]> {
  try {
    return ((await dbGet(CHARACTERS_KEY)) as CharMeta[] | undefined) ?? [];
  } catch {
    return [];
  }
}
export async function saveCharacters(list: CharMeta[]) {
  try {
    await dbSet(CHARACTERS_KEY, list);
  } catch (err) {
    console.warn("Could not save character list:", err);
  }
}

export async function loadWorlds(): Promise<WorldMeta[]> {
  try {
    return ((await dbGet(WORLDS_KEY)) as WorldMeta[] | undefined) ?? [];
  } catch {
    return [];
  }
}
export async function saveWorlds(list: WorldMeta[]) {
  try {
    await dbSet(WORLDS_KEY, list);
  } catch (err) {
    console.warn("Could not save world list:", err);
  }
}
// A typed number is used as-is; any other text is turned into a number; blank means random
export function parseSeed(text: string): number {
  const t = text.trim();
  if (t === "") return (Math.random() * 2 ** 31) | 0;
  if (/^-?\d+$/.test(t)) return Number(t) | 0;
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h | 0;
}

// Both lists hold 30 slots [decompiled: ChooseCharacterMenu.VisibleSlots, SelectWorldMenu.SetupSaveSlots]
const SLOTS = 30;
// Give every saved entry a slot (older saves had none): the first free ones, oldest first
function assignSlots<T extends { slot?: number; created: number }>(list: T[]): boolean {
  const used = new Set(list.map((x) => x.slot).filter((s) => s !== undefined));
  let changed = false;
  for (const x of [...list].sort((a, b) => a.created - b.created)) {
    if (x.slot !== undefined) continue;
    let s = 0;
    while (used.has(s)) s++;
    x.slot = s;
    used.add(s);
    changed = true;
  }
  return changed;
}

// Menu option text colors [decompiled: PugTextEffectMenuOption SELECTED_TEXT_COLOR,
// UNSELECTED_TEXT_COLOR, UNSELECTABLE_TEXT_COLOR]
const SELECTED = [0.647, 0.792, 0.855, 1];
const UNSELECTED = [0.5, 0.5, 0.5, 0.725];
const UNSELECTABLE = [45 / 106, 0.1742168, 0.18354, 1];
// World mode colors by mode [data: TextManager modeColors: normal, hard, creative, casual]
const MODE_COLORS: Record<number, number[]> = { 0: [1, 1, 1, 1], 1: [1, 0.1294, 0.1294, 1], 2: [0, 0.614, 1, 1], 4: [0.0688, 0.8585, 0.2691, 1] };
// the game-mode choices in order [decompiled: SelectWorldModeOption difficultyLevels / names / descs]
const MODES = [0, 1, 2, 4];
const MODE_TERM: Record<number, string> = { 0: "NormalMode", 1: "HardMode", 2: "CreativeMode", 4: "CasualMode" };
// world generation levels [decompiled: SelectParamValueOption.levels]
const PARAM_TERMS = ["Menu/ParamOff", "Menu/ParamLow", "Menu/ParamNormal", "Menu/ParamHigh", "Menu/ParamExtreme"];
const term = (k: string, d = k) => MENU_TERMS[k] ?? d;

type Screen = {
  draw(items: DrawItem[], t: number): void;
  click(x: number, y: number): void;
  key?(e: KeyboardEvent): void;
  wheel?(dy: number): void;
  back?(): void;
  // the text field being typed into, if any (typing goes through a hidden input)
  text?: { get(): string; set(s: string): void; max: number };
};

// Shows the title screen; resolves with the character and world the player chose or created
export function showMenu(assets: Record<string, ArrayBuffer>): Promise<{ world: WorldMeta; character: CharMeta }> {
  return new Promise((resolve) => {
    document.title = `${GAME_TITLE} ${GAME_SUBTITLE}`;
    document.body.style.margin = "0";
    document.body.style.background = "#000";
    const root = document.createElement("div");
    root.style.cssText = "position:fixed;inset:0;background:#000;display:flex;align-items:center;justify-content:center;z-index:10;user-select:none";
    const canvas = document.createElement("canvas");
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    canvas.style.imageRendering = "pixelated";
    root.appendChild(canvas);
    document.body.appendChild(root);
    const ctx = canvas.getContext("2d")!;
    let k = 1;
    const fit = () => {
      k = Math.max(1, Math.floor(Math.min(innerWidth / SCREEN_W, innerHeight / SCREEN_H)));
      canvas.width = SCREEN_W * k;
      canvas.height = SCREEN_H * k;
    };
    fit();
    addEventListener("resize", fit);

    let res: Res | null = null;
    let screen: Screen | null = null;
    let mouse = { x: -1, y: -1 };
    let running = true;
    const items: DrawItem[] = [];
    const frame = (t: number) => {
      if (!running) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      if (res && screen) {
        screen.draw(items, t / 1000);
        flush(ctx, items);
      }
      syncField();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    // Typing goes into a hidden input (works with any keyboard, including on-screen ones); what
    // the game's fonts can't draw is dropped
    const field = document.createElement("input");
    field.style.cssText = "position:absolute;left:-9999px;top:0;opacity:0";
    field.autocomplete = "off";
    root.appendChild(field);
    const syncField = () => {
      const t = screen?.text;
      if (!t) { if (document.activeElement === field) field.blur(); return; }
      if (field.value !== t.get()) field.value = t.get();
      if (document.activeElement !== field) field.focus({ preventScroll: true });
    };
    field.addEventListener("input", () => {
      const t = screen?.text;
      if (!t) return;
      const f = res?.fonts.get("boldMedium");
      const clean = [...field.value].filter((ch) => (ch === " " ? true : !f || f.glyphs.has(ch))).join("").replace(/^ +/, "").slice(0, t.max);
      t.set(clean);
      field.value = clean;
    });
    if (import.meta.env.DEV) (window as any).__menu = { get screen() { return screen; }, get mouse() { return mouse; } };
    const toGame = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * SCREEN_W, y: ((e.clientY - r.top) / r.height) * SCREEN_H };
    };
    canvas.addEventListener("mousemove", (e) => { mouse = toGame(e); });
    canvas.addEventListener("mouseleave", () => { mouse = { x: -1, y: -1 }; });
    // lay the screen out for the pointer's position before handling a press (hit boxes come from
    // drawing, and a hidden tab may not have drawn the newest screen yet)
    const layout = () => {
      if (!res || !screen) return;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      screen.draw(items, performance.now() / 1000);
      flush(ctx, items);
    };
    canvas.addEventListener("mousedown", (e) => {
      mouse = toGame(e);
      layout();
      if (e.button === 2) screen?.back?.();
      else if (e.button === 0) screen?.click(mouse.x, mouse.y);
      // keep the hidden text field focused after the press (the canvas would take the focus)
      e.preventDefault();
      setTimeout(syncField, 0);
    });
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("wheel", (e) => { e.preventDefault(); screen?.wheel?.(Math.sign(e.deltaY)); }, { passive: false });
    const onKey = (e: KeyboardEvent) => {
      if (!screen) return;
      if (e.key === "Escape") { screen.back?.(); return; }
      screen.key?.(e);
    };
    addEventListener("keydown", onKey);
    // bring characters over from the player's own Core Keeper saves: drop a save file on the screen
    root.addEventListener("dragover", (e) => e.preventDefault());
    root.addEventListener("drop", async (e) => {
      e.preventDefault();
      const list = await loadCharacters();
      assignSlots(list);
      let added = 0;
      for (const f of Array.from(e.dataTransfer?.files ?? [])) {
        const got = lookFromSave(await f.text(), assets);
        if (!got) continue;
        const used = new Set(list.map((c) => c.slot));
        let slot = 0;
        while (used.has(slot)) slot++;
        if (slot >= SLOTS) break;
        const now = Date.now();
        list.push({ id: newId(), name: got.name || `Explorer ${slot + 1}`, look: got.look, created: now, played: now - 1, slot });
        added++;
      }
      if (added) { await saveCharacters(list); characterScreen(); }
    });

    let character: CharMeta | null = null;
    const finish = (w: WorldMeta) => {
      running = false;
      removeEventListener("keydown", onKey);
      removeEventListener("resize", fit);
      root.remove();
      resolve({ world: w, character: character! });
    };
    const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const over = (v: View, i: number, pad = 0) => v.hit(i, mouse.x, mouse.y, pad);

    // a character's sheet, built once per look from the player's own sprites
    const sheets = new Map<string, HTMLCanvasElement | null>();
    const sheetOf = (look: Look) => {
      const key = JSON.stringify(look);
      if (!sheets.has(key)) {
        sheets.set(key, null);
        buildCharacter(assets, look).then((c) => sheets.set(key, c)).catch(() => {});
      }
      return sheets.get(key) ?? null;
    };
    // draw a standing character with its root (feet) at world (wx, wy) units, at a scale.
    // The body's center sits BODY_OFFSET_Y pixels above the root [data: Player.prefab SROffset].
    // dir: 0 down, 1 right, 2 up, 3 left (the right frame mirrored) [data: PLAYER_ANIM idle].
    const drawPlayer = (items: DrawItem[], look: Look, wx: number, wy: number, scale: number, order: number, dir = 0, clip?: [number, number]) => {
      const sheet = sheetOf(look);
      if (!sheet) return;
      const col = dir === 2 ? 2 : dir === 0 ? 0 : 1;
      const cx = SCREEN_W / 2 + wx * PPU, cy = SCREEN_H / 2 - wy * PPU - BODY_OFFSET_Y * scale;
      const s = 26 * scale;
      const left = Math.round(cx - s / 2), top = Math.round(cy - s / 2);
      items.push({ o: order, seq: 1e9, f: (c) => {
        c.save();
        if (clip) { c.beginPath(); c.rect(0, clip[0], SCREEN_W, clip[1] - clip[0]); c.clip(); }
        if (dir === 3) { c.translate(left * 2 + s, 0); c.scale(-1, 1); }
        c.drawImage(sheet, col * 26, 0, 26, 26, left, top, s, s);
        c.restore();
      } });
    };
    // world position of a node (units), following its parents
    const worldPos = (v: View, i: number, ox = 0, oy = 0) => {
      const chain: number[] = [];
      for (let j = i; j >= 0; j = v.n[j].p) chain.unshift(j);
      let x = ox, y = oy, sx = 1, sy = 1;
      for (const j of chain) { x += v.n[j].x * sx; y += v.n[j].y * sy; sx *= v.n[j].sx ?? 1; sy *= v.n[j].sy ?? 1; }
      return { x, y, sx, sy };
    };
    // a sprite's "(1)" highlight child and "overlay"/"selectedMarker" show only under the mouse
    const hoverParts = (v: View, i: number, on: boolean) => {
      for (const c of v.kids[i]) {
        const n = v.n[c].n;
        if (n.endsWith("(1)") || n === "overlay" || n === "selectedMarker" || n === "selectBackground" || n === "selectedBackground") v.show(c, on);
      }
    };
    const blinkOn = (t: number) => Math.floor(t * 2) % 2 === 0;

    // ---------- Title [data: Scenes/Title.unity; Background_TITLE.prefab] ----------
    const titleScreen = () => {
      const bg = new View("titleBackground"), logo = new View("titleLogo"), legal = new View("titleLegal");
      const menu = new View("mainMenu");
      menu.show(menu.roots[0], true);
      // the options this edition has: Start Game, and the edition's own "Change game files" in the
      // Quit slot. The menu stacks its shown options 1.3 units apart, centered on its start
      // position [decompiled: RadicalMenu.UpdatePosition; data: Main menu menuEntryVirtualHeight 1.3,
      // menuEntryStartPositionY 0]
      const start = menu.at("container/multiplayer"), files = menu.at("container/quit");
      menu.text(files, "Change game files");
      const shown = [start, files];
      for (const c of menu.kids[menu.at("container")]) menu.show(c, shown.includes(c));
      let y = 0.5 * 1.3 * shown.length;
      for (const i of shown) { menu.n[i].x = 0; menu.n[i].y = y; y -= 1.3; }
      let sel = 0;
      const actions = [() => characterScreen(), () => dbDelete(ASSETS_KEY).then(() => location.reload())];
      screen = {
        draw(items) {
          drawView(items, res!, bg);
          drawView(items, res!, logo);
          drawView(items, res!, legal);
          shown.forEach((i, n) => { if (over(menu, i, 2)) sel = n; });
          shown.forEach((i, n) => { menu.tint[i] = n === sel ? SELECTED : UNSELECTED; });
          drawView(items, res!, menu);
        },
        click(x, y) { shown.forEach((i, n) => { if (menu.hit(i, x, y, 2)) actions[n](); }); },
        key(e) {
          if (e.key === "ArrowDown" || e.key === "s") sel = (sel + 1) % shown.length;
          else if (e.key === "ArrowUp" || e.key === "w") sel = (sel + shown.length - 1) % shown.length;
          else if (e.key === "Enter" || e.key === " ") actions[sel]();
        },
      };
    };

    // a confirm box over the current screen ("Delete progress?" / Cancel / Delete)
    // [decompiled: SaveSlotDeleteOption, WorldSlotDeleteOption: resetSaveDataDialogue with the
    // options cancelDialogue and delete; the box's own layout is not ported: drawn with the
    // menu border and the bold medium font]
    const confirm = (under: Screen, onYes: () => void) => {
      const box = new View([
        { n: "box", p: -1, x: 0, y: 1, sr: { s: "32x32_menu_border", o: 20000, m: 1, w: 12, h: 4.5 } },
        // filled with the menus' background blue [data: menu background tint (0.09, 0.153, 0.2)]
        { n: "fill", p: 0, x: 0, y: 0, sx: 12 * 16 - 4, sy: 4.5 * 16 - 4, sr: { s: "white_pixel", o: 19999.5, c: [0.0902, 0.1529, 0.2, 1] } },
      ] as MenuNode[]);
      const opts = [term("cancelDialogue", "Cancel"), term("delete", "Delete")];
      const boxes: ([number, number, number, number] | undefined)[] = [];
      let sel = 0;
      screen = {
        draw(items, t) {
          under.draw(items, t);
          items.push({ o: 19999, seq: 0, f: (c) => { c.fillStyle = "rgba(0,0,0,0.6)"; c.fillRect(0, 0, SCREEN_W, SCREEN_H); } });
          drawView(items, res!, box);
          items.push({ o: 20001, seq: 0, f: (c) => {
            drawTextPx(c, res!, "boldMedium", term("resetSaveDataDialogue", "Delete progress?"), SCREEN_W / 2, SCREEN_H / 2 - 30, 1, 1, [1, 1, 1, 1]);
            opts.forEach((s, n) => {
              const x = SCREEN_W / 2 + (n === 0 ? -40 : 40);
              const hovered = boxes[n] && mouse.x >= boxes[n]![0] - 4 && mouse.x < boxes[n]![2] + 4 && mouse.y >= boxes[n]![1] - 3 && mouse.y < boxes[n]![3] + 3;
              if (hovered) sel = n;
              boxes[n] = drawTextPx(c, res!, "boldMedium", s.toUpperCase(), x, SCREEN_H / 2 - 4, 1, 1, n === sel ? SELECTED : UNSELECTED);
            });
          } });
        },
        click(x, y) {
          boxes.forEach((b, n) => {
            if (b && x >= b[0] - 4 && x < b[2] + 4 && y >= b[1] - 3 && y < b[3] + 3) { if (n === 1) onYes(); else screen = under; }
          });
        },
        key(e) {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") sel = 1 - sel;
          else if (e.key === "Enter") { if (sel === 1) onYes(); else screen = under; }
        },
        back() { screen = under; },
      };
    };

    // A scrolling list of slots under a title, like ChooseCharacterMenu / SelectWorldMenu: slot k's
    // options sit at menuEntryStartPositionY - k * menuEntryVirtualHeight inside the list's
    // container [decompiled: ChooseCharacterMenu / SelectWorldMenu.UpdatePosition]
    const slotList = (v: View, slotRoot: number, step: number) => {
      const slot = new View(v.subtree(slotRoot));
      // hide the prefab's own slots: they are drawn one by one below
      v.show(v.n[slotRoot].p, false);
      const base = worldPos(v, v.n[slotRoot].p);
      // what lies above the title's bottom edge or below the screen is cut off [data: topMask / botMask]
      const titleBottom = SCREEN_H / 2 - (6.505 - 0.0625 - 0.85) * PPU;
      const clip: [number, number] = [Math.round(titleBottom), SCREEN_H];
      let scroll = 0;
      const visible = (SCREEN_H - clip[0]) / PPU;
      const maxScroll = Math.max(0, SLOTS * step + 1 - visible);
      const slotY = (k: number) => base.y - 1 - k * step + scroll;
      return {
        slot, clip, slotY, base,
        wheel(dy: number) { scroll = Math.max(0, Math.min(maxScroll, scroll + dy * step)); },
        // the scroll bar's handle runs down the bar as the list scrolls [data: ScrollBar]
        bar() {
          const bi = v.at("ScrollBar");
          if (bi < 0) return;
          const handle = v.find("Handle", bi);
          const len = 1.75 * 2; // the bar spans about its scaled length either side of its middle
          if (handle >= 0) v.n[handle].y = maxScroll ? len / 2 - (scroll / maxScroll) * len : 0;
        },
        ensure(k: number) {
          const y = slotY(k);
          const top = (SCREEN_H / 2 - clip[0]) / PPU, bottom = -SCREEN_H / 2 / PPU;
          if (y + 1 > top) scroll -= y + 1 - top;
          else if (y - 1.2 < bottom) scroll += bottom - (y - 1.2);
          scroll = Math.max(0, Math.min(maxScroll, scroll));
        },
      };
    };

    // ---------- Select character [data: ChooseCharacterMenu.prefab, SaveSlot.prefab] ----------
    const characterScreen = async () => {
      const chars = await loadCharacters();
      if (assignSlots(chars)) await saveCharacters(chars);
      const v = new View("chooseCharacter");
      const list = slotList(v, v.find("SaveSlot"), 2.1875);
      const s = list.slot;
      const play = s.at("SaveSlotPlayOption"), del = s.at("SaveSlotDeleteOption");
      const bgI = s.at("background", play), text = s.at("text", play), buttons = s.at("buttons", play);
      const nameI = s.at("characterName", buttons), typeI = s.at("characterType", buttons);
      const health = s.at("PlayerHealthBar", play), souls = s.at("souls", play), root = s.at("playerRoot", play);
      const slotNum = s.find("number");
      const healthNum = s.find("healthTextNumber", health), barrier = s.find("barrierTextNumber", health);
      s.show(barrier, false);
      s.text(healthNum, "100/100");
      for (let n = 1; n <= 6; n++) s.show(s.find(`soul${n}`, souls), false); // no souls collected [decompiled: HasCollectedSoul]
      s.show(souls, false);
      const bySlot = new Map(chars.map((c) => [c.slot!, c]));
      const hits: { k: number; play?: [number, number, number, number]; del?: [number, number, number, number] }[] = [];
      let sel = 0, onDelete = false;
      const choose = async (k: number) => {
        const c = bySlot.get(k);
        if (!c) { customizeScreen(k); return; }
        c.played = Date.now();
        await saveCharacters(chars);
        character = c;
        worldScreen();
      };
      const remove = (k: number) => {
        const c = bySlot.get(k);
        if (!c) return;
        confirm(screen!, async () => {
          await saveCharacters(chars.filter((x) => x.id !== c.id));
          await dbDelete(`char:${c.id}`).catch(() => {});
          characterScreen();
        });
      };
      screen = {
        draw(items) {
          list.bar();
          drawView(items, res!, v);
          hits.length = 0;
          for (let kk = 0; kk < SLOTS; kk++) {
            const y = list.slotY(kk);
            if (y - 1.5 > (SCREEN_H / 2 - list.clip[0]) / PPU || y + 1.5 < -SCREEN_H / 2 / PPU) continue;
            const c = bySlot.get(kk);
            // an empty slot shows "Character slot"; a filled one its name, type, health and character
            // [decompiled: SaveSlotPlayOption.UpdateSlot]
            s.text(slotNum, String(kk + 1));
            s.text(text, c ? " " : term("Menu/CharacterSlot", "Character slot"));
            s.show(buttons, !!c);
            s.show(health, !!c);
            if (c) { s.text(nameI, c.name); s.text(typeI, term("Menu/Standard", "Standard")); }
            const hovPlay = sel === kk && !onDelete, hovDel = sel === kk && onDelete;
            hoverParts(s, play, hovPlay);
            hoverParts(s, del, hovDel);
            drawView(items, res!, s, { ox: list.base.x, oy: y, clip: list.clip });
            if (c) {
              const p = worldPos(s, root, list.base.x, y);
              drawPlayer(items, c.look, p.x, p.y, 1, 20, 0, list.clip);
            }
            hits.push({ k: kk, play: s.bounds(bgI), del: s.bounds(del) });
          }
          for (const h of hits) {
            const inBox = (b?: [number, number, number, number]) => !!b && mouse.x >= b[0] && mouse.x < b[2] && mouse.y >= b[1] && mouse.y < b[3] && mouse.y >= list.clip[0];
            if (inBox(h.del)) { sel = h.k; onDelete = true; } else if (inBox(h.play)) { sel = h.k; onDelete = false; }
          }
        },
        click(x, y) {
          if (y < list.clip[0]) return;
          for (const h of hits) {
            const inBox = (b?: [number, number, number, number]) => !!b && x >= b[0] && x < b[2] && y >= b[1] && y < b[3];
            if (inBox(h.del)) { remove(h.k); return; }
            if (inBox(h.play)) { choose(h.k); return; }
          }
        },
        wheel: (dy) => list.wheel(dy),
        key(e) {
          if (e.key === "ArrowDown") { sel = Math.min(SLOTS - 1, sel + 1); list.ensure(sel); }
          else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); list.ensure(sel); }
          else if (e.key === "ArrowRight") onDelete = true;
          else if (e.key === "ArrowLeft") onDelete = false;
          else if (e.key === "Enter" || e.key === " ") (onDelete ? remove : choose)(sel);
        },
        back: titleScreen,
      };
    };

    // ---------- Create character [data: CharacterCustomizationUI.prefab;
    // decompiled: CharacterCustomizationMenu, CharacterCustomizationOption_*] ----------
    const customizeScreen = async (slot: number) => {
      const v = new View("customize");
      v.show(v.roots[0], true);
      const look: Look = defaultLook();
      const pal = getPalettes(assets);
      const count = (kind: keyof typeof pal) => Math.max(1, pal[kind]?.options.length ?? 1);
      const randomize = () => {
        const r = (n: number) => Math.floor(Math.random() * n);
        look.body = r(2); look.hairStyle = 1 + r(HAIR_STYLES); look.skin = r(count("BodySkin"));
        look.hair = r(count("HairSkin")); look.eyes = r(count("EyeSkin")); look.shirt = r(count("ShirtSkin")); look.pants = r(count("PantsSkin"));
      };
      // a new character starts randomized [decompiled: SetPlayerController calls Randomize once]
      randomize();
      let role = 0, dir = 0, name = "";
      // each row steps one choice, wrapping around [decompiled: StepCustomizationOption, StepCircular]
      const step = (v0: number, d: number, n: number) => ((v0 + d) % n + n) % n;
      const rows: [string, (d: number) => void][] = [
        ["SelectionUIGender", (d) => { look.body = step(look.body, d, 2); }],
        ["SelectionUISkin", (d) => { look.skin = step(look.skin, d, count("BodySkin")); }],
        ["SelectionUIHair", (d) => { look.hairStyle = step(look.hairStyle - 1, d, HAIR_STYLES) + 1; }],
        ["SelectionUIHairColor", (d) => { look.hair = step(look.hair, d, count("HairSkin")); }],
        ["SelectionUIEyesColor", (d) => { look.eyes = step(look.eyes, d, count("EyeSkin")); }],
        ["SelectionUIShirt", (d) => { look.shirt = step(look.shirt, d, count("ShirtSkin")); }],
        ["SelectionUIPants", (d) => { look.pants = step(look.pants, d, count("PantsSkin")); }],
        ["SelectionUIRole", (d) => { role = step(role, d, MENU_ROLES.length); }],
      ];
      const opts = v.at("root/SelectionOptions");
      const rowI = rows.map(([n]) => v.at(n, opts));
      const arrows = rowI.map((i) => [v.at("arrowLeft", i), v.at("arrowRight", i)]);
      const rotL = v.find("rotateLeft"), rotR = v.find("rotateRight"), rnd = v.find("RandomizeCharacter");
      const nameIn = v.find("NameInput"), done = v.find("DoneButton");
      const nameText = v.at("text", nameIn), hint = v.at("hintText", nameIn), blinker = v.at("characterMarkBlinker", nameIn);
      const doneText = v.at("text", done);
      const roleRoot = v.at("RoleContainer/root");
      const roleTitle = [v.at("roleTitle/text", roleRoot), v.at("roleTitle/textShadow", roleRoot)];
      const roleDesc = v.at("roleDesc", roleRoot), perk = v.at("skillPerk", roleRoot);
      const perksTitle = [v.at("perksTitle", roleRoot), v.at("perksTitleShadow", roleRoot)];
      const topEdge = v.at("topEdge", roleRoot);
      const items2 = [v.at("item1", roleRoot), v.at("item2", roleRoot)];
      const player = v.find("PlayerRoot");
      const blinkX = v.n[blinker].x;
      const save = async () => {
        if (!name.trim()) return;
        const list = await loadCharacters();
        const now = Date.now();
        const c: CharMeta = { id: newId(), name: name.trim(), look: normalizeLook(look), created: now, played: now, slot, role };
        list.push(c);
        await saveCharacters(list);
        character = c;
        worldScreen();
      };
      screen = {
        draw(items, t) {
          rows.forEach((_, r) => arrows[r].forEach((a) => hoverParts(v, a, over(v, a, 2))));
          for (const b of [rotL, rotR, rnd]) hoverParts(v, b, over(v, b, 1));
          hoverParts(v, done, over(v, done));
          v.show(v.at("selectedMarker", nameIn), true);
          // the name field: typed text, the hint while empty, a blinking cursor after the text
          v.text(nameText, name);
          v.show(hint, !name);
          const f = res!.fonts.get("boldMedium");
          v.n[blinker].x = blinkX + (f && name ? (wTxt(f, name) + 1) / PPU : 0);
          v.show(blinker, blinkOn(t));
          v.tint[doneText] = name.trim() ? undefined : UNSELECTABLE;
          // the role panel [decompiled: CharacterCustomizationOption_Selection.UpdateRole]
          const R = MENU_ROLES[role];
          for (const i of roleTitle) v.text(i, R?.title ?? "");
          v.text(roleDesc, R?.desc ?? "");
          v.text(perk, R?.perk ?? "");
          items2.forEach((i, n) => {
            const it = R?.items[n];
            v.show(i, !!it);
            if (it) v.text(i, term("itemDescFormat", "+{0} {1}").replace("{0}", String(it.amount)).replace("{1}", it.name));
          });
          // stack the panel's texts under its top edge and fit the border around them
          // [decompiled: CharacterCustomizationOption_Selection.UpdateRole, UIManager.PositionElementBeneath]
          const hOf = (i: number) => { const t0 = v.n[i].t!; return textHeight(res!, t0.f, capitalize(v.str[i] ?? t0.en ?? "", t0.cap), t0.mw ?? 0); };
          const beneath = (i: number, prev: number, pad: number) => {
            const h = hOf(i), half = h / 2, snap = half % 0.0625 > 0 ? 0.0625 - (half % 0.0625) : 0;
            v.n[i].y = prev - half - snap - pad - (v.n[v.n[i].p].p === roleRoot ? v.n[v.n[i].p].y : 0);
            return prev - (h + pad);
          };
          const topY = v.n[topEdge].y;
          let y = beneath(roleTitle[0], topY, 0.25);
          v.n[roleTitle[1]].y = v.n[roleTitle[0]].y - 0.0625;
          y -= 0.0625;
          y = beneath(roleDesc, y, 0);
          y = beneath(perksTitle[0], y, 0.25);
          v.n[perksTitle[1]].y = v.n[perksTitle[0]].y - 0.0625;
          y -= 0.0625;
          y = beneath(perk, y, 0.125);
          for (const i of items2) if (v.shown(i)) y = beneath(i, y, 0.125);
          const border = v.at("Border", topEdge);
          v.n[border].sr!.h = topY - y + 0.25;
          drawView(items, res!, v);
          const p = worldPos(v, player);
          drawPlayer(items, look, p.x, p.y, p.sx, 0, dir);
        },
        click(x, y) {
          rows.forEach(([, f], r) => arrows[r].forEach((a, side) => { if (v.hit(a, x, y, 2)) f(side ? 1 : -1); }));
          // rotate: the facing turns a quarter each way [decompiled: CharacterCustomizationOption_Rotate]
          if (v.hit(rotL, x, y, 1)) dir = (dir + 3) % 4;
          if (v.hit(rotR, x, y, 1)) dir = (dir + 1) % 4;
          if (v.hit(rnd, x, y, 1)) randomize();
          if (v.hit(done, x, y)) save();
        },
        key(e) {
          if (e.key === "Enter") { save(); return; }
        },
        text: { get: () => name, set: (s) => { name = s; }, max: 16 },
        back: characterScreen,
      };
    };
    const wTxt = (f: { glyphs: Map<string, { w: number }>; spacing: number; space: number }, s: string) => {
      let w = 0;
      for (const ch of s) { const g = f.glyphs.get(ch); w += g ? g.w + f.spacing : ch === " " ? f.space : 0; }
      return Math.max(0, w - f.spacing);
    };

    // ---------- Select world [data: SelectWorldMenu.prefab, WorldSlot.prefab] ----------
    const worldScreen = async () => {
      const worlds = await loadWorlds();
      if (assignSlots(worlds)) await saveWorlds(worlds);
      const v = new View("selectWorld");
      // the world slots are their own prefab, added under the list's offset node
      const offset = v.find("offset");
      const holder: MenuNode[] = v.n.map((x) => structuredClone(x));
      const sv = new View("worldSlot");
      holder.push(...sv.n.map((x) => ({ ...structuredClone(x), p: x.p < 0 ? offset : x.p + v.n.length })));
      const vv = new View(holder);
      const list = slotList(vv, v.n.length, 2.4375);
      const s = list.slot;
      const play = s.at("WorldSlotPlayOption"), more = s.at("WorldSlotMoreOption"), del = s.at("WorldSlotDeleteOption");
      const bgI = s.at("background", play), text = s.at("text", play), cont = s.at("container", play);
      const wName = s.at("worldName", cont), wMode = s.at("worldMode", cont), date = s.at("creationDate", cont);
      const crystals = s.at("crystals", play);
      const number = s.at("number", s.at("numberBackground"));
      s.show(s.at("NewContentNotificationIcon", more), false);
      s.show(crystals, false); // no crystals activated yet [decompiled: HasActivatedCrystal]
      const bySlot = new Map(worlds.map((w) => [w.slot!, w]));
      const hits: { k: number; play?: [number, number, number, number]; del?: [number, number, number, number] }[] = [];
      let sel = 0, onDelete = false;
      const months = term("months", "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec").split(" ");
      const choose = async (k: number) => {
        const w = bySlot.get(k);
        if (!w) { createWorldScreen(k); return; }
        w.played = Date.now();
        await saveWorlds(worlds);
        finish(w);
      };
      const remove = (k: number) => {
        const w = bySlot.get(k);
        if (!w) return;
        confirm(screen!, async () => {
          await saveWorlds(worlds.filter((x) => x.id !== w.id));
          await dbDelete(`world:${w.id}`).catch(() => {});
          worldScreen();
        });
      };
      screen = {
        draw(items) {
          list.bar();
          drawView(items, res!, vv);
          hits.length = 0;
          for (let kk = 0; kk < SLOTS; kk++) {
            const y = list.slotY(kk) + 1; // the slot's root sits at the entry's position [decompiled: SelectWorldMenu.UpdatePosition]
            if (y - 1.5 > (SCREEN_H / 2 - list.clip[0]) / PPU || y + 1.5 < -SCREEN_H / 2 / PPU) continue;
            const w = bySlot.get(kk);
            // [decompiled: WorldSlotPlayOption.UpdateSlot: "World slot" when empty; else name, mode
            // in its color, and the creation date "{2} {1}, {0}" with month, day, year]
            s.text(number, String(kk + 1)); // [decompiled: SelectWorldMenu.SetupSaveSlots number.Render(slot + 1)]
            s.text(text, w ? " " : term("Menu/WorldSlot", "World slot"));
            s.show(cont, !!w);
            if (w) {
              const mode = w.mode ?? 0;
              s.text(wName, w.name);
              s.text(wMode, term(MODE_TERM[mode] ?? "NormalMode", "Standard"));
              s.tint[wMode] = MODE_COLORS[mode] ?? MODE_COLORS[0];
              const d = new Date(w.created);
              s.text(date, term("dateFormat", "{2} {1}, {0}").replace("{0}", String(d.getFullYear())).replace("{1}", String(d.getDate())).replace("{2}", months[d.getMonth()] ?? ""));
            }
            hoverParts(s, play, sel === kk && !onDelete);
            hoverParts(s, del, sel === kk && onDelete);
            hoverParts(s, more, false);
            drawView(items, res!, s, { ox: list.base.x, oy: y - 1, clip: list.clip });
            hits.push({ k: kk, play: s.bounds(bgI), del: s.bounds(del) });
          }
          for (const h of hits) {
            const inBox = (b?: [number, number, number, number]) => !!b && mouse.x >= b[0] && mouse.x < b[2] && mouse.y >= b[1] && mouse.y < b[3] && mouse.y >= list.clip[0];
            if (inBox(h.del)) { sel = h.k; onDelete = true; } else if (inBox(h.play)) { sel = h.k; onDelete = false; }
          }
        },
        click(x, y) {
          if (y < list.clip[0]) return;
          for (const h of hits) {
            const inBox = (b?: [number, number, number, number]) => !!b && x >= b[0] && x < b[2] && y >= b[1] && y < b[3];
            if (inBox(h.del)) { remove(h.k); return; }
            if (inBox(h.play)) { choose(h.k); return; }
          }
        },
        wheel: (dy) => list.wheel(dy),
        key(e) {
          if (e.key === "ArrowDown") { sel = Math.min(SLOTS - 1, sel + 1); list.ensure(sel); }
          else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); list.ensure(sel); }
          else if (e.key === "ArrowRight") onDelete = true;
          else if (e.key === "ArrowLeft") onDelete = false;
          else if (e.key === "Enter" || e.key === " ") (onDelete ? remove : choose)(sel);
        },
        back: characterScreen,
      };
    };

    // ---------- Create world [data: CreateWorldMenu.prefab; decompiled: WorldSettingsMenu,
    // WorldInfoMenu, SelectWorldModeOption, SelectParamValueOption] ----------
    const createWorldScreen = async (slot: number) => {
      const v = new View("createWorld");
      const tabs = v.find("Tabs");
      const infoTab = v.at("InfoTab", tabs), genTab = v.at("GenerationTab", tabs);
      // the two tabs sit side by side [guess: one tab width (5.3125) apart; the tab bar's layout is not ported]
      v.n[genTab].x = 5.5;
      const info = v.at("WorldInfoMenu"), gen = v.at("WorldGenerationMenu");
      const nameIn = v.find("NameInput", info), seedIn = v.find("SeedInput", info);
      const inputs = [nameIn, seedIn];
      const fieldText = inputs.map((i) => v.at("text", i)), hints = inputs.map((i) => v.at("hintText", i));
      const blinkers = inputs.map((i) => v.at("characterMarkBlinker", i));
      const blinkX = blinkers.map((i) => v.n[i].x);
      const diff = v.find("DifficultySelection", info);
      const lay = v.find("LinearLayoutVertical", info);
      const nameBlock = v.at("NameAndIcon", lay), gameMode = v.at("GameMode", lay), seedBlock = v.at("Seed", lay);
      const modeText = v.at("optionText", diff), modeDesc = v.find("DifficultyDescription", info);
      const modeArrows = [v.at("arrowLeft", diff), v.at("arrowRight", diff)];
      const iconSel = v.find("IconSelection", info);
      const iconArrows = [v.at("arrowLeft", iconSel), v.at("arrowRight", iconSel)];
      const copy = v.find("TextInputCopyOption", info);
      v.show(v.find("WorldInfoExportOption", info), false); // mod.io export: not in this edition
      const done = v.at("DoneButton"), doneText = v.at("text", done);
      // the world tab's settings list scrolls inside its viewport, so it is drawn on its own
      const scrollable = v.find("Scrollable", gen);
      const listPos = worldPos(v, scrollable);
      const gv = new View(v.subtree(scrollable));
      v.show(scrollable, false);
      const paramRows = gv.kids[gv.at("LinearLayoutUIComponent")];
      // [data: ViewportMask at y 0.375 scaled 256 x 156: a one-pixel mask, so 256 x 156 pixels]
      const viewClip: [number, number] = [Math.round(SCREEN_H / 2 - 0.375 * PPU - 78), Math.round(SCREEN_H / 2 - 0.375 * PPU + 78)];
      const params = paramRows.map(() => 2); // every setting starts at Normal [decompiled: SelectParamValueOption]
      const reset = v.find("ResetButton", gen);
      // a selector's arrows sit just outside its text, at least 2.3125 from the middle, and its hover
      // box fits the text [decompiled: SelectWorldModeOption / SelectParamValueOption.UpdateText]
      const fitSelector = (view: View, box: number) => {
        const ti = view.at("optionText", box);
        const t0 = view.n[ti].t!;
        const f = res!.fonts.get(t0.f === 16777264 ? "thinMedium" : "boldMedium");
        if (!f) return;
        const s = view.str[ti] ?? t0.en ?? "";
        const w = wTxt(f, s) / PPU, h = f.h / PPU;
        let num = w / 2 + 0.625;
        num += num % 0.125;
        view.n[view.at("arrowLeft", box)].x = Math.min(-2.3125, -num);
        view.n[view.at("arrowRight", box)].x = Math.max(2.3125, num);
        const m = view.at("selectedMarker", box);
        view.n[m].sr!.w = w + (w % 0.125) + 0.375;
        view.n[m].sr!.h = h + (h % 0.125);
      };
      const fields = ["", ""];
      let focus = 0, modeIdx = 0, tab = 0, scroll = 0, listH = 0;
      const create = async () => {
        if (!fields[0].trim()) return;
        const worlds = await loadWorlds();
        const now = Date.now();
        const w: WorldMeta = { id: newId(), name: fields[0].trim(), seed: parseSeed(fields[1]), created: now, played: now, slot, mode: MODES[modeIdx], params: [...params] };
        await saveWorlds([...worlds, w]);
        finish(w);
      };
      screen = {
        draw(items, t) {
          // tabs: the chosen one bright, the other darkened [data: Title 9-slice (Dark)]
          [infoTab, genTab].forEach((ti, n) => {
            v.show(v.at("Title 9-slice (Dark)", ti), n !== tab);
            v.show(v.at("selectedMarker", ti), over(v, ti));
          });
          v.show(info, tab === 0);
          v.show(gen, tab === 1);
          inputs.forEach((i, n) => {
            v.text(fieldText[n], fields[n]);
            v.show(hints[n], !fields[n]);
            v.show(v.at("selectedMarker", i), focus === n);
            const f = res!.fonts.get("boldMedium");
            v.n[blinkers[n]].x = blinkX[n] + (f && fields[n] ? (wTxt(f, fields[n]) + 1) / PPU : 0);
            v.show(blinkers[n], focus === n && blinkOn(t));
          });
          const mode = MODES[modeIdx];
          v.text(modeText, term(MODE_TERM[mode], "Standard"));
          v.tint[modeText] = MODE_COLORS[mode];
          fitSelector(v, diff);
          v.text(modeDesc, term(`${MODE_TERM[mode]}Desc`, ""));
          // Stack the blocks like the game's linear layouts [decompiled: LinearLayoutUIComponent.
          // SpaceUIComponentChildren; data: LinearLayoutVertical gap 4 px, pivot top; GameMode gap 2 px,
          // padding 4 px top and bottom, background sized to fit]. Heights: the name and seed blocks
          // are their backgrounds; the game mode block is its label, the selector (its marker's
          // height) and the description text.
          {
            const px = 1 / PPU;
            const gmLabel = v.find("Label", gameMode), diffBox = v.find("Difficulty", gameMode);
            const labelH = textHeight(res!, v.n[v.find("GameModeLabel", gameMode)].t!.f, "A");
            const selH = v.n[v.at("selectedMarker", diff)].sr!.h ?? 0.875;
            const dt = v.n[modeDesc].t!;
            const descH = textHeight(res!, dt.f, v.str[modeDesc] ?? "", dt.mw ?? 0);
            let cy = -4 * px;
            v.n[gmLabel].y = cy - labelH / 2;
            cy -= labelH + 2 * px;
            v.n[diffBox].y = cy;
            v.n[diff].y = -selH / 2;
            v.n[modeDesc].y = -selH - descH / 2;
            cy -= selH + descH + 4 * px;
            const gmH = -cy;
            const gmBg = v.at("background", gameMode);
            v.n[gmBg].y = -gmH / 2;
            v.n[gmBg].sr!.h = gmH;
            const nameH = v.n[v.at("background", nameBlock)].sr!.h ?? 2.75;
            v.n[nameBlock].y = 0;
            v.n[gameMode].y = -(nameH + 4 * px);
            v.n[seedBlock].y = v.n[gameMode].y - gmH - 4 * px;
          }
          v.show(v.at("selectedMarker", diff), over(v, diff, 4));
          for (const a of [...modeArrows, ...iconArrows]) hoverParts(v, a, over(v, a, 2));
          hoverParts(v, copy, over(v, copy));
          // the world icon list is not ported: the slot's default icon shows [data: WorldSlot icon]
          const ic = v.at("background/icon", iconSel);
          if (ic >= 0) v.n[ic].sr = { s: "wall_loot_20", o: 305 };
          // Stack the world tab's rows [decompiled: LinearLayoutUIComponent; data: each row gap 1 px,
          // padding 4 px, background sized to fit; its selector a 256 x 16 px wrapper; the list gap
          // 4 px from the top]. Text heights from the text itself.
          {
            const px = 1 / PPU;
            let ly = 0;
            for (const r of paramRows) {
              const title = gv.at("titleText", r), w = gv.at("WrapperUIComponent", r), desc = gv.at("desc", r);
              const hOf = (i: number) => { const t0 = gv.n[i].t!; return textHeight(res!, t0.f, gv.str[i] ?? t0.en ?? "", t0.mw ?? 0); };
              let cy = -4 * px;
              const th = hOf(title);
              gv.n[title].y = cy - th / 2;
              cy -= th + px;
              gv.n[w].y = cy - 0.5;
              cy -= 1 + px;
              const dh = hOf(desc);
              gv.n[desc].y = cy - dh / 2;
              cy -= dh + 4 * px;
              const bg = gv.at("background", r);
              gv.n[bg].y = cy / 2;
              gv.n[bg].sr!.h = -cy;
              gv.n[r].y = ly;
              ly += cy - 4 * px;
            }
            listH = -ly;
          }
          const inView = mouse.y >= viewClip[0] && mouse.y < viewClip[1];
          paramRows.forEach((r, n) => {
            const w = gv.at("WrapperUIComponent", r);
            gv.text(gv.at("optionText", w), term(PARAM_TERMS[params[n]], "Normal"));
            fitSelector(gv, w);
            // no arrow past either end [decompiled: SelectParamValueOption.UpdateText]
            gv.show(gv.at("arrowLeft", w), params[n] > 0);
            gv.show(gv.at("arrowRight", w), params[n] < PARAM_TERMS.length - 1);
            gv.show(gv.at("selectedMarker", w), inView && over(gv, w, 4));
            for (const a of [gv.at("arrowLeft", w), gv.at("arrowRight", w)]) hoverParts(gv, a, inView && over(gv, a, 2));
          });
          hoverParts(v, reset, over(v, reset));
          hoverParts(v, done, over(v, done));
          v.tint[doneText] = fields[0].trim() ? undefined : UNSELECTABLE;
          drawView(items, res!, v);
          if (tab === 1) drawView(items, res!, gv, { ox: listPos.x, oy: listPos.y + scroll, clip: viewClip });
        },
        click(x, y) {
          [infoTab, genTab].forEach((ti, n) => { if (v.hit(ti, x, y)) tab = n; });
          if (tab === 0) {
            inputs.forEach((i, n) => { if (v.hit(v.at("background", i), x, y)) focus = n; });
            modeArrows.forEach((a, side) => { if (v.hit(a, x, y, 2)) modeIdx = (modeIdx + (side ? 1 : MODES.length - 1)) % MODES.length; });
            if (v.hit(copy, x, y)) navigator.clipboard?.writeText(fields[1]).catch(() => {});
          } else {
            if (y >= viewClip[0] && y < viewClip[1]) paramRows.forEach((r, n) => {
              const w = gv.at("WrapperUIComponent", r);
              [gv.at("arrowLeft", w), gv.at("arrowRight", w)].forEach((a, side) => { if (gv.hit(a, x, y, 2)) params[n] = Math.max(0, Math.min(4, params[n] + (side ? 1 : -1))); });
            });
            if (v.hit(reset, x, y)) params.fill(2);
          }
          if (v.hit(done, x, y)) create();
        },
        // the list scrolls within its 9.75-unit window [data: Scrollable windowHeight 9.75]
        wheel(dy) { if (tab === 1) scroll = Math.max(0, Math.min(Math.max(0, listH - 9.75), scroll + dy)); },
        key(e) {
          if (e.key === "Enter") { create(); return; }
          if (e.key === "Tab") { focus = 1 - focus; e.preventDefault(); return; }
        },
        get text() { return tab === 0 ? { get: () => fields[focus], set: (s: string) => { fields[focus] = s; }, max: 24 } : undefined; },
        back: worldScreen,
      };
    };

    loadMenuRes(assets).then((r) => {
      res = r;
      // dev-only shortcut for testing: ?autoplay jumps into the most recent character and world
      if (import.meta.env.DEV && new URLSearchParams(location.search).has("autoplay")) {
        Promise.all([loadCharacters(), loadWorlds()]).then(([cs, ws]) => {
          const c = cs.sort((a, b) => b.played - a.played)[0], w = ws.sort((a, b) => b.played - a.played)[0];
          if (c && w) { character = c; finish(w); } else titleScreen();
        });
        return;
      }
      titleScreen();
    });
  });
}
