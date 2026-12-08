import { loadFont, textCanvas } from "./font";
import { ASSETS_KEY, FONTS, GAME_SUBTITLE, GAME_TITLE, HAIR_STYLES, LOGO_KEY, TITLE_BG, TITLE_TEXT, WORLDS_KEY } from "./config";
import { type Look, buildCharacter, defaultLook, getPalettes, lookFromSave, normalizeLook } from "./character";
import { dbDelete, dbGet, dbSet } from "./db";

// ---------- Title screen and world list ----------
export type WorldMeta = { id: string; name: string; seed: number; created: number; played: number };
// Characters are kept apart from worlds, like the game: a character carries its own look,
// inventory and skills into any world.
export type CharMeta = { id: string; name: string; look: Look; created: number; played: number };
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

export const MENU_CSS = `
.ck-root{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;
  font-family:monospace;color:#d8e6ff;background:#04070d center/cover no-repeat;user-select:none;z-index:10}
.ck-title{font-size:56px;font-weight:bold;letter-spacing:6px;text-shadow:0 0 18px #3b8cff,0 0 4px #9fd0ff;text-transform:uppercase}
.ck-core{image-rendering:pixelated;width:160px;height:160px;filter:drop-shadow(0 0 24px #2f7dff);animation:ck-float 4s ease-in-out infinite}
@keyframes ck-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.ck-panel{min-width:420px;max-width:640px;padding:18px 22px;background:#0b0e14;border:3px solid #3f6fb8;
  border-image-slice:10 fill;border-image-width:30px;border-image-repeat:stretch;image-rendering:pixelated;
  display:flex;flex-direction:column;gap:12px}
.ck-btn{padding:10px 22px;min-width:260px;text-align:center;background:#111722;border:2px solid #3f6fb8;border-radius:6px;
  cursor:pointer;font-size:18px;color:#d8e6ff}
.ck-btn:hover{background:#1b2738;border-color:#7fb2ff;color:#ffffff}
.ck-btn.small{min-width:0;padding:6px 12px;font-size:14px}
.ck-btn.danger{border-color:#a8473a}.ck-btn.danger:hover{background:#3a1a16;border-color:#ff8a70}
.ck-row{display:flex;align-items:center;gap:10px;padding:8px 10px;background:#0f141d;border:1px solid #23324a;border-radius:6px}
.ck-row .ck-info{flex:1;display:flex;flex-direction:column;gap:2px}
.ck-dim{color:#7c8aa3;font-size:13px}
.ck-input{background:#060a10;border:2px solid #3f6fb8;border-radius:4px;color:#ffffff;font:16px monospace;padding:8px}
.ck-h{font-size:22px;margin-bottom:4px}
.ck-title-item{color:#cfd8e8;cursor:pointer;font-family:monospace;text-shadow:0 1px 0 #000}
.ck-title-item:hover{color:#ffffff}
.ck-logo{image-rendering:pixelated;max-width:min(560px,80vw);max-height:200px;filter:drop-shadow(0 0 18px #2f7dff)}
.ck-sub{font-size:18px;letter-spacing:4px;color:#9fc4ff;margin-top:-14px;text-transform:uppercase}
`;

export function blobUrl(buf: ArrayBuffer | undefined): string | null {
  return buf ? URL.createObjectURL(new Blob([buf], { type: "image/png" })) : null;
}

// Shows the title screen; resolves with the character and world the player chose or created
export function showMenu(assets: Record<string, ArrayBuffer>): Promise<{ world: WorldMeta; character: CharMeta }> {
  return new Promise((resolve) => {
    const style = document.createElement("style");
    style.textContent = MENU_CSS;
    document.head.appendChild(style);
    document.body.style.margin = "0";
    const root = document.createElement("div");
    root.className = "ck-root";
    const bg = blobUrl(assets["background_CK.png"]);
    if (bg) root.style.backgroundImage = `url(${bg})`;
    const border = blobUrl(assets["32x32_menu_border.png"]);
    const coreImg = blobUrl(assets["coreBase.png"]);
    const logoImg = blobUrl(assets[LOGO_KEY]);
    document.title = `${GAME_TITLE} ${GAME_SUBTITLE}`;
    document.body.appendChild(root);

    const el = (tag: string, cls: string, text?: string) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    };
    const panel = () => {
      const p = el("div", "ck-panel");
      if (border) p.style.borderImageSource = `url(${border})`;
      return p;
    };
    const button = (text: string, onClick: () => void, cls = "") => {
      const b = el("div", "ck-btn " + cls, text);
      b.addEventListener("click", onClick);
      return b;
    };
    // The game's title screen, laid out from its Title scene [data: Scenes/Title.unity and
    // GameObject/Background_TITLE.prefab]: the screen is 480x270 game pixels (30 x 16.875 units,
    // 16 pixels a unit, centered). The background is the first 480x270 frame of
    // title_background.png tinted (0.56, 0.67, 0.95); the title text sits at (-7.1, 3.1) units; the
    // menu list starts at (-13.14, -3.2) and steps down one unit per entry. Drawn at a whole-number
    // pixel scale. Returns false when the player's files lack the title art.
    const titleArt = (): boolean => {
      const bgBuf = assets[TITLE_BG], textBuf = assets[TITLE_TEXT];
      if (!bgBuf || !textBuf) return false;
      const scale = Math.max(1, Math.floor(Math.min(innerWidth / 480, innerHeight / 270)));
      const U = 16 * scale;
      const stage = el("div", "");
      stage.style.cssText = `position:absolute;left:50%;top:50%;width:${480 * scale}px;height:${270 * scale}px;transform:translate(-50%,-50%);overflow:hidden;image-rendering:pixelated`;
      const bg = document.createElement("canvas");
      bg.width = 480; bg.height = 270;
      bg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated";
      createImageBitmap(new Blob([bgBuf], { type: "image/png" })).then((bmp) => {
        const ctx = bg.getContext("2d")!;
        ctx.drawImage(bmp, 0, 0, 480, 270, 0, 0, 480, 270);
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = "rgb(143,171,243)";
        ctx.fillRect(0, 0, 480, 270);
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(bmp, 0, 0, 480, 270, 0, 0, 480, 270);
      });
      const logo = document.createElement("img");
      logo.src = blobUrl(textBuf)!;
      logo.style.cssText = `position:absolute;image-rendering:pixelated;transform:translate(-50%,-50%);left:${240 * scale - 7.1 * U}px;top:${135 * scale - 3.1 * U}px`;
      logo.onload = () => { logo.style.width = logo.naturalWidth * scale + "px"; };
      const list = el("div", "");
      list.style.cssText = `position:absolute;left:${240 * scale - 13.14 * U}px;top:${135 * scale + 3.2 * U}px;display:flex;flex-direction:column;gap:${Math.round(U * 0.2)}px`;
      // menu entries in the game's bold medium font (Font10B) once it is loaded
      const fontP = loadFont(assets, ...FONTS.boldMedium);
      const item = (text: string, onClick: () => void) => {
        const b = el("div", "ck-title-item", text);
        b.style.fontSize = `${Math.round(U * 0.6)}px`;
        b.style.height = `${U}px`;
        b.addEventListener("click", onClick);
        fontP.then((f) => {
          if (!f) return;
          const plain = textCanvas(f, text, scale, "#c8d2e6"), lit = textCanvas(f, text, scale, "#ffffff");
          // the click must land on the entry itself, not on a canvas that hover swaps out
          plain.style.pointerEvents = lit.style.pointerEvents = "none";
          b.replaceChildren(plain);
          b.onmouseenter = () => b.replaceChildren(lit);
          b.onmouseleave = () => b.replaceChildren(plain);
        });
        return b;
      };
      list.append(item("Play", characterScreen), item("Change game files", () => dbDelete(ASSETS_KEY).then(() => location.reload())));
      stage.append(bg, logo, list);
      root.style.background = "#000";
      root.appendChild(stage);
      return true;
    };
    let character: CharMeta | null = null;
    const finish = (w: WorldMeta) => {
      root.remove();
      style.remove();
      resolve({ world: w, character: character! });
    };
    const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    // a small preview of a character, standing facing you, built from the player's own sprites
    const preview = (look: Look, scale = 4) => {
      const c = document.createElement("canvas");
      c.width = 26 * scale;
      c.height = 26 * scale;
      c.style.imageRendering = "pixelated";
      buildCharacter(assets, look).then((sheet) => {
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(sheet, 0, 0, 26, 26, 0, 0, c.width, c.height);
      }).catch(() => {});
      return c;
    };

    const characterScreen = async () => {
      const chars = (await loadCharacters()).sort((a, b) => b.played - a.played);
      root.replaceChildren();
      const p = panel();
      p.appendChild(el("div", "ck-h", "Select character"));
      if (chars.length === 0) p.appendChild(el("div", "ck-dim", "No characters yet. Create one to start."));
      for (const ch of chars) {
        const row = el("div", "ck-row");
        const info = el("div", "ck-info");
        info.append(el("div", "", ch.name), el("div", "ck-dim", `Last played ${new Date(ch.played).toLocaleString()}`));
        const del = button("Delete", () => {
          row.replaceChildren(
            el("div", "ck-info", `Delete "${ch.name}" and everything they carry forever?`),
            button("Yes, delete", async () => {
              await saveCharacters(chars.filter((x) => x.id !== ch.id));
              await dbDelete(`char:${ch.id}`).catch(() => {});
              characterScreen();
            }, "small danger"),
            button("Cancel", characterScreen, "small")
          );
        }, "small danger");
        row.append(preview(ch.look, 2), info, button("Choose", async () => {
          ch.played = Date.now();
          await saveCharacters(chars);
          character = ch;
          worldScreen();
        }, "small"), button("Edit", () => customizeScreen(ch), "small"), del);
        p.appendChild(row);
      }
      // bring characters over from the player's own Core Keeper saves
      const picker = document.createElement("input");
      picker.type = "file";
      picker.accept = ".json";
      picker.multiple = true;
      picker.style.display = "none";
      const note = el("div", "ck-dim", "");
      picker.addEventListener("change", async () => {
        const list = await loadCharacters();
        let added = 0;
        for (const f of Array.from(picker.files ?? [])) {
          const got = lookFromSave(await f.text(), assets);
          if (!got) continue;
          const now = Date.now();
          list.push({ id: newId(), name: got.name || `Explorer ${list.length + 1}`, look: got.look, created: now, played: now - 1 });
          added++;
        }
        if (added) { await saveCharacters(list); characterScreen(); }
        else note.textContent = "That file isn't a Core Keeper character save.";
      });
      p.append(
        button("Create new character", () => customizeScreen(null)),
        button("Import from Core Keeper", () => picker.click()),
        el("div", "ck-dim", "Pick a file from %USERPROFILE%\\AppData\\LocalLow\\Pugstorm\\Core Keeper\\Steam\\<number>\\saves (0.json, 1.json, ...)"),
        note, picker,
        button("Back", titleScreen)
      );
      root.appendChild(p);
    };

    // Character creation and customization: name, hair style and colors, with a live preview
    const customizeScreen = async (existing: CharMeta | null) => {
      const chars = await loadCharacters();
      const look: Look = existing ? normalizeLook(existing.look) : defaultLook();
      root.replaceChildren();
      const p = panel();
      p.appendChild(el("div", "ck-h", existing ? "Edit character" : "New character"));
      const holder = el("div", "");
      holder.style.cssText = "display:flex;justify-content:center;padding:8px";
      const refresh = () => holder.replaceChildren(preview(look, 6));
      refresh();
      p.appendChild(holder);
      p.appendChild(el("div", "ck-dim", "Name"));
      const name = el("input", "ck-input") as HTMLInputElement;
      name.value = existing?.name ?? `Explorer ${chars.length + 1}`;
      p.appendChild(name);
      // hair style: previous / next
      const styleRow = el("div", "ck-row");
      const styleLabel = el("div", "ck-info", "");
      const setStyle = (d: number) => {
        look.hairStyle = ((look.hairStyle - 1 + d + HAIR_STYLES) % HAIR_STYLES) + 1;
        styleLabel.textContent = `Hair style ${look.hairStyle} / ${HAIR_STYLES}`;
        refresh();
      };
      styleRow.append(button("<", () => setStyle(-1), "small"), styleLabel, button(">", () => setStyle(1), "small"));
      setStyle(0);
      p.appendChild(styleRow);
      // body type, then a swatch for every palette the game offers for each layer, in the game's
      // order; a swatch shows the palette's middle color [data: *ReplacementColors collections]
      const bodyRow = el("div", "ck-row");
      const bodyLabel = el("div", "ck-info", "");
      const setBody = (b: number) => { look.body = b; bodyLabel.textContent = b === 1 ? "Body: female" : "Body: male"; refresh(); };
      bodyRow.append(button("<", () => setBody(1 - look.body), "small"), bodyLabel, button(">", () => setBody(1 - look.body), "small"));
      setBody(look.body);
      p.appendChild(bodyRow);
      const pal = getPalettes(assets);
      const swatches = (label: string, key: "hair" | "skin" | "eyes" | "shirt" | "pants", kind: keyof typeof pal) => {
        const row = el("div", "ck-row");
        row.style.flexWrap = "wrap";
        row.appendChild(el("div", "ck-dim", label));
        row.firstElementChild!.setAttribute("style", "width:70px");
        (pal[kind]?.options ?? []).forEach((opt, i) => {
          const sw = el("div", "");
          const c = opt[Math.floor((opt.length - 1) / 2)] ?? 0;
          const hex = "#" + c.toString(16).padStart(6, "0");
          sw.style.cssText = `width:18px;height:18px;border-radius:3px;cursor:pointer;background:${hex};border:2px solid ${look[key] === i ? "#fff" : "#23324a"}`;
          sw.title = `${label} ${i + 1}`;
          sw.addEventListener("click", () => {
            look[key] = i;
            for (const other of row.querySelectorAll<HTMLElement>("div[title]")) other.style.borderColor = "#23324a";
            sw.style.borderColor = "#fff";
            refresh();
          });
          row.appendChild(sw);
        });
        return row;
      };
      p.append(swatches("Skin", "skin", "BodySkin"), swatches("Eyes", "eyes", "EyeSkin"), swatches("Hair", "hair", "HairSkin"), swatches("Shirt", "shirt", "ShirtSkin"), swatches("Pants", "pants", "PantsSkin"));
      p.append(
        button(existing ? "Save" : "Create", async () => {
          const now = Date.now();
          const list = await loadCharacters();
          if (existing) {
            const c = list.find((x) => x.id === existing.id);
            if (c) { c.name = name.value.trim() || c.name; c.look = look; }
          } else list.push({ id: newId(), name: name.value.trim() || `Explorer ${list.length + 1}`, look, created: now, played: now });
          await saveCharacters(list);
          characterScreen();
        }),
        button("Back", characterScreen)
      );
      root.appendChild(p);
    };

    const titleScreen = () => {
      root.replaceChildren();
      if (titleArt()) return;
      if (logoImg) {
        const img = document.createElement("img");
        img.src = logoImg;
        img.alt = GAME_TITLE;
        img.className = "ck-logo";
        // if the picked file turns out not to be a usable image, fall back to the text title
        img.onerror = () => img.replaceWith(el("div", "ck-title", GAME_TITLE));
        root.appendChild(img);
      } else {
        if (coreImg) {
          const img = document.createElement("img");
          img.src = coreImg;
          img.className = "ck-core";
          root.appendChild(img);
        }
        root.appendChild(el("div", "ck-title", GAME_TITLE));
      }
      root.appendChild(el("div", "ck-sub", GAME_SUBTITLE));
      const p = panel();
      p.style.alignItems = "center";
      p.append(
        button("Play", characterScreen),
        button("Change game files", () => dbDelete(ASSETS_KEY).then(() => location.reload()))
      );
      root.appendChild(p);
    };

    const worldScreen = async () => {
      const worlds = (await loadWorlds()).sort((a, b) => b.played - a.played);
      root.replaceChildren();
      const p = panel();
      p.appendChild(el("div", "ck-h", `Select world for ${character?.name ?? ""}`));
      if (worlds.length === 0) p.appendChild(el("div", "ck-dim", "No worlds yet. Create one to start."));
      for (const w of worlds) {
        const row = el("div", "ck-row");
        const info = el("div", "ck-info");
        info.append(
          el("div", "", w.name),
          el("div", "ck-dim", `Seed ${w.seed}   Last played ${new Date(w.played).toLocaleString()}`)
        );
        const del = button("Delete", () => {
          // ask once more before deleting, inside the row
          row.replaceChildren(
            el("div", "ck-info", `Delete "${w.name}" forever?`),
            button("Yes, delete", async () => {
              await saveWorlds(worlds.filter((x) => x.id !== w.id));
              await dbDelete(`world:${w.id}`).catch(() => {});
              worldScreen();
            }, "small danger"),
            button("Cancel", worldScreen, "small")
          );
        }, "small danger");
        row.append(info, button("Play", async () => {
          w.played = Date.now();
          await saveWorlds(worlds);
          finish(w);
        }, "small"), del);
        p.appendChild(row);
      }
      p.append(button("Create new world", newWorldScreen), button("Back", characterScreen));
      root.appendChild(p);
    };

    const newWorldScreen = async () => {
      const worlds = await loadWorlds();
      root.replaceChildren();
      const p = panel();
      p.appendChild(el("div", "ck-h", "New world"));
      p.appendChild(el("div", "ck-dim", "World name"));
      const name = el("input", "ck-input") as HTMLInputElement;
      name.value = `World ${worlds.length + 1}`;
      p.appendChild(name);
      p.appendChild(el("div", "ck-dim", "Seed (leave empty for a random world; the same seed always makes the same caves)"));
      const seed = el("input", "ck-input") as HTMLInputElement;
      seed.placeholder = "random";
      p.appendChild(seed);
      p.append(
        button("Create and play", async () => {
          const now = Date.now();
          const w: WorldMeta = {
            id: newId(),
            name: name.value.trim() || `World ${worlds.length + 1}`,
            seed: parseSeed(seed.value),
            created: now,
            played: now,
          };
          await saveWorlds([...worlds, w]);
          finish(w);
        }),
        button("Back", worldScreen)
      );
      root.appendChild(p);
      name.focus();
      name.select();
    };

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
}
