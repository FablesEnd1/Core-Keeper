import { ASSETS_KEY, BODY_OFFSET_Y, GAME_SUBTITLE, GAME_TITLE, HAIR_STYLES } from "./config";
import { type Look, buildCharacter, defaultLook, getPalettes, lookFromSave } from "./character";
import { dbDelete } from "./db";
import { sfx, startSound } from "./sound";
import { changePref, keyName, marks, PAGES, prefs, resetKeys, type Row, setKey, setMarks } from "./prefs";
import { AIM_FILES, aimRamp, cursorRamp, POINTER_REDS, recolour } from "./cursors";
import { bitmapOf } from "./assets";
import { rumble } from "./gamepad";
import { fitPhone } from "./phone";
import { armFill, canFill, flipFill } from "./fullscreen";
import { CONTENT_BUNDLES, TYPE_COLOR, TYPE_SLOT_COLOR, TYPE_TERM, WORLD_ICONS } from "./menuData";
import { SEASON_LOGO, seasonName } from "./season";
import { MENU_LAYOUT, MENU_ROLES, MENU_SPRITES, MENU_TERMS, type MenuNode } from "./menuLayout";
import { ROLE_FILES } from "./config";
import { SOULS } from "./souls";
import { drawOptionGlow, drawTitleDust } from "./titleDust";
import { type DrawItem, PPU, type Res, SCREEN_H, SCREEN_W, View, capitalize, drawTextPx, drawView, flush, loadMenuRes, textHeight } from "./menuUI";
import { randomSeedText, seedFromText, CHARACTER_TYPES, CREATIVE_START, type Character, type CharacterType, MODE_CREATIVE, PARAM_NAMES, SLOTS, type World, createWorld, isCreativeCharacter, loadCharacters, loadParams, loadWorlds, migrateSaves, newCharacter, newWorldInfo, removeCharacter, removeWorld, saveCharacter, saveWorldInfo } from "./saves";

const SOUL_ORDER = SOULS.map((s) => s.id); // the icons soul1 to soul6 [decompiled: SoulID; data: SaveSlot.prefab]
// ---------- Title screen, worlds and characters ----------
// Main menu, then the world, then a character that may enter it [decompiled: WorldSlotPlayOption.ActivateSlot,
// WorldSettingsMenu.CreateWorldFromCurrentSettings: creative worlds open their own character list]

// A typed number is used as-is; any other text is turned into a number; blank means random

// the picture's brightness: every colour to the power of 1 - half the setting [decompiled: CameraManager.UpdateTonemappingGammaAndColorDepth]
const gammaFilter = (b: number) => {
  if (!b) return "";
  const id = "cavekit-gamma";
  document.getElementById(id)?.closest("svg")?.remove();
  const f = `<feFunc# type="gamma" exponent="${1 - b / 2}"/>`;
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute"><filter id="${id}" color-interpolation-filters="sRGB"><feComponentTransfer>${["R", "G", "B"].map((c) => f.replace("#", c)).join("")}</feComponentTransfer></filter></svg>`);
  return `url(#${id})`;
};
const isCreativeWorld = (w: World) => w.mode === MODE_CREATIVE;

// Menu option text colors [decompiled: PugTextEffectMenuOption SELECTED_TEXT_COLOR,
// UNSELECTED_TEXT_COLOR, UNSELECTABLE_TEXT_COLOR]
const SELECTED = [0.647, 0.792, 0.855, 1];
const UNSELECTED = [0.5, 0.5, 0.5, 0.725];
const UNSELECTABLE = [45 / 106, 0.1742168, 0.18354, 1];
const SELECTED_VALUE = [0, 128 / 255, 1, 1];
// World mode colors by mode [data: TextManager modeColors: normal, hard, creative, casual]
const MODE_COLORS: Record<number, number[]> = { 0: [1, 1, 1, 1], 1: [1, 0.1294, 0.1294, 1], 2: [0, 0.614, 1, 1], 4: [0.0688, 0.8585, 0.2691, 1] };
// the statues' crystals in the world slot's order [data: WorldSlot.prefab crystalId 2501, 2500, 2502]
const CRYSTALS = ["SlimeBossCrystal", "LarvaBossCrystal", "HiveBossCrystal"];
// the game-mode choices in order [decompiled: SelectWorldModeOption difficultyLevels / names / descs]
const MODES = [0, 1, 2, 4];
const MODE_TERM: Record<number, string> = { 0: "NormalMode", 1: "HardMode", 2: "CreativeMode", 4: "CasualMode" };
// world generation levels [decompiled: SelectParamValueOption.levels]
const PARAM_TERMS = ["Menu/ParamOff", "Menu/ParamLow", "Menu/ParamNormal", "Menu/ParamHigh", "Menu/ParamExtreme"];
const term = (k: string, d = k) => MENU_TERMS[k] ?? d;

type Screen = { // one page of the menus
  draw(items: DrawItem[], t: number): void;
  click(x: number, y: number): void;
  key?(e: KeyboardEvent): void;
  wheel?(dy: number): void;
  back?(): void;
  // the text field being typed into, if any (typing goes through a hidden input)
  text?: { get(): string; set(s: string): void; max: number };
  taking?(): boolean; // the next key is wanted as it is
};

// Shows the title screen; resolves with the character and world the player chose or created
// The dev server reloads the page when a source file is saved or the server restarts, which would drop you out of your game
// onto the title screen (it looks as if dying did it). The game you were in is noted then, and entered again after the reload
const RESUME = "cavekit-resume";
let playing: string | null = null;
const noteGame = () => { if (playing) sessionStorage.setItem(RESUME, playing); };
if (import.meta.hot) {
  import.meta.hot.on("vite:beforeFullReload", noteGame);
  import.meta.hot.on("vite:ws:disconnect", noteGame);
}
// leave the game for the title screen
export function quitToMenu() {
  playing = null;
  sessionStorage.removeItem(RESUME);
  location.reload();
}
// mirror: only the character screen, for this character's looks (without the name and the role) [decompiled: MagicMirror.Use]
// The game's pause menu over your game [data: Pause Menu.prefab: positions, texts, colours], with the options that do something when
// you play alone: Continue, Settings, Save and exit, stacked from the bottom, each its text's 14 pixels and 5 more [decompiled: LinearLayoutUIComponent; data: gapBetweenItems 5]. Left out: inviting and listing players,
// the network's details, the feedback and Bilibili links
export function showPause(assets: Record<string, ArrayBuffer>, world: string): Promise<"continue" | "exit" | "stuck"> {
  return new Promise((done) => void showMenu(assets, undefined, { world, done }));
}
for (const i of [0, 1]) MENU_SPRITES[`pausemenu_list_icon_${i}`] = { tex: "pausemenu_list_icon.png", r: [i * 4, 0, 4, 4], pv: [0.5, 0.5] };
for (const f of ROLE_FILES) MENU_SPRITES[f.slice(0, -4)] ??= { tex: f, r: [0, 0, 58, 80], pv: [0.5, 0.5] };
const PAUSE_ROWS: [string, string, string, number][] = [["Continue", "continue", "Continue", 2.8125], ["Settings", "options", "Settings", 1.625], ["Save and exit", "saveAndExit", "Save and Exit", 0.4375]];
const PAUSE: MenuNode[] = [
  { n: "Pause Menu", p: -1, x: 0, y: -0.42 },
  { n: "Title", p: 0, x: 0, y: 6.5 },
  { n: "Title 9-slice", p: 1, x: 0, y: -0.0625, sr: { s: "32x32_menu_border", o: 100, m: 1, w: 16, h: 1.7 } },
  { n: "Title bigtext shadow", p: 1, x: 0, y: -0.125, t: { k: "gameMenu", en: "Game Menu", f: 67108912, cap: 0, ha: 1, va: 1, o: 9998, c: [0, 0, 0, 1], loc: 1 } },
  { n: "Title bigtext", p: 1, x: 0, y: 0, t: { k: "gameMenu", en: "Game Menu", f: 67108912, cap: 0, ha: 1, va: 1, o: 9999, loc: 1 } },
  { n: "WorldName", p: 0, x: -13.3125, y: 7.2325, t: { k: "Menu/WorldName", en: "", f: 16777232, cap: 0, ha: 0, va: 1, o: 9999, c: [0.4811, 0.4811, 0.4811, 1] } },
  { n: "divider", p: 0, x: -10.5625, y: 6.7, sr: { s: "white_pixel", o: 1, c: [0.48235, 0.48235, 0.48235, 1], m: 1, w: 5.25, h: 0.0625 } },
  { n: "TextOptions", p: 0, x: -14, y: -7.0675 },
  ...PAUSE_ROWS.flatMap(([n, k, en, y], i): MenuNode[] => [
    { n, p: 7, x: 0, y },
    { n: "selected", p: 8 + i * 4, x: 0.125, y: -0.0625, sr: { s: "pausemenu_list_icon_1", o: 1, c: [0.83137, 0.83137, 0.83137, 1] } },
    { n: "unselected", p: 8 + i * 4, x: 0.125, y: -0.0625, sr: { s: "pausemenu_list_icon_0", o: 1, c: [0.83137, 0.83137, 0.83137, 1] } },
    { n: "Option", p: 8 + i * 4, x: 0.5625, y: 0, t: { k, en, f: 16777264, cap: 0, ha: 0, va: 1, o: 9999, loc: 1 } },
  ]),
];
let pauseRes: Promise<Res> | null = null; // (read once)
export function showMenu(assets: Record<string, ArrayBuffer>, mirror?: Character, pause?: { world: string; done: (what: "continue" | "exit" | "stuck") => void }): Promise<{ world: World; character: Character }> {
  return new Promise((resolve) => {
    if (!mirror && !pause) document.title = `${GAME_TITLE} ${GAME_SUBTITLE}`;
    document.body.style.margin = "0";
    document.body.style.background = "#000";
    const root = document.createElement("div");
    root.style.cssText = "position:fixed;inset:0;background:" + (pause ? "rgba(2,0,6,0.9765)" : "#000") + ";display:flex;align-items:center;justify-content:center;z-index:10;user-select:none";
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
    fitPhone();
    armFill();
    // the brightness setting, as in the game (see POST_FRAG in postFilter.ts)
    const shade = () => { canvas.style.filter = gammaFilter(prefs.brightness); };
    shade();

    let res: Res | null = null;
    let screen: Screen | null = null;
    let mouse = { x: -1, y: -1 };
    let running = true;
    const items: DrawItem[] = [];
    const frame = (t: number) => {
      if (!running) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#000";
      if (pause) ctx.clearRect(0, 0, canvas.width, canvas.height);
      else ctx.fillRect(0, 0, canvas.width, canvas.height);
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
      // Backspace goes back, E chooses, and W, A, S and D are the arrows [data: Rewired Input Manager, the keyboard map Menu]
      if (!screen.text && !screen.taking?.() && !e.ctrlKey && !e.altKey && !e.metaKey) {
        if (e.key === "Backspace") { e.preventDefault(); if (!e.repeat) screen.back?.(); return; }
        const as = ({ e: "Enter", w: "ArrowUp", a: "ArrowLeft", s: "ArrowDown", d: "ArrowRight" } as Record<string, string>)[e.key.toLowerCase()];
        if (as) { screen.key?.(new KeyboardEvent("keydown", { key: as, repeat: e.repeat })); return; }
      }
      screen.key?.(e);
    };
    addEventListener("keydown", onKey);
    // bring characters over from the player's own Core Keeper saves: drop a save file on the screen.
    // They go to the list on screen, or the ordinary one
    root.addEventListener("dragover", (e) => e.preventDefault());
    root.addEventListener("drop", async (e) => {
      e.preventDefault();
      const base = world && isCreativeWorld(world) ? CREATIVE_START : 0;
      const used = new Set((await loadCharacters()).map((c) => c.index));
      let added = 0;
      for (const f of Array.from(e.dataTransfer?.files ?? [])) {
        const got = lookFromSave(await f.text(), assets);
        if (!got) continue;
        let slot = 0;
        while (used.has(base + slot)) slot++;
        if (slot >= SLOTS) break;
        used.add(base + slot);
        await saveCharacter({ ...newCharacter(got.name || `Explorer ${slot + 1}`, "standard", got.look, MENU_ROLES.length - 1), index: base + slot });
        added++;
      }
      if (added && world) characterScreen(world);
    });

    let world: World | null = null; // the picked world, once there is one
    const finish = (w: World, c: Character) => {
      if (!mirror) { playing = `${w.index},${c.index}`; void startSound(); sfx("startGame"); } // [decompiled: SaveSlotPlayOption.PlayCustomSfx]
      running = false;
      removeEventListener("keydown", onKey);
      removeEventListener("resize", fit);
      root.remove();
      resolve({ world: w, character: c });
    };
    const endPause = (what: "continue" | "exit" | "stuck") => {
      running = false;
      removeEventListener("keydown", onKey);
      removeEventListener("resize", fit);
      root.remove();
      pause!.done(what);
    };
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
    // the logo dresses up for the season [decompiled: SeasonDependentUI.ManagedLateUpdate]
    const logoView = () => {
      const v = new View("titleLogo"), s = SEASON_LOGO[seasonName()], icon = v.at("LogoAndIcons/titleIcon");
      v.show(icon, !!s);
      if (s) {
        // (files picked before these pictures were asked for: the plain logo stays)
        if (res!.tex.has(`${s.logo[0]}.png`)) v.n[v.at("LogoAndIcons/titleLogo")].sr!.s = s.logo[0];
        v.n[icon].sr = { s: s.icon[0], o: 1 };
      }
      return v;
    };
    // "Press any button" under the logo, with the copyright line; then the menu, without them
    // [data: Title.unity presstart (-6.8125, -2.8125), fading in over half a second; decompiled: TitleScreenAnimator]
    let pressed = false;
    const pressScreen = () => {
      const bg = new View("titleBackground"), logo = logoView(), legal = new View("titleLegal"), from = performance.now();
      const go = () => { if (pressed) return; pressed = true; sfx("select"); titleScreen(); };
      screen = {
        draw(items, t) {
          const sr = bg.n.find((q) => q.n === "SR")?.sr;
          if (sr) sr.s = `title_background_${Math.floor(t * 6) % 4}`;
          for (const u of [bg, logo, legal]) drawView(items, res!, u);
          drawTitleDust(items, t);
          const a = Math.min(1, (performance.now() - from) / 500);
          items.push({ o: 9999, seq: 1e6, f: (ctx) => { drawTextPx(ctx, res!, "small", term("pressAnyButtonPC", "Press any button"), SCREEN_W / 2 - 6.8125 * PPU, SCREEN_H / 2 + 2.8125 * PPU, 1, 1, [1, 1, 1, a]); } });
        },
        click: go,
        key: go,
        back: go,
      };
    };
    const titleScreen = () => {
      const bg = new View("titleBackground"), logo = logoView();
      const menu = new View("mainMenu");
      menu.show(menu.roots[0], true);
      // the options this edition has: Start Game, Settings and Quit. The menu stacks its shown options
      // 1.3 units apart, centered on its start position [decompiled: RadicalMenu.UpdatePosition;
      // data: Main menu menuEntryVirtualHeight 1.3, menuEntryStartPositionY 0]
      const shown = ["multiplayer", "options", "quit"].map((n) => menu.at(`container/${n}`));
      optionList(menu, shown, [() => worldScreen(), settingsScreen, quitScreen], undefined, [bg, logo]);
    };
    MENU_LAYOUT.titleLegal[0].y = -7.6875; // [approximation: its own place, -8, cuts the second line off; an animator we don't have lifts it]
    for (const i of [2, 3]) MENU_SPRITES[`title_background_${i}`] ??= { ...MENU_SPRITES.title_background_0, r: [480 * i, 0, 480, 270] };
    // a list of text options in the main menu's place, over some backdrops
    const optionList = (menu: View, shown: number[], actions: (() => void)[], back: (() => void) | undefined, under: View[]) => {
      for (const c of menu.kids[menu.at("container")]) menu.show(c, shown.includes(c));
      let y = 0.5 * 1.3 * shown.length;
      for (const i of shown) { menu.n[i].x = 0; menu.n[i].y = y; y -= 1.3; }
      let sel = 0;
      screen = {
        draw(items, t) {
          for (const u of under) {
            // the picture moves: four frames, six a second [data: Title_core.anim]
            const sr = u.n.find((q) => q.n === "SR")?.sr;
            if (sr) sr.s = `title_background_${Math.floor(t * 6) % 4}`;
            drawView(items, res!, u);
          }
          drawTitleDust(items, t);
          shown.forEach((i, n) => { if (over(menu, i, 2)) sel = n; });
          { const b = menu.box[shown[sel]]; if (b && !back) drawOptionGlow(items, res!, (b[1] + b[3]) / 2); }
          shown.forEach((i, n) => { menu.tint[i] = n === sel ? SELECTED : UNSELECTED; });
          drawView(items, res!, menu);
        },
        click(x, y) { const n = shown.findIndex((i) => menu.hit(i, x, y, 2)); if (n >= 0) actions[n](); },
        key(e) {
          if (e.key === "ArrowDown" || e.key === "s") sel = (sel + 1) % shown.length;
          else if (e.key === "ArrowUp" || e.key === "w") sel = (sel + shown.length - 1) % shown.length;
          else if (e.key === "Enter" || e.key === " ") actions[sel]();
        },
        back,
      };
    };
    const pauseScreen = () => {
      const v = new View(PAUSE), rows = PAUSE_ROWS.map(([n]) => v.at(`Pause Menu/TextOptions/${n}`));
      v.text(v.at("Pause Menu/WorldName"), `World: ${pause!.world}`);
      const acts = [() => endPause("continue"), settingsScreen, () => endPause("exit")];
      let sel = 0;
      screen = {
        draw(items) {
          rows.forEach((r, n) => { if (over(v, r, 2)) sel = n; });
          rows.forEach((r, n) => {
            v.show(v.at("selected", r), n === sel);
            v.show(v.at("unselected", r), n !== sel);
            v.tint[v.at("Option", r)] = n === sel ? SELECTED : UNSELECTED;
          });
          drawView(items, res!, v);
        },
        click(x, y) { const n = rows.findIndex((r) => v.hit(r, x, y, 2)); if (n >= 0) acts[n](); },
        key(e) {
          if (e.key === "ArrowDown" || e.key === "s") sel = (sel + 1) % rows.length;
          else if (e.key === "ArrowUp" || e.key === "w") sel = (sel + rows.length - 1) % rows.length;
          else if (e.key === "Enter" || e.key === " ") acts[sel]();
        },
        back: () => endPause("continue"),
      };
    };
    // Settings [data: SettingsMenu, AudioSettings ... UISettings prefabs: the blue background, a title in a border at 6.5 units, names right-aligned
    // 10 px left of the middle and values 10 px right of it, 14 px a line and 4 between, in a window 11 units high whose middle is at -0.5;
    // decompiled: LinearLayoutUIComponent, UIScrollWindow (centerVertically)]. The Back line is ours: the game only has its button for that
    let aims: HTMLCanvasElement[] = []; // the crosshair, plain and outlined
    let arrowPic: HTMLCanvasElement | null = null;
    void Promise.all(AIM_FILES.map((f) => (assets[f] ? bitmapOf(assets[f]) : null))).then((b) => { if (b[0] && b[1]) aims = b as HTMLCanvasElement[]; });
    if (assets["sactx-0-256x128-Uncompressed-ui"]) void bitmapOf(assets["sactx-0-256x128-Uncompressed-ui"]).then((b) => { arrowPic = b; });
    const seasonAtStart = prefs.season;
    const settingsScreen = () => settingsPage("main");
    const settingsPage = (page: string, from = 0) => {
      const P = PAGES[page], home = pause ? pauseScreen : titleScreen;
      const leave = () => {
        if (page !== "main") { settingsPage("main", PAGES.main.rows.findIndex((r) => r.go === page)); return; }
        // (what the season dresses is put on while the game loads)
        if (!pause && prefs.season !== seasonAtStart) { location.reload(); return; }
        home();
      };
      const rows: (Row | null)[] = [...P.rows.filter((r) => !r.only || (r.only === "game") === !!pause).filter((r) => r.run !== "fullscreen" || canFill()), null]; // (null: Back)
      const frameView = new View([
        { n: "background", p: -1, x: 0, y: 0, sr: { s: "title_background_1", o: 19990, c: [0.0902, 0.1529, 0.2, 1] } },
        { n: "Title", p: -1, x: 0, y: 6.5 },
        { n: "Title 9-slice", p: 1, x: 0, y: -0.0625, sr: { s: "32x32_menu_border", o: 20000, m: 1, w: 16, h: 1.7 } },
        { n: "Title bigtext shadow", p: 1, x: 0, y: -0.125, t: { k: P.t[0], en: P.t[1], f: 67108912, cap: 0, ha: 1, va: 1, o: 20001, c: [0, 0, 0, 1], loc: 1 } },
        { n: "Title bigtext", p: 1, x: 0, y: 0, t: { k: P.t[0], en: P.t[1], f: 67108912, cap: 0, ha: 1, va: 1, o: 20002, loc: 1 } },
      ] as MenuNode[]);
      const STEP = 18, TOP = 55, HIGH = 176, tall = rows.length * STEP - 4, most = Math.max(0, tall - HIGH), y0 = most ? TOP : Math.round(TOP + (HIGH - tall) / 2);
      const font = () => res!.fonts.get("boldMedium"), gem = () => { const f = font(), g = f?.glyphs.get("♦"); return g && f!.glyphs.has("♢") ? g.w + f!.spacing : 8; };
      let sel = Math.max(0, from), scroll = 0, waiting = "", lastAt = "";
      const show = () => { const y = sel * STEP; scroll = Math.max(0, Math.min(most, Math.max(Math.min(scroll, y), y + STEP - 4 - HIGH))); };
      const dimmed = (r: Row | null) => !!r && ((r.dim === "game" && !!pause) || (r.k === "fps" && prefs.vsync)); // [decompiled: TargetFrameRate is greyed out with V-sync on]
      const valueOf = (r: Row): string => {
        const say = (t: [string, string]) => term(t[0], t[1]);
        if (r.key) return waiting === r.key ? "Press a key" : keyName(r.key);
        if (r.run === "fullscreen") return document.fullscreenElement ? term("Menu/Fullscreen", "Fullscreen") : term("Menu/Windowed", "Windowed");
        if (!r.k) return "";
        if (r.ways) return say(r.ways[prefs[r.k] as number]);
        return prefs[r.k] ? term("on", "On") : term("off", "Off");
      };
      const changed = (r: Row) => { if (r.k === "vibration") rumble(0.18); if (r.k === "brightness") shade(); };
      const act = (way: -1 | 0 | 1) => {
        const r = rows[sel];
        if (dimmed(r)) return;
        if (!r) { if (!way) leave(); }
        else if (r.run === "fullscreen") flipFill();
        else if (r.k) { changePref(r.k, way); changed(r); }
        else if (way) return;
        else if (r.go) settingsPage(r.go);
        else if (r.key) waiting = r.key;
        else if (r.run === "files") gameFilesScreen();
        else if (r.run === "defaults") resetKeys();
        else if (r.run === "stuck") confirm(screen!, () => endPause("stuck"), term("Menu/GetOutOfStuckPositionDialogue", "Do you want to kill your character to get out of a stuck position?"), term("yes", "Yes"));
      };
      const at = (y: number) => { const n = Math.floor((y - y0 + scroll + 2) / STEP); return y >= TOP - 2 && y < TOP + HIGH + 2 && n >= 0 && n < rows.length ? n : -1; };
      const inRow = (x: number) => x > 40 && x < SCREEN_W - 40;
      const gemAt = (r: Row | null, x: number) => { if (!r?.steps) return -1; const n = Math.floor((x - SCREEN_W / 2 - 10) / gem()); return n >= 0 && n < r.steps ? n : -1; };
      screen = {
        draw(items) {
          drawView(items, res!, frameView);
          // the mouse picks a line when it moves, so that the keys can too
          const here = `${mouse.x},${mouse.y}`, over = inRow(mouse.x) ? at(mouse.y) : -1;
          if (here !== lastAt && over >= 0 && !waiting) sel = over;
          lastAt = here;
          items.push({ o: 20003, seq: 0, f: (c) => {
            c.save();
            c.beginPath(); c.rect(0, TOP - 3, SCREEN_W, HIGH + 6); c.clip();
            rows.forEach((r, n) => {
              const y = y0 + n * STEP + 7 - scroll, on = n === sel, grey = dimmed(r), col = grey ? UNSELECTABLE : on ? SELECTED : UNSELECTED, mid = SCREEN_W / 2;
              if (y < TOP - 12 || y > TOP + HIGH + 12) return;
              const name = r ? term(r.t[0], r.t[1]) : term("back", "Back");
              if (!r || (!r.k && !r.key && r.run !== "fullscreen")) { drawTextPx(c, res!, "boldMedium", name, mid, y, 1, 1, col); return; }
              drawTextPx(c, res!, "boldMedium", name, mid - 10, y, 2, 1, col);
              const vcol = grey ? UNSELECTABLE : on ? SELECTED_VALUE : UNSELECTED;
              if (r.steps) {
                // the marks a press would fill light up under the mouse [decompiled: PreSelectVolume]
                const n2 = marks(r), g = gemAt(r, mouse.x), lit = on && over === n && g >= 0 ? g + 1 : n2, f = font(), wide = gem();
                for (let i = 0; i < r.steps; i++) {
                  const full = i < n2, color = on && i < lit ? SELECTED_VALUE : UNSELECTED, x = mid + 10 + i * wide;
                  if (f?.glyphs.has("♦") && f.glyphs.has("♢")) drawTextPx(c, res!, "boldMedium", full ? "♦" : "♢", x, y, 0, 1, color);
                  else for (let j = 0; j < 7; j++) { // (no such letters in the font)
                    const w = 3 - Math.abs(3 - j);
                    c.fillStyle = `rgba(${color.slice(0, 3).map((q) => Math.round(q * 255)).join()},${color[3]})`;
                    if (full) c.fillRect(x + 3 - w, y - 4 + j, w * 2 + 1, 1);
                    else { c.fillRect(x + 3 - w, y - 4 + j, 1, 1); if (w) c.fillRect(x + 3 + w, y - 4 + j, 1, 1); }
                  }
                }
                return;
              }
              const b = drawTextPx(c, res!, "boldMedium", valueOf(r), mid + 10, y, 0, 1, vcol), x = Math.round((b ? b[2] : mid + 60) + 8);
              if (r.k === "cursor" && arrowPic) c.drawImage(recolour(arrowPic, 147, 94, 8, 8, cursorRamp(prefs.cursor), POINTER_REDS), x, y - 4);
              if ((r.k === "aim" || r.k === "aimOutline") && aims.length) c.drawImage(recolour(aims[prefs.aimOutline], 0, 0, 9, 9, aimRamp(prefs.aim, !!prefs.aimOutline)), x, y - 5);
            });
            c.restore();
            if (most) { // [data: MenuScrollBar at 10.375 units]
              const h = Math.round((HIGH * HIGH) / tall), x = SCREEN_W / 2 + 166;
              c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(x - 2, TOP, 4, HIGH);
              c.fillStyle = "rgb(128,128,128)"; c.fillRect(x - 2, TOP + Math.round(((HIGH - h) * scroll) / most), 4, h);
            }
          } });
        },
        click(x, y) {
          if (waiting) { waiting = ""; return; }
          const n = inRow(x) ? at(y) : -1;
          if (n < 0) return;
          sel = n;
          const r = rows[n], g = gemAt(r, x);
          if (r && g >= 0) { setMarks(r, g + 1); changed(r); } else act(0);
        },
        key(e) {
          if (waiting) {
            e.preventDefault();
            // (a key that can't be used leaves it waiting)
            if (!e.repeat && setKey(waiting, e.key.toLowerCase())) waiting = "";
            return;
          }
          if (e.key === "Tab" || e.key === " ") e.preventDefault();
          if (e.key === "ArrowDown" || e.key === "s") { sel = (sel + 1) % rows.length; show(); }
          else if (e.key === "ArrowUp" || e.key === "w") { sel = (sel + rows.length - 1) % rows.length; show(); }
          else if (e.key === "ArrowLeft" || e.key === "a") act(-1);
          else if (e.key === "ArrowRight" || e.key === "d") act(1);
          else if (!e.repeat && (e.key === "Enter" || e.key === " ")) act(0);
        },
        wheel(dy) { scroll = Math.max(0, Math.min(most, scroll + dy * STEP)); },
        taking: () => !!waiting,
      back() { if (waiting) waiting = ""; else leave(); },
      };
      show();
    };
    const gameFilesScreen = () => {
      const menu = new View("mainMenu");
      menu.show(menu.roots[0], true);
      const files = menu.at("container/options"), back = menu.at("container/quit");
      menu.text(files, "Change game files");
      menu.text(back, term("back", "Back"));
      optionList(menu, [files, back], [() => dbDelete(ASSETS_KEY).then(() => location.reload()), settingsScreen], settingsScreen,
        [new View("titleBackground"), logoView(), new View("titleLegal")]);
    };
    // Quit: a page may only close itself if a script opened it, so otherwise say it can be closed
    const quitScreen = () => {
      window.close();
      const text = (s: string, y: number, c: number[]) => (items: DrawItem[]) => items.push({ o: 1, seq: 0, f: (ctx2) => { drawTextPx(ctx2, res!, "boldMedium", s, SCREEN_W / 2, y, 1, 1, c); } });
      const lines = [text("You can close this tab now.", SCREEN_H / 2 - 10, [1, 1, 1, 1]), text("Click to go back", SCREEN_H / 2 + 10, UNSELECTED)];
      screen = { draw(items) { for (const l of lines) l(items); }, click: titleScreen, key: titleScreen, back: titleScreen };
    };

    // a confirm box over the current screen ("Delete progress?" / Cancel / Delete)
    // [decompiled: SaveSlotDeleteOption, WorldSlotDeleteOption: resetSaveDataDialogue with the
    // options cancelDialogue and delete; the box's own layout is not ported: drawn with the
    // menu border and the bold medium font]
    const confirm = (under: Screen, onYes: () => void, ask = term("resetSaveDataDialogue", "Delete progress?"), yes = term("delete", "Delete")) => {
      const long = ask.length > 25, h = long ? 6 : 4.5; // (a longer question takes three lines)
      const box = new View([
        { n: "box", p: -1, x: 0, y: long ? 1.75 : 1, sr: { s: "32x32_menu_border", o: 20021, m: 1, w: 12, h } },
        // filled with the menus' background blue [data: menu background tint (0.09, 0.153, 0.2)]
        { n: "fill", p: 0, x: 0, y: 0, sx: 12 * 16 - 4, sy: h * 16 - 4, sr: { s: "white_pixel", o: 20020, c: [0.0902, 0.1529, 0.2, 1] } },
      ] as MenuNode[]);
      const opts = [term("cancelDialogue", "Cancel"), yes];
      const boxes: ([number, number, number, number] | undefined)[] = [];
      let sel = 0;
      screen = {
        draw(items, t) {
          under.draw(items, t);
          items.push({ o: 20019, seq: 0, f: (c) => { c.fillStyle = "rgba(0,0,0,0.6)"; c.fillRect(0, 0, SCREEN_W, SCREEN_H); } });
          drawView(items, res!, box);
          items.push({ o: 20022, seq: 0, f: (c) => {
            drawTextPx(c, res!, "boldMedium", ask, SCREEN_W / 2, SCREEN_H / 2 - (long ? 40 : 30), 1, 1, [1, 1, 1, 1], 180);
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
    // a scroll bar's handle is as long as the part of the list you see, 0.625 at least, and runs down its bar [data: ScrollBar 6.125 long;
    // decompiled: ScrollBar.UpdateHandleSize, UpdateScrollBarPosition]
    const barAt = (v: View, handle: number, part: number, down: number) => {
      const h = Math.max(0.625, part * 6.125);
      for (const q of v.n) if (q.p === handle && q.sr) q.sr = { ...q.sr, h };
      v.n[handle].y = (6.125 - h) * (0.5 - down);
    };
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
          if (handle >= 0) barAt(v, handle, visible / (visible + maxScroll), maxScroll ? scroll / maxScroll : 0);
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
    // Creative worlds list the creative characters (files 30-59), the others the ordinary ones (0-29)
    // [decompiled: ChooseCharacterMenu.SetupSaveSlots]
    const characterScreen = async (w: World) => {
      world = w;
      const first = isCreativeWorld(w) ? CREATIVE_START : 0;
      const bySlot = new Map((await loadCharacters()).filter((c) => isCreativeCharacter(c.index) === isCreativeWorld(w)).map((c) => [c.index - first, c]));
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
      const choose = async (k: number) => {
        const c = bySlot.get(k);
        if (!c) { typeScreen(w, first + k); return; }
        finish(w, c);
      };
      const remove = (k: number) => {
        const c = bySlot.get(k);
        if (c) confirm(screen!, async () => { await removeCharacter(c.index); characterScreen(w); });
      };
      slotScreen(list, [bgI, del], [choose, remove], () => worldScreen(), (items, kk, on) => {
        const y = list.slotY(kk), c = bySlot.get(kk);
        // an empty slot shows "Character slot"; a filled one its name, type, health and character
        // [decompiled: SaveSlotPlayOption.UpdateSlot]
        s.text(slotNum, String(kk + 1));
        s.text(text, c ? " " : term("Menu/CharacterSlot", "Character slot"));
        for (const i of [buttons, health, souls, del]) s.show(i, !!c);
        if (c) {
          s.text(nameI, c.name);
          s.text(typeI, term(TYPE_TERM[c.type], "Standard"));
          s.tint[typeI] = TYPE_SLOT_COLOR[c.type];
          s.text(healthNum, `${c.stats.maxHealth}/${c.stats.maxHealth}`);
          SOUL_ORDER.forEach((id, n) => s.show(s.find(`soul${n + 1}`, souls), !!c.stats.souls?.includes(id)));
        }
        hoverParts(s, play, on === 0);
        hoverParts(s, del, on === 1);
        drawView(items, res!, s, { ox: list.base.x, oy: y, clip: list.clip });
        if (c) {
          const p = worldPos(s, root, list.base.x, y);
          drawPlayer(items, c.icon, p.x, p.y, 1, 20, 1, list.clip); // facing right [decompiled: UpdateSlot]
        }
      }, v);
    };
    // The shared part of the two slot lists: hovering, scrolling, keys. cols: each slot's buttons from
    // left to right, as nodes of the slot view; acts: what each does with a slot number
    const slotScreen = (list: ReturnType<typeof slotList>, cols: number[], acts: ((k: number) => void)[], back: () => void,
      drawSlot: (items: DrawItem[], k: number, on: number) => void, bgView: View) => {
      let sel = 0, col = 0;
      const hits: { k: number; b: ([number, number, number, number] | undefined)[] }[] = [];
      const at = (x: number, y: number): [number, number] | undefined => {
        if (y < list.clip[0]) return undefined;
        for (const h of hits) {
          const c = h.b.findIndex((b) => !!b && x >= b[0] && x < b[2] && y >= b[1] && y < b[3]);
          if (c >= 0) return [h.k, c];
        }
      };
      screen = {
        draw(items) {
          list.bar();
          drawView(items, res!, bgView);
          hits.length = 0;
          for (let k = 0; k < SLOTS; k++) {
            const y = list.slotY(k);
            if (y - 1.5 > (SCREEN_H / 2 - list.clip[0]) / PPU || y + 1.5 < -SCREEN_H / 2 / PPU) continue;
            drawSlot(items, k, k === sel ? col : -1);
            hits.push({ k, b: cols.map((c) => list.slot.bounds(c)) });
          }
          const h = at(mouse.x, mouse.y);
          if (h) [sel, col] = h;
        },
        click(x, y) { const h = at(x, y); if (h) acts[h[1]](h[0]); },
        wheel: (dy) => list.wheel(dy),
        key(e) {
          if (e.key === "ArrowDown") { sel = Math.min(SLOTS - 1, sel + 1); list.ensure(sel); }
          else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); list.ensure(sel); }
          else if (e.key === "ArrowRight") col = Math.min(cols.length - 1, col + 1);
          else if (e.key === "ArrowLeft") col = Math.max(0, col - 1);
          else if (e.key === "Enter" || e.key === " ") acts[col](sel);
        },
        back,
      };
    };

    // ---------- Character type [data: CharacterTypeSelectionMenu.prefab; decompiled:
    // CharacterTypeSelectionMenu, CharacterTypeOption_Selection] ----------
    const typeScreen = (w: World, index: number) => {
      const v = new View("characterType");
      v.show(v.roots[0], true);
      v.n[v.find("blackBackground")].sr!.o = -6; // behind the picture, which has the same order in the prefab
      const box = v.find("SelectionType"), done = v.find("DoneButton"), desc = v.find("description");
      const label = v.at("text", box), shadow = v.at("textShadow", box), arrows = [v.at("arrowLeft", box), v.at("arrowRight", box)];
      const border = v.at("Border", v.find("DescContainer"));
      let t0 = 0; // starts on Standard [decompiled: ResetType]
      const stepType = (d: number) => { t0 = (t0 + d + CHARACTER_TYPES.length) % CHARACTER_TYPES.length; };
      const next = () => customizeScreen(w, index, CHARACTER_TYPES[t0]);
      screen = {
        draw(items) {
          const type = CHARACTER_TYPES[t0], k = TYPE_TERM[type];
          v.text(label, term(k));
          v.text(shadow, term(k));
          v.tint[label] = TYPE_COLOR[type];
          v.text(desc, term(`${k}Desc`));
          // the box fits the text [decompiled: UpdateType: text height + 0.875]
          v.n[border].sr!.h = textHeight(res!, v.n[desc].t!.f, term(`${k}Desc`), v.n[desc].t!.mw ?? 0) + 0.875;
          for (const a of arrows) hoverParts(v, a, over(v, a, 2));
          hoverParts(v, done, over(v, done));
          drawView(items, res!, v);
        },
        click(x, y) {
          arrows.forEach((a, side) => { if (v.hit(a, x, y, 2)) stepType(side ? 1 : -1); });
          if (v.hit(label, x, y, 2)) stepType(1);
          if (v.hit(done, x, y)) next();
        },
        key(e) {
          if (e.key === "ArrowLeft") stepType(-1);
          else if (e.key === "ArrowRight") stepType(1);
          else if (e.key === "Enter") next();
        },
        back: () => characterScreen(w),
      };
    };

    // ---------- Create character [data: CharacterCustomizationUI.prefab;
    // decompiled: CharacterCustomizationMenu, CharacterCustomizationOption_*] ----------
    const customizeScreen = async (w: World, index: number, type: CharacterType) => {
      const v = new View("customize");
      v.show(v.roots[0], true);
      const look: Look = mirror ? { ...mirror.icon } : defaultLook();
      const pal = getPalettes(assets);
      const count = (kind: keyof typeof pal) => Math.max(1, pal[kind]?.options.length ?? 1);
      const randomize = () => {
        const r = (n: number) => Math.floor(Math.random() * n);
        look.body = r(2); look.hairStyle = 1 + r(HAIR_STYLES); look.skin = r(count("BodySkin"));
        look.hair = r(count("HairSkin")); look.eyes = r(count("EyeSkin")); look.shirt = r(count("ShirtSkin")); look.pants = r(count("PantsSkin"));
      };
      // a new character starts randomized [decompiled: SetPlayerController calls Randomize once]
      if (!mirror) randomize();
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
      const roleRoot = v.at("RoleContainer/root"), roleBack = v.n.findIndex((q) => q.n === "RoleBackground");
      const roleTitle = [v.at("roleTitle/text", roleRoot), v.at("roleTitle/textShadow", roleRoot)];
      const roleDesc = v.at("roleDesc", roleRoot), perk = v.at("skillPerk", roleRoot);
      const perksTitle = [v.at("perksTitle", roleRoot), v.at("perksTitleShadow", roleRoot)];
      const topEdge = v.at("topEdge", roleRoot);
      const items2 = [v.at("item1", roleRoot), v.at("item2", roleRoot)];
      const player = v.find("PlayerRoot");
      const blinkX = v.n[blinker].x;
      let saving = false;
      if (mirror) for (const i of [nameIn, rowI[7], v.at("RoleContainer")]) v.show(i, false);
      const save = async () => {
        if (mirror) { mirror.icon = { ...look }; finish(w, mirror); return; }
        if (!name.trim() || saving) return;
        saving = true;
        const c: Character = { ...newCharacter(name.trim(), type, look, role, isCreativeCharacter(index)), index };
        await saveCharacter(c);
        finish(w, c); // [decompiled: CharacterCustomizationMenu.StoreCharacterAndStartGame]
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
          v.tint[doneText] = name.trim() || mirror ? undefined : UNSELECTABLE;
          // the role panel [decompiled: CharacterCustomizationOption_Selection.UpdateRole]
          const R = MENU_ROLES[role];
          // the picture behind you goes with the role; the Magic Mirror has its own [decompiled: UpdateRole; data: roleBackgroundSprites]
          const behind = `roleBackground_${mirror ? "magicMirror" : (R?.title ?? "explorer").toLowerCase()}`, bg = MENU_SPRITES[behind]?.tex;
          if (roleBack >= 0 && v.n[roleBack].sr) v.n[roleBack].sr!.s = bg && res!.tex.has(bg) ? behind : "roleBackground_explorer";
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
          rows.forEach(([, f], r) => arrows[r].forEach((a, side) => { if (!(mirror && r === 7) && v.hit(a, x, y, 2)) f(side ? 1 : -1); }));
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
        back: () => (mirror ? finish(w, mirror) : typeScreen(w, index)),
      };
    };
    const wTxt = (f: { glyphs: Map<string, { w: number }>; spacing: number; space: number }, s: string) => {
      let w = 0;
      for (const ch of s) { const g = f.glyphs.get(ch); w += g ? g.w + f.spacing : ch === " " ? f.space : 0; }
      return Math.max(0, w - f.spacing);
    };

    // ---------- Select world [data: SelectWorldMenu.prefab, WorldSlot.prefab] ----------
    const worldScreen = async () => {
      world = null;
      const worlds = await loadWorlds();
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
      const iconI = s.at("icon", cont), crystalI = [1, 2, 3].map((n) => s.find(`crystal${n}`, crystals));
      const bySlot = new Map(worlds.map((w) => [w.index, w]));
      const months = term("months", "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec").split(" ");
      const choose = (k: number) => { const w = bySlot.get(k); if (w) characterScreen(w); else worldSettingsScreen(k); };
      const info = async (k: number) => { const w = bySlot.get(k); if (w) worldSettingsScreen(k, { w, params: await loadParams(k) }); };
      const remove = (k: number) => {
        if (bySlot.has(k)) confirm(screen!, async () => { await removeWorld(k); worldScreen(); });
      };
      slotScreen(list, [bgI, more, del], [choose, info, remove], titleScreen, (items, kk, on) => {
        const w = bySlot.get(kk);
        // [decompiled: WorldSlotPlayOption.UpdateSlot: "World slot" when empty; else name, icon, mode in
        // its color ("... - Classic world" for old ones), the crystals put into the boss statues, and
        // the creation date "{2} {1}, {0}" with month, day, year]
        s.text(number, String(kk + 1)); // [decompiled: SelectWorldMenu.SetupSaveSlots number.Render(slot + 1)]
        s.text(text, w ? " " : term("Menu/CreateWorld", "Create world"));
        for (const i of [cont, crystals, more, del]) s.show(i, !!w);
        if (w) {
          s.text(wName, w.name);
          const mode = term(MODE_TERM[w.worldMode] ?? "NormalMode", "Standard");
          s.text(wMode, w.worldGenerationType === "Classic" ? term("Menu/ClassicWorldFormat").replace("{0}", mode) : mode);
          s.tint[wMode] = MODE_COLORS[w.worldMode] ?? MODE_COLORS[0];
          s.n[iconI].sr!.s = WORLD_ICONS[w.iconIndex] ?? WORLD_ICONS[0];
          CRYSTALS.forEach((c, n) => s.show(crystalI[n], w.activatedCrystals.includes(c)));
          const d = new Date(w.creationDate);
          s.text(date, term("dateFormat", "{2} {1}, {0}").replace("{0}", String(d.getFullYear())).replace("{1}", String(d.getDate())).replace("{2}", months[d.getMonth()] ?? ""));
        }
        hoverParts(s, play, on === 0);
        hoverParts(s, more, on === 1);
        s.show(s.at("icon (1)", more), true); // its middle dot, not a highlight
        hoverParts(s, del, on === 2);
        drawView(items, res!, s, { ox: list.base.x, oy: list.slotY(kk), clip: list.clip });
      }, vv);
    };

    // ---------- Create world [data: CreateWorldMenu.prefab; decompiled: WorldSettingsMenu,
    // WorldInfoMenu, SelectWorldModeOption, SelectParamValueOption] ----------
    // With `open`, the same screen shows an existing world's seed and settings: only its name and icon
    // can change then [decompiled: WorldSlotMoreOption, WorldInfoMenu.readOnly]
    const worldSettingsScreen = (index: number, open?: { w: World; params: Partial<Record<string, number>> }) => {
      // a third tab for the content bundles, made like the second [decompiled: WorldSettingsMenu
      // worldContentMenu; the game's own create menu leaves it out and adds every bundle]
      const nodes: MenuNode[] = MENU_LAYOUT.createWorld.map((x) => structuredClone(x));
      const layout = new View("createWorld");
      const third = layout.subtree(layout.find("GenerationTab"));
      nodes.push(...third.map((x) => ({ ...x, p: x.p < 0 ? layout.find("Tabs") : x.p + layout.n.length, n: x.p < 0 ? "ContentTab" : x.n })));
      const v = new View(nodes);
      const tabs = v.find("Tabs");
      const tabI = ["InfoTab", "GenerationTab", "ContentTab"].map((n) => v.at(n, tabs));
      v.text(v.at("Title bigtext", tabI[2]), term("Menu/WorldSettingsContentTabTitle"));
      // the tabs sit side by side [data: GenerationTab's place in CreateWorldMenu.prefab]
      tabI.forEach((i, n) => { v.n[i].x = n * 5.375; });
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
      // the content list: the same rows, holding the bundles
      const cv = new View(v.subtree(scrollable));
      const bundleRows = cv.kids[cv.at("LinearLayoutUIComponent")];
      bundleRows.forEach((r, n) => {
        const b = CONTENT_BUNDLES[n];
        cv.show(r, !!b);
        if (b) { cv.text(cv.at("titleText", r), b.title); cv.text(cv.at("desc", r), b.desc); }
      });
      const bundles = new Set(open ? open.w.contentBundles : CONTENT_BUNDLES.map((b) => b.id));
      // [data: ViewportMask at y 0.375 scaled 256 x 156: a one-pixel mask, so 256 x 156 pixels]
      const viewClip: [number, number] = [Math.round(SCREEN_H / 2 - 0.375 * PPU - 78), Math.round(SCREEN_H / 2 - 0.375 * PPU + 78)];
      const params = PARAM_NAMES.map((p) => open?.params[p] ?? 2); // every setting starts at Normal [decompiled: SelectParamValueOption]
      const reset = v.find("ResetButton", gen), barHandle = v.find("Handle", v.find("MenuScrollBar", gen));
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
      const fields = open ? [open.w.name, open.w.seedString] : ["", ""];
      let focus = 0, modeIdx = open ? Math.max(0, MODES.indexOf(open.w.worldMode)) : 0, icon = open?.w.iconIndex ?? 0, tab = 0, busy = false;
      const scroll = [0, 0, 0], listH = [0, 0, 0];
      // a creative world is empty and flat: no seed, no generation settings, no bundles [decompiled:
      // WorldInfoMenu.Activate seedSection, WorldSettingsMenu.UpdateSubMenusAvailable: FullRelease only]
      const creative = () => MODES[modeIdx] === MODE_CREATIVE;
      const create = async () => {
        if (open || busy || !fields[0].trim()) return;
        busy = true;
        const seedString = !creative() && fields[1].trim() ? fields[1] : randomSeedText(), seed = seedFromText(seedString);
        const w: World = { ...newWorldInfo({
          name: fields[0].trim(), seed, seedString, worldMode: MODES[modeIdx], iconIndex: icon,
          contentBundles: CONTENT_BUNDLES.filter((b) => bundles.has(b.id)).map((b) => b.id), bundlesOff: CONTENT_BUNDLES.filter((b) => !bundles.has(b.id)).map((b) => b.id),
        }), index };
        await createWorld(w, creative() ? {} : Object.fromEntries(PARAM_NAMES.map((p, i) => [p, params[i]])));
        characterScreen(w);
      };
      const leave = async () => {
        if (open) await saveWorldInfo({ ...open.w, name: fields[0].trim() || open.w.name, iconIndex: icon });
        worldScreen();
      };
      // Stack a tab's rows [decompiled: LinearLayoutUIComponent; data: each row gap 1 px, padding 4 px,
      // background sized to fit; its selector a 256 x 16 px wrapper; the list gap 4 px from the
      // top]. Text heights from the text itself. Returns the list's height.
      const stackRows = (view: View, rows: number[]) => {
        const px = 1 / PPU;
        let ly = 0;
        for (const r of rows) {
          if (!view.shown(r)) continue;
          const title = view.at("titleText", r), w = view.at("WrapperUIComponent", r), desc = view.at("desc", r);
          const hOf = (i: number) => { const t0 = view.n[i].t!; return textHeight(res!, t0.f, view.str[i] ?? t0.en ?? "", t0.mw ?? 0); };
          let cy = -4 * px;
          const th = hOf(title);
          view.n[title].y = cy - th / 2;
          cy -= th + px;
          view.n[w].y = cy - 0.5;
          cy -= 1 + px;
          const dh = hOf(desc);
          view.n[desc].y = cy - dh / 2;
          cy -= dh + 4 * px;
          const bg = view.at("background", r);
          view.n[bg].y = cy / 2;
          view.n[bg].sr!.h = -cy;
          view.n[r].y = ly;
          ly += cy - 4 * px;
        }
        return -ly;
      };
      const rowArrows = (view: View, r: number) => { const w = view.at("WrapperUIComponent", r); return [view.at("arrowLeft", w), view.at("arrowRight", w)]; };
      const stepIcon = (d: number) => { icon = (icon + d + WORLD_ICONS.length) % WORLD_ICONS.length; }; // [decompiled: SelectWorldIconOption]
      screen = {
        draw(items, t) {
          // tabs: the chosen one bright, the others darkened [data: Title 9-slice (Dark)]
          tabI.forEach((ti, n) => {
            v.show(ti, n === 0 || !creative());
            v.show(v.at("Title 9-slice (Dark)", ti), n !== tab);
            v.show(v.at("selectedMarker", ti), over(v, ti));
          });
          v.show(info, tab === 0);
          v.show(gen, tab !== 0); // both lists sit in the same frame
          v.show(seedBlock, !creative());
          v.show(reset, tab === 1 && !open);
          v.show(done, !open);
          for (const a of modeArrows) v.show(a, !open);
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
          v.show(v.at("selectedMarker", diff), !open && over(v, diff, 4));
          for (const a of [...modeArrows, ...iconArrows]) hoverParts(v, a, over(v, a, 2));
          hoverParts(v, copy, over(v, copy));
          const ic = v.at("background/icon", iconSel);
          if (ic >= 0) v.n[ic].sr = { s: WORLD_ICONS[icon], o: 305 };
          listH[1] = stackRows(gv, paramRows);
          listH[2] = stackRows(cv, bundleRows);
          // the scroll bar's handle runs the length of its bar [data: MenuScrollBar 6.125 long, handle 1.25]
          barAt(v, barHandle, Math.min(1, 9.75 / listH[tab]), scroll[tab] / Math.max(1e-6, listH[tab] - 9.75));
          const inView = mouse.y >= viewClip[0] && mouse.y < viewClip[1];
          const drawRow = (view: View, r: number, text: string, left: boolean, right: boolean) => {
            const w = view.at("WrapperUIComponent", r), arrows = rowArrows(view, r);
            view.text(view.at("optionText", w), text);
            fitSelector(view, w);
            [left, right].forEach((on, side) => {
              view.show(arrows[side], on && !open);
              hoverParts(view, arrows[side], inView && over(view, arrows[side], 2));
            });
            view.show(view.at("selectedMarker", w), !open && inView && over(view, w, 4));
          };
          // no arrow past either end [decompiled: SelectParamValueOption.UpdateText]
          paramRows.forEach((r, n) => drawRow(gv, r, term(PARAM_TERMS[params[n]], "Normal"), params[n] > 0, params[n] < PARAM_TERMS.length - 1));
          bundleRows.forEach((r, n) => { if (CONTENT_BUNDLES[n]) drawRow(cv, r, term(bundles.has(CONTENT_BUNDLES[n].id) ? "on" : "off"), true, true); });
          hoverParts(v, reset, over(v, reset));
          hoverParts(v, done, over(v, done));
          v.tint[doneText] = fields[0].trim() ? undefined : UNSELECTABLE;
          drawView(items, res!, v);
          if (tab) drawView(items, res!, tab === 1 ? gv : cv, { ox: listPos.x, oy: listPos.y + scroll[tab], clip: viewClip });
        },
        click(x, y) {
          tabI.forEach((ti, n) => { if (v.hit(ti, x, y)) tab = n; });
          if (tab === 0) {
            inputs.forEach((i, n) => { if (v.hit(v.at("background", i), x, y) && !(open && n === 1)) focus = n; });
            iconArrows.forEach((a, side) => { if (v.hit(a, x, y, 2)) stepIcon(side ? 1 : -1); });
            modeArrows.forEach((a, side) => { if (v.hit(a, x, y, 2)) { modeIdx = (modeIdx + (side ? 1 : MODES.length - 1)) % MODES.length; if (creative()) focus = 0; } });
            if (v.hit(copy, x, y)) navigator.clipboard?.writeText(fields[1]).catch(() => {});
          } else if (!open) {
            const inView = y >= viewClip[0] && y < viewClip[1];
            if (inView && tab === 1) paramRows.forEach((r, n) => rowArrows(gv, r).forEach((a, side) => { if (gv.hit(a, x, y, 2)) params[n] = Math.max(0, Math.min(4, params[n] + (side ? 1 : -1))); }));
            if (inView && tab === 2) bundleRows.forEach((r, n) => {
              const b = CONTENT_BUNDLES[n];
              if (b && cv.hit(cv.at("WrapperUIComponent", r), x, y, 2) && !bundles.delete(b.id)) bundles.add(b.id);
            });
            if (v.hit(reset, x, y)) params.fill(2);
          }
          if (v.hit(done, x, y)) create();
        },
        // the list scrolls within its 9.75-unit window [data: Scrollable windowHeight 9.75]
        wheel(dy) { if (tab) scroll[tab] = Math.max(0, Math.min(Math.max(0, listH[tab] - 9.75), scroll[tab] + dy)); },
        key(e) {
          if (e.key === "Enter") { if (open) leave(); else create(); return; }
          if (e.key === "Tab") { if (!open && !creative()) focus = 1 - focus; e.preventDefault(); return; }
        },
        get text() { return tab === 0 ? { get: () => fields[focus], set: (s: string) => { fields[focus] = s; }, max: 24 } : undefined; },
        back: leave,
      };
    };

    if (pause) { void (pauseRes ??= loadMenuRes(assets)).then((r) => { res = r; pauseScreen(); }); return; }
    Promise.all([loadMenuRes(assets), migrateSaves().catch((err) => console.warn("Could not move old saves to files:", err))]).then(([r]) => {
      res = r;
      if (mirror) { customizeScreen({} as World, mirror.index, mirror.type); return; }
      // the dev server reloaded the page in the middle of a game: straight back in
      const back = sessionStorage.getItem(RESUME);
      sessionStorage.removeItem(RESUME);
      if (import.meta.env.DEV && back) {
        Promise.all([loadCharacters(), loadWorlds()]).then(([cs, ws]) => {
          const [wi, ci] = back.split(",").map(Number), w = ws.find((x) => x.index === wi), c = cs.find((x) => x.index === ci);
          if (w && c) finish(w, c); else titleScreen();
        });
        return;
      }
      // dev-only shortcut for testing: ?autoplay jumps into the most recent world, with the most
      // recent character that may enter it
      if (import.meta.env.DEV && new URLSearchParams(location.search).has("autoplay")) {
        Promise.all([loadCharacters(), loadWorlds()]).then(([cs, ws]) => {
          const w = ws.sort((a, b) => b.played - a.played)[0];
          const c = w && cs.filter((x) => isCreativeCharacter(x.index) === isCreativeWorld(w)).sort((a, b) => b.played - a.played)[0];
          if (w && c) finish(w, c); else titleScreen();
        });
        return;
      }
      pressScreen();
    });
  });
}
