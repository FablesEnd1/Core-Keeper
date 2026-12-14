# cavekit TODO

Checked items were seen working in the browser (dev server, `?devassets`), not just type-checked.
Values are tagged in `src/config.ts`: [data] = game files, [decompiled] = read from the decompiled
code, [wiki] / [guess] = still not confirmed.

## Testing setup
- [x] `__cavekit.snap()` (dev only) renders the current frame to a PNG blob, and `__cavekit.step(n)` advances
      frames, so the game can be checked while the browser tab is hidden.
- [x] `npx tsc --noEmit -p tsconfig.json` passes with `strict` on (it was not actually enabled before).
      `src/main.ts` (old unused copy, already broken) is excluded from the check.
- [x] Dev-only asset loading for testing: start the dev server with
      `CAVEKIT_ASSETS=<your export>\Assets` and open `http://localhost:5173/?devassets`
      (`&autoplay` jumps into the last character/world). Reads files from your disk at runtime;
      nothing is copied into the repo and it is not in production builds (vite.config.ts, assets.ts).

## 1. Gameplay checked against the decompiled code
- [x] Tile damage: hits on walls/roots/plants deal 20 + pickaxe mining + mining level
      (EntityUtility.CalculateDamage), minus the wall's damage reduction.
- [x] CORRECTED wall stats: the real wall tiles are WallDirt/Clay/StoneBlockEntity (tileType 35):
      135 / 179 / 300 health, reduction 1 / 22 / 55. The old 60/120/180 were the floor blocks (tileType 46).
      Bare hands mine dirt (19/hit, 8 hits) but not clay/stone; copper pick on dirt = 3 hits, verified in
      browser (61, 122, broken, 0.4 s apart). Ore is an overlay tile on its wall (no health of its own).
- [x] Swing / attack cooldown 0.4 s for fists, pickaxes and swords (MeleeWeaponSlot, EquipmentSlot).
- [x] Fist damage 10 (Constants.playerBaseDamage); pickaxes hit creatures for 18/28/44; copper sword 50,
      tin sword 98 (prefabs). +-10% damage roll (GetDamageMinMax).
- [x] Melee damage %: melee skill +0.5%/level, well fed +5%, starving -1%/point.
- [x] Armor: damage - 0.75 * min(damage, armor) (CalculateDamage). Was "max(25%, dmg - armor)".
- [x] Skill XP curve: exact formula base*(1-mul^n)/(1-mul) (SkillExtensions); mining base 50 mul 1.039572
      (~60k XP to 100). The old "mining XP table" (488k total) was wrong and is gone.
- [x] Mining XP only for wall hits dealing >= 12 damage (OnDamagingTile). Verified (2 XP after 2 punches).
- [x] Pickup range 1.4 tiles (PickUpItemSystem).
- [x] Hunger: 1 point per 20 tiles, start/respawn 70, thresholds 25/75; movement +5% at >=95, -1.2%/point under 25.
- [x] No natural player health regen (REGEN 0). Respawn timer 6 s (DeathStateCD).
- [x] Ground slime slows 50% (kSlimeSlowAmount 500).
- [x] Enemy stats from prefabs: health, damage, aggro ranges, speeds converted with damping 10
      (top speed = speed*mult/10 tiles/s), wander walk 1-3 tiles / idle 0.5-1 s, regen 50%/5 s after 5 s.
- [x] Loot tables: LootTableBank.asset + ObjectID.json read at runtime (src/loot.ts) and rolled with the game's
      algorithm. Rates checked in browser (root: 31% wood / 3.8% seed; slime 57.5% slime). Used for roots (150),
      slimes (10), red slimes (516), mushrooms (16), larvae (20), Glurch (11), world chests (300).
- [x] Roots (WoodEntity, bigRoot tile): 10 health, always drop 1 wood + loot table 150. Verified (1 punch, 2 wood).
- [x] No enemy spawns within 20 tiles of the Core (sqrDistanceFromCoreToAllowSpawningEnemies).
- [x] Player walking speed 5.6 tiles/s: movementSpeed 336 (Player.prefab) applied as impulse 336/60 per
      tick (PlayerMovementSystem) on PlayerGhostEntity.prefab's body (mass 1, linear damping 100); Unity
      Physics' integrator moves by v*dt and then damping zeroes v, so speed = 5.6 tiles/s exactly.
- [x] Player collision is the game's: a circle of radius 0.2 tiles (PlayerGhostEntity.prefab sphere shape)
      against 1x1 wall boxes (CreateMapPhysicsSystem), pushed out along the contact normal so it slides
      along walls and rounds corners. Tested: stops exactly 3.2 px from walls on all four sides.
      Enemy contact uses the prefab's 0.7 x 0.4 capsule as the player's hit area [our reading of which
      shape is the hurt area]. Placement blocking uses the circle too.
- [x] Light math ported from the game's own shaders (DXBC pulled out of the installed game and
      disassembled): falloff = PugRP.asset lightFalloffCurve (cubic Hermite) at d/range, times N.L from the
      light's height, in linear color; physical attenuation is off. Output goes through the ColorResolve
      Filmic tonemap (ACES fit blended by exp(-lum*3); camera settings from Global Objects (Main Manager)).
- [x] Held torch light: decompiled ConditionsEffectsHandler: holding a torch turns on the player's glow light
      (range 6 from the torch's handGlow, intensity 0.65-0.75, 1.0 up). No torch = no player light (the old
      faint "see your feet" light was a guess and is gone). Placed torch: range 5, 0.5-0.65, 0.75 up.
      Measured against the real screenshot (held + placed torch, open floor), brightness by distance now
      matches within a few levels out to 5 tiles.
- [x] PugRP lighting pipeline ported to WebGL2 (src/pugLighting.ts), from the disassembled shaders
      (PugRP/Deferred, IndirectLight/Blur/SSAO compute) and the runtime settings in CameraManager (light
      quality 2): 48x32-tile area at 16 texels/tile; radiance cascades (4 cascades, 4 rays, input blur 4,
      upscaling 10), 2 bounces, frame feedback, boost lerp(E^0.5, E, lum^0.05); SSAO (32 samples, radius 1,
      bias 0.1, strength 4, colorize 0.5, Unity Random seed 0 kernel) on the indirect light only;
      raymarched shadows (quality 0.75, 8-106 steps from the surface toward the light, tested against
      what the camera sees). Falls back to the old CPU light map if WebGL2 is missing (that path still
      doubles direct light as a stand-in for bounce light).
      Approximations [GUESS / not the game's data]:
      - albedo is one average color per tile (the game uses each pixel of the gbuffer); emissive sprites
        (torch glow, "Indirect Light Emitter" materials) don't feed the bounce light yet
      - 3D surfaces are rebuilt from the tile grid (floor 0, walls 1 tall, south faces), not a real depth
        buffer; SSAO/shadow noise is a hash, not the game's blue-noise texture
      - shadow normal push-out 0.05 is a guess; shadows are hard per step (no comparison-sampler PCF)
      - the AO blur keeps to "same surface kind" where the game weighs depth and normal
      - the tonemap now runs per pixel as in the game (albedo x light, then filmic); the light map is passed
        sqrt-encoded in an 8-bit texture up to 4x, so very bright light is cut off at 4
      - torch scene: matches a real screenshot out to 2.5 tiles; further out ours is somewhat brighter
        (not tuned, the test room's layout differs from the real one); start room overall ~15% brighter
- [ ] Bloom (threshold 1.9 at runtime, intensity 0.2, width 4) isn't ported: it only catches HDR values
      over 1.9, which only bright emissive sprites reach, and our multiplied LDR light map has none.
- [x] Volumetric light: checked, not needed as a separate pass. PugRP fills a 3D light grid that lights
      forward-rendered effects (particles), and the deferred pass only reads it in highPerformanceLightMode.
      Our particles sit under the same light map. [approximation: they get floor-level light, not light
      at their height]
- [x] Core light 1.952 up (TheCore.prefab), statue lights 0.75 up and not shifted north (was treating the
      height as a screen offset).
- [x] Start room matches the real game's opening (compared with a real screenshot):
      - statue lights are off until a boss item sits in the statue (decompiled LarvaBossStatue)
      - the Core shows core_idle.png with core_idle_emissive.png at coreEmissiveMinColor; the platform's
        emission and both glow sprites are off at glow strength 0 (decompiled TheCore.SetGlow)
      - emission is drawn over the light map (not darkened by it); the roots are drawn over the Core and
        cover its glowing lines
      - the Core's waypoint (waypoint_core.png, round platform south of the Core) placed from StartScene
      - the made-up "Mine the roots..." hint text is gone (the game shows none)
      [approximation: emission is tonemapped on its own and added, the game tonemaps it with the lit color]
- [x] Wall tops built like the game's mesh [decompiled: PugMapLayer2._BuildMeshSingle, TOP face;
      tileset_main layer "3": skewInTopVertices 1, layerIgnoresVertexOffsets 1]: a wall's top is 1 up, so
      with the 45-degree camera it covers the tile north of the wall. Its north corners move 0.4 tile
      south when there's no wall north (or at an inner corner), and a south corner reaches 0.4 down
      where the walls south and diagonally south go on. So walls along the south side of a room now
      overhang the floor by 0.6 tile, and steps get slanted corners. Texture: the game's piece for the
      8 wall neighbors, stretched over the quad. Seen in a snapshot.
- [x] Depth sorting (game.ts depthLayer): wall tops, props, torches, chests, the player, the held item,
      enemies, the boss, pickups, gravestones and the Core room's objects (Core dome, roots, statues) share
      one layer sorted by how far south each stands. Standing north of a wall puts you behind its top, so
      the overhang hides your lower part; south of a wall you're drawn over it. North of the Core you're
      behind its dome. Seen in snapshots with the player, a chest, a workbench and a slime against a
      south wall, and the player in front of a north wall. Sorting ~1400 objects costs ~0.1 ms a frame.
      The game does this with a real depth buffer; sorting whole sprites gives the same result except
      where one sprite is both in front of and behind another (none found yet).
- [ ] Glows (torch glow, Core glow) are drawn over everything, so a torch hidden behind a wall top
      still shows its glow sprite. In the game the glow sprites are depth-tested too [unverified].
- [x] Mouse targeting [decompiled: UIMouse.GetMouseGameViewPosition, SendClientInputSystem]: the game projects the
      mouse flat onto the ground, like ours, so hovering a wall top does mean the floor tile north of it. It doesn't
      matter for mining: melee doesn't hit the hovered tile at all (see the melee entry).
- [x] Melee the game's way [decompiled: PlayerController.TryDealDamageToAnyEntity / CalculateTargetHitPosition /
      FigureOutWhichObjectToDamage, EquipmentSlot.GetHitCollider; data: each weapon's baseHitColliderSize,
      extraHitColliderReachSize, arcAngle, attackFXType, quickHit]. Each swing has a hit area in front of you
      (pickaxe / hoe / shovel 1.5 x 1.5 box, sword a circle r 0.75, dagger 1.25 x 1, sledge and axe 1.4-1.5 long x
      2.8-3 wide, fists 1 x 1), centred half its length ahead. Every enemy in it takes its own damage roll; if none,
      the wall/object whose tile centre is nearest the aim point (the mouse, at most 0.95 tiles away, if within 110
      degrees of your facing; else 0.6 ahead) is hit. Sledges hit every object in the area; swords, daggers and
      axes (MeleeWeapon) only hit roots, plants, crates and graves, never walls or placed objects. Glurch's hurt area
      is its prefab's 2.4-tile sphere. Replaces "click the tile / enemy within 4.5 tiles". Checked: aiming at the
      diagonal block hits it; a straight swing hits the block ahead and not the one behind; a sword leaves the wall;
      a sword swing hit the two slimes inside its circle and not the two outside.
- [ ] Where two wall tops overlap at a step corner (a south corner reaching 0.4 down), the southern
      top is now drawn over the northern one; before it was the other way. No seam seen in snapshots.
- [x] Lighting follows the wall mesh's real 3D shape (pugLighting.ts) [decompiled: PugMapLayer2._BuildMeshSingle]:
      - A wall top is flat at height 1 with its normal straight up (the old lighting guessed a bevel facing
        south). Torches sit 0.75 up and a held torch 1.0, so tops get no direct light, only bounce light,
        as in the game.
      - Where the row north of a wall is open, the wall is a wedge: its top starts 0.4 into that row and
        its back face leans from the north edge at the floor to 0.4 south at the top. The floor strip in
        front of the top is lit as floor, and the shadow and ambient-occlusion tests use the wedge.
      - Before: the floor strip in front of every south wall was treated as hidden behind the top, so it got
        no direct light. That dark band made the overhang look flat. Measured on screen (lit ÷ unlit): the
        strip went from 0.21 to 0.40, matching the open floor's 0.43. The rim stays at 0.20.
      - The wall art has no rim above the faces of north walls (checked unlit), so none is drawn there.
- [ ] Rim brightness vs the real game: our rims are about 45% of the floor next to them on screen. A real
      screenshot looks similar but it's a different spot and lighting, so not confirmed.
- [x] Wall faces and rims get bounce light: the game keeps bounce light on a top-down world grid and
      each pixel reads it at its world spot. A face stands on its wall's south edge, so it reads the
      floor's light there (was reading inside the wall: faces 8 tiles from a torch got 0.001 of their
      color, now 0.025 against the floor's 0.046; next to the torch 0.48 against 0.49). Wall tops read
      one row further south, moved across the nearest open edge [approximation of the game's leak
      prevention], which lights the rims along corridor sides as in the real screenshot.
- [x] Wall rims (where the roof ends, above faces and along wall ends) now take light; they were black.
      [GUESS: lit as a bevel facing up and south; the game's wall mesh normals aren't decoded]
- [x] Deferred outlines (Hidden/PugRP/DeferredOutlines, shader disassembled): a pixel next to a nearer
      surface takes that surface's outline color. Tiles (Amplify/Lit) write no outline; only sprites with
      SpriteObject.outlineColor alpha > 0 do: Chest, BossChest, NonPaintableChest and the SignText prefabs
      (black). Chests now get the 1-pixel black line on left, top and right. [approximation: the bottom
      edge is left out because it rests on the floor at about the same depth; signs aren't in our game]
- [ ] The waypoint's own light/glow/particles (WayPoint.prefab) aren't drawn; the real screenshot shows
      no glow on it at the start, but when they switch on isn't checked.
- [x] Walk reorientation: turning to a new facing while standing still scales speed by progress^2 over
      1/15 s (Walk.CalculateSpeedMultiplier; PlayerGhostEntity walkingReorientationDelay 0.0667).
- [x] Enemy spawning: with the game's generator, enemies come from the territories (section 3); the
      timer near the player only runs for worlds on the old generator (`!usingGameGenerator()`).
- [x] Enemies stay in the world [decompiled: they are saved entities]: an enemy whose chunk unloads is kept and
      comes back when the chunk loads again (saved with the world; world-generation enemies are placed once per
      chunk). Respawning follows SpawnEnvironmentObjectsPeriodicallySystem + SpawnEnvironmentObjectsSystem: each
      16x16 area comes up once per 900 s and spawns only if no player is within 200 tiles; the respawnObjects rules
      (slime 0.3 / 0.15 / 1 / 6 on ground slime, red slime 0.01 / 0.05, larva 0.3 / 0.15 on chrysalis). Checked:
      25 enemies kept on leaving; after 1800 s away a cleared larva area had 5 larvae again. [approximation: where in
      its 900 s round a submap falls is a hash; the game's order depends on how many submaps exist]
- [x] Room chests drop from the loot table the room gives them (CustomScene prefabInventoryOverrides: 200, 280,
      281, 282, 300 seen across the rooms); WorldChest 300 only for the fallback generator.
- [x] Glurch jump state from SlimeBossJumpStateRequest + SlimeBossEntity: notices you at 6 tiles (20 once hurt),
      leash 25 tiles from home, rests 10 s at home with no target, wind-up 0.65 s (0.43 enraged), air <= 0.4 s
      (0.2), landing 0.35 s, enrage below 30% / calm above 50%, 2459 hp, 44 leap damage, 15%/5 s regen, loot 11.
      Verified in the browser console (state timings 39 / 16 / 21 frames at 60 fps).
- [x] Glurch landing from SlimeBossSystem: the hit comes once the 0.35 s landing has played, in a 5 x 3 tile
      box centred 0.5 tile south of it (boxHalfHorizontalWidth 2.5, boxHalfVerticalWidth 1.5, attackOffset
      z -0.5), then it sits still 0.5 s (0.2 s enraged). While in the air and landing, every wall and root
      within 3.5 tiles is destroyed with no loot (was a 5x4 square, only when chasing you). Slime trail: the
      tiles within 1.5 lose dug-up / watered ground, pits and water fill in, and each gets ground slime at 70%
      (new saved ground-slime layer `slimeEdits`). Checked in the browser: 39 / 21 / 30 frames, hit at
      2.3 tiles east and 1.9 south, none at 3.2 east; 8 slime tiles laid; walls in radius smashed.
- [x] CORRECTED: the ranged shots (timeBetweenShots 0.275 / 0.183) belong to LavaSlimeBoss (Igneous), not
      Glurch: SlimeBossSystem only sets them up when objectID == LavaSlimeBoss. Glurch has no shots.
- [x] Glurch chest [data: SlimeBossEntity chestToSpawn GlurchChest 171, offset 0; SlimeBossChestEntity 2x1,
      12 x 3 slots, bossChestGlurch.png, icon lootsprites_463; decompiled: DropLootSystem.DropBossChestJob]:
      the loot goes into a chest placed where Glurch died; if the spot is taken, the chest and loot drop as
      items. Can be picked up (2 hits), placed (2 tiles), opened with a 12-wide window; spills when broken.
      Checked: the chest appeared with the eye, slime oil idol and a table-11 roll, and opens with 36 slots.
- [x] CORRECTED the Glurch eye: it is SlimeBossCrystal "Glurch Eye" (was mapped to SlimeBossSummoningItem,
      the Giant Slime Summoning Idol), with its own icon. Glurch's customLoot also gives the Slime Oil Idol
      (SlimeOil 3931), now an item.
- [x] Glurch chest seen on screen: 2 tiles wide, black outline, colours match bossChestGlurch.png.
- [x] Glurch statue [data: SlimeBossStatueEntity acceptsCrystalID 2501, canCraftObjects, emissiveColor (1.75, 1.92, 4),
      PugLight; decompiled: LarvaBossStatue, BossStatueSystem, BossStatueRecipeSlotUI]: E by the statue north of the
      Core puts the Glurch Eye in (saved with the world). Its light turns on, and 0.5 s later its three emissive
      layers fade in over 3 s. It then works as a station that makes the Slime Sword (10 copper bars + 15 slime;
      99 damage, 0.4 s, 350 durability, level 6). Each hit slows the target 41.1% for 4 s, half on bosses (Glurch's
      jumps get shorter) [data: ApplyMovementSpeedReduction -411; decompiled: EntityUtility condition effect 64].
      Checked: no recipe without the eye; glow 0 / 0.5 / 1 at 0.5 / 2 / 4 s; sword crafted; hit slimes got -411
      for 4 s; the glowing statue seen in a snapshot. Simplified: the statue's slot isn't drawn and the eye can't
      be taken back; the two boss scanners it also makes are left out (their bosses aren't in).
- [ ] Glurch: jump speed 150/225 is 15/22.5 tiles/s (resolved: the /10 scale is right, steady speed = speed/damping 10);
      it is still placed 65 tiles out [wiki] instead of by its custom scene. The chest's open/close animation and
      the Slime Oil Idol's use aren't in.
- [ ] Every enemy's full behaviour (slime jump state timings, larva anticipation 0.4 s exists only as a cooldown).

## 2. Look
- [x] Title screen from the game's Title scene: title_background frame tinted as in Background_TITLE,
      title_text_test (the Core Keeper logo) at (-7.1, 3.1) units, menu at (-13.14, -3.2), whole-pixel scale.
      Fixes: the logo picker used to pick the Fireshine Games logo. Fan notice removed.
- [x] Menus drawn from the game's own prefabs (src/menuLayout.ts generated from Title.unity, ChooseCharacterMenu,
      SaveSlot, CharacterCustomizationUI, SelectWorldMenu, WorldSlot, CreateWorldMenu; src/menuUI.ts draws them):
      title (logo, halloween icon, legal text, Start Game in thinMedium with the option colors), 30 character
      slots and 30 world slots (2.1875 / 2.4375 apart, scrolling), the character maker (8 rows, rotate,
      randomize, role panel stacked like UpdateRole with RolePerksTable perks/items), the world maker (General:
      name, game mode with its color and description, seed, copy; World: the 8 generation settings).
      Typing goes through a hidden input. Save files can be dropped on the screen to import a character.
- [ ] Menus, not ported: the world icon list (worldInfoTable not found in the export; the default icon shows),
      the "..." world option, the popup's own layout (a menu-border box is used), the tab bar's layout
      [guess: 5.5 apart], title dust/particles and the title text's animation, the legal text sits 4 px low
      (its parent's animator isn't ported). Game mode and the World tab's settings are saved with the world
      but don't change generation or rules yet. Editing a character after creation is gone (the game has none).
- [x] Game fonts (Font5/8L/8B/10B/12B + rrs*.png) loaded at runtime, rendered from their glyph data
      (src/font.ts). Used for slot counts, hotbar numbers, tooltips, hints, boss name, menu entries.
- [x] Damage numbers: CombatText rules (tiny font, white/red/green at 70%, FloatUp clip, 5/6 s + 1/8 s fade,
      random 1/3-tile offset), drawn in world space.
- [x] Camera: 480x270 game pixels (Constants.kScreenPixelWidth/Height), whole-number zoom — matches existing zoomFor.
- [x] Player animations from the Miner*.anim clips (PLAYER_ANIM in config.ts): idle/run/swing/wind-up body
      cells for D/R/U, the 0-1-2 px run bob, 10 fps walk (animator speed 1 + 1.5*input), body 11 px above
      the player position (SROffset), always facing the mouse, walking backwards plays the cycle in reverse.
      Held tools use the clip's cell of their 120x120 swing sheet with the clip's carry offset and 90 deg
      rotation; blocks are held as their icon at PlaceItemSprite's offset. Verified frame by frame in the
      browser console (body/item cells, mirrored offsets match the clip tables).
- [x] CORRECTED first swing timing: nothing in this build enters the Anticipation state (searched every
      SetNextState). A swing starts its cooldown at once and the hit lands min(cooldown, 1/15 s) later, half that
      for quickHit daggers [decompiled: AttackWithEquipmentSystem, QueueHitSystem hitDelay]. Was instant. Checked:
      the wall took its damage 4 frames after the click.
- [x] Wall cracks from each biome template's wallCrack cells (tileset_main layer 6), stage by health
      (TileCrackSystem: <=33% / <=67% / <100%). Replaces the black progress square. Not yet seen on screen
      (the browser pane was hidden, so screenshots didn't refresh); type-checked only.
- [ ] Hit effects, particles, light colors/falloff (Light data on prefabs), wall faces/roofs from
      tileset_main.asset (it defines every layer's cells in the biome template exactly).
- [x] Character customization the game's way (src/palette.ts, character.ts): exact palette swap from
      Data/SourceColorDataBlock + ReplacementColorCollectionDataBlock + ReplacementColorDataBlock/*Colors
      (skin 4, eyes 14, hair 19, hair shade 4 tied to skin, shirt 19, pants 18, in the game's order), male/female
      body sheets, hair-shade layer, layers in the Player prefab's depth order. Character creator shows the
      game's palettes as swatches. Old saved looks (colors) convert to palette 0. Seen in the creator.
- [x] "Gray boxes on top of some blocks": found with your gameplay video. tileset_Dirt_bigRoot.png has a flat
      gray filler block that was being used as a root piece; cells that are almost all colorless are now skipped.
      Seen fixed in a snapshot.
- [x] "Stone area that went missing": the three stone boss statues around the Core (SlimeBossStatue,
      LarvaBossStatue, LarvaHiveBossStatue) placed by StartScene were never drawn. Now drawn from their
      SpriteAsset data (base/ground/top variants, prefab offsets) with their blue point lights
      (range 3, 0.6-0.7). Position matches the video.
- [x] Lighting: the Core was black because its 5x5 tiles counted as light-blocking rock; light now passes it.
      (Falloff later replaced by the game's real curve, see above.)
- [x] UI from the video: bag is 2 rows of 10 (old saves' rows 3-4 are moved into free slots on load), Tab also
      opens the crafting window (3 wide, left above the bag, only the current station's recipes), character
      panel moved right above the bag, "Health 100/100" / "Food 70/100" labels while the inventory is open,
      "+1 mining" on skill-up, "New item: X" notice at the bottom left (remembered per character), tooltip
      drawn like SlotHoverTooltip (black 0.965 square in the 32x32_map_border frame). Seen in snapshots.
- [x] Floor tint removed: the invented 0xb89478 tint made the floor darker/redder than the video; the raw tile
      color matches torch-lit floor in the footage.
- [x] Torch glow: the Torch prefab's Glow sprite (FlareElements_0.png cell, orange 1/0.58/0 at 0.78, scale 0.3,
      0.625 tiles up, additive "TorchGlow" material) is drawn over the light map for placed and held torches.
      It looks fainter than in the video; the glow shader's body isn't in the export [strength unverified].
- [x] Character window and trash can from the game's UI prefab (Global Objects (Main Manager)): panel, the
      character/skills tabs (inactive tint 0.689), 3 gear-set presets, the 10 equipment slots with their
      silhouettes, the player preview box, the stats tab and the trash can left of the hotbar. Layout seen
      in a snapshot and matches an early-access screenshot online (window top-right, crafting left).
      Only helm/chest/pants hold items; necklace, rings, offhand, lantern, bag and pet are display-only.
      Trash behaviour is now from the decompiled code (see the trash can entry below).
- [ ] Hand-crafting window position (craftX -4.7, craftBottom 0.25) comes from footage. The game sets it at
      runtime in SimpleCraftingUIContainer; not checked.
- [x] Import a character from the player's own Core Keeper save (character select > "Import from Core
      Keeper", Steam\<id>\saves\N.json): body, hair style, skin, eyes, hair, shirt and pants come from the
      save's data addresses, looked up in the game's collections (HairSkins, Male/FemaleBody, *ReplacementColors).
      Checked with your two saves: "Fables_End" (female, hair 12, white hair, red shirt) and "dggf".
      Not imported: the save's helm look, armor, or role (starting class). Hair24 has no sprite sheet,
      so it falls back to style 23. Older stored game files need "Change game files" once, so the three new
      data files get read.
- [x] Key hints at the bottom right (InGameButtonHintsUI): Bag/Tab and Map/M on the top row; Interact
      (dimmed when nothing is in reach), Close/Esc while a window is open, and the right-click action
      (eat / place / pick up) on the bottom row. The icons come from the IngameButtonHints sheet, and
      clicking Bag or Map opens that window. Seen in snapshots, and the layout matches your screenshots.
      "E" under Interact is now confirmed (prefab: ObjectInteract, PC text keyE). The right-click hint's
      text is the button-font glyph ◗ (prefab: GameSecondInteract); every font now falls back to
      buttonfont_new for characters it lacks, like PugFont does. Seen in a snapshot.
- [x] Hotbar row switching (ItemSlotsBarUI + HotbarSwapArrowButtonUI): up/down arrows and the ":" row
      indicator left of the hotbar; the hotbar shows a 10-slot row of the bag and is hidden while the
      inventory is open. Seen working in a snapshot.
- [x] Mouse pointer: cursor_inv recoloured with the CursorBlue gradient map, dimmed to 70% while a button
      is held (UIMouse). The system cursor is hidden.
- [x] Placement cursor (PlaceObjectSlot): a blue tile plus a 1.375-tile padding frame when the tile can be
      placed on, red when it can't. Shows for blocks, torches, seeds and placed bombs. Seen in a snapshot.
- [x] Durability [decompiled: ChangeDurabilitySystem, PlayerController melee, RangeWeaponSlot, HoeSlot,
      InventoryUtility.TryReplaceBrokenObject, InventorySlotUI bar]: each item's maxDurability from its prefab.
      Pickaxes / sledge lose 1 per swing that hits a wall, weapons 1 per swing that hits an enemy, ranged
      weapons 1 per shot, hoes 1 per dig. Armour loses max(1, round(hit / max health * 5)) per piece when
      a hit is at least 3% of max health. At 0 the item stays but works like an empty hand (armour gives
      no stats), the anvil + toolbreak sounds play, and the first unbroken item of the same kind in the
      bag swaps into its slot. The slot bar: 16 x 1 px black line, fill rounded up to whole pixels,
      red -> green; the water can shows its fullness in blue. Saved with the character. Seen working.
      Not done: the break puffs (DirtBlockDust / PotDebris), the item-level talent conditions (117/118,
      chance to not lose durability), reinforcement.
- [x] Salvage and Repair Station [data: SalvageAndRepairStationEntity 4025 (5 wood + 5 copper bars, basic
      workbench), repairStation_down.png, Global Objects SalvageAndRepairUI layout and sprites, item levels
      (LevelAuthoring) and repair multipliers; decompiled: InventoryUtility.TrySalvageObject,
      RepairOrReinforce, GetCraftingMaterialInfosForRecipe, GetScrapPartsValue, RepairToggle, UIMouse]:
      Tab next to it shows its window instead of a recipe list: 3 x 2 salvage slots, the Salvage button,
      and the Repair / Reinforce toggles. Salvage: each leveled item gives max(1, round(level * 4 * repair))
      scrap plus 30-49% of its recipe (more the less worn; fractions rolled). Repair mode: clicking an item
      costs ceil(round(level * 2 * repair) * (1 - durability / max)) scrap and fills it. Reinforce mode:
      the same scrap plus max(1, ceil(first recipe material * 0.5 * (1 - max(dur, max) / 2max))) and
      sets durability to 2x max, shown as the game's second, pink bar. The tooltip shows "Durability: x/y"
      and, in either mode, "Repair cost:" (the game's text). The station keeps what's in its slots (its own
      stored inventory, saved with the world; breaking it spills them). Its slots use the Stone crafting
      theme (UIManager craftingUIThemes[1]: crafting_ui_hand_12 frame on a 0.73-alpha dark blue fill, hover
      crafting_ui_hand_15). Tested: copper sword salvaged into 4 scrap + 2 copper bars; a 10/250 copper hoe
      repaired for 1 scrap; a wood sword left in the station was still there after a reload.
      Not exact: reinforcing takes the first recipe material (the game prefers a "prioritized repair
      material", component not looked up); reinforced items don't get the game's small stat bonus; the
      toggle sounds are the select sound (the game uses SfxTable inventorySFXRepairOn/Off, but SFXTable.asset
      in the export is empty, so which file plays can't be read).
- [x] Chest [data: ChestEntity "InventoryChest" 100 (6 x 3 slots, 5 wood at the basic workbench, icon
      lootsprites_3); Main Manager ChestInventoryUI; decompiled: Chest.Use, UIManager.OnPlayerInventoryOpen,
      InventoryUI.UpdateContainerSize, ItemSlotsUIContainer.UpdateBackgroundSize, InventoryUtility.QuickStack,
      Sort, QuickStackToNearbyChests]: place it, then E or right-click opens it with your inventory. The
      window sits at (0, 2.5): 18 slots 1.375 apart, panel = grid + (0.25, 0.375), Sort and Quick stack
      buttons 1.5 right of the grid. The character and crafting windows hide while it's open, like the game.
      Click / right-click / shift-click move items both ways; Quick stack puts the stackables you carry that
      the chest already has into it; the inventory's "Quick stack to nearby chests" button now works
      (everything you carry that a nearby chest already holds). Contents are saved with the world and spill
      when it's broken. Tested: shift-click, Sort, Quick stack (wood 40 -> 54) and a reload.
      Not exact: the world sprite is chestGreen.png [the game picks it from a reskin data block that isn't
      readable; chestGreen matches the item icon pixel for pixel]; "nearby" for quick stack is taken as 8
      tiles [guess]; the chest's label/sign row isn't in; the chest slots use the normal slot look.
- [x] Tin Anvil [data: TinAnvil 4020, 8 tin bars at the tin workbench, anvilTin_down.png; canCraftObjects
      BronzeHelm / BronzeBreastArmor / BronzePantsArmor / TinSword]: the tin sword moved here from the tin
      workbench. Bronze armour stats, durability, level and repair from each prefab (the helm's 5% mining
      bonus isn't applied yet). The copper anvil also makes the Wooden Shield (off-hand, +6 armor).
- [ ] Break / salvage particles: Resources/puffs/DirtBlockDust.prefab (0.15 s burst, life 0.6-5, speed
      0-15) and PotDebris.prefab (life 0.5-1, speed 8-15, gravity 5) are particle systems; porting them
      needs their texture-sheet and colour-over-life modules read.
- [x] Trash can the game's way [decompiled: TrashCanHandler, TrashCanInventoryUI.TrashItemInSlot; prefab:
      TrashCanButton onLeftClick]: the slot is a 1-slot inventory (swap / merge with the cursor, take back
      any time); clicking the can under it destroys the item (metalImpactSmall + woodenDestructable) and
      plays WobbleTrashcan.anim (keys interpolated linearly). The can is drawn "full" (trashcan_ui_7)
      while the slot holds something. Not done: the hover version (UISpriteAmplify flash material; its
      flash strength isn't in the data) and the trash particles.
- [ ] Still different from the video: the tooltip's fixed position, starting items (the video character
      started with a kit).
- [ ] Code-drawn art left: the old wall/decor/ore/pickup fallbacks are already gone. What's left stands in for
      particle effects (staff shot and missing-sheet bombs as tinted squares, firefly specks) plus the water fill;
      replacing them needs the particle prefabs ported. The map and minimap colour per tile, like the game's map.

## 3. World generation
- [x] Rooms ("custom scenes") from the game's data (src/scenes.ts): 70 room files that can spawn in the
      Underground / Clay Caves / Forgotten Ruins, placed with SpawnDungeonAndSceneSystem's rules (256-tile
      cells, three passes 44 / 20 / 0, best of 100 Halton points, dungeon table first, maxOccurrences,
      mirroring). Seen in the browser: DirtRuins2 near the Core with its walls, caveling floor tiles, short
      walls, pots and chest. New props with the game's sprites, health, loot and collision layers (ancient
      pots, stalagmites, caveling floor/pots/walls, bushes, tall grass, slime lumps, clay pots, hive growths,
      bones); their look uses RandomSpriteObjectManipulation's position hash.
- [x] Territories use the game's cell grid (i * 256 - 128) and avoid rooms and dungeon spots.
- [x] Removed the loose random world chests (the game's chests come from rooms).
- [x] Dungeons (SlimeArea, MeadowArea, BridgeArea, WoodRoom, RailwayRoom, ClayCavelingArea, SmallLarvaHiveDungeon,
      StoneBridgeArea, MossArea, CavelingRuins) are built at their spots [decompiled: PugWorldGen.Dungeons, ported in
      worldgen/dungeons.ts]: rooms, paths, fill, custom scenes (ClaySettlement / Railways), spawn templates, replace
      rules, read at runtime from the prefabs and MonoBehaviour templates. Verified in the browser from the world's
      tiles (slime area: pools, ground slime, slime lumps, slimes; wood room: walls, floors, torches, crates, door).
      The seed mixes in this edition's world seed [ours], so layouts don't match the game's for a seed.
- [x] Dungeon objects: every object id the dungeons place over the map now has a tile, creature or item
      (the dev tally finds none missing). The hive larva (variation 1) is drawn as the plain larva [approximation].
- [x] Rooms' objects now in: the plain torch (TorchEntity), wall torches (lit like a torch [approximation]),
      larva skewers, carrock plants, clay kiln and firing bucket, minecart, railway forge, poison trap (drawn only, no
      poison [approximation]), scarlet chest (as the world chest [approximation]), hive big larva (as big larva) and
      slime blobs (as slimes) [approximation]. Rooms inside dungeons now place their creatures too.
      A dev tally (`__cavekit.wg.missingObjects`) counts what rooms still place that this edition lacks: after this,
      252 objects over the map, nearly all electricity (wires 78, generators 15, pressure plates 11, electric doors /
      drop gates, sensors, logic circuits, lever), plus butterflies, yellow fireflies, critter larvae, melody murals.
- [x] Electricity (src/electricity.ts, ported from Pug.Automation.dll, decompiled with ilspycmd into
      Decompiled/_Automation) [decompiled: PugElectricitySystem BFSJob / DelayCircuitJob / LogicCircuitJob,
      PugElectricityInstantiateSystem]: power spreads from sources along connections losing 1 a step (max 25);
      a connection keeps the most power from each side and powers its object when above 1; blocking objects
      stop it; cross / T / L / I tables; a delay sends one less one update later out of its side; a logic
      circuit passes power only with exactly two powered inputs. Each prop's sourceEnergy / blocksElectricity /
      circuitType / connection mode / direction / trigger radius are read by tools/extract-props.cjs [data].
      Sources: generator 25 always, lever 13 (right click), pressure plate 13 within 0.55, player sensors 8
      within 3.5, hostile sensor 8 while an aggressive creature is within 4 [data]; the inactive dynamo stays
      off. Electric doors and drop gates open (walk through) while powered [decompiled: SwapColliderCD].
      Wires come from the rooms (tile 62), carry power under walls, and are drawn from tileset_extras layer 33
      with hartcore_special_tileset.png (Art/Tilesets/Extras), brighter when powered [approximation of the glow].
      Updates 20 times a second [guess]; open gates fade instead of animating [approximation]; lamps don't
      change with power yet; mirrored rooms don't swap directional circuits [approximation].
      Unit tests: tests/electricity.test.ts. Checked in the browser: the generator puzzle room at (153, 4):
      caveling guards on the hostile sensors keep the gate shut; with them gone the drop gate opens; standing
      on a pressure plate powers its door.
- [x] Critters from rooms: butterflies (base, sunset, persistent) and critter larvae [data: objectType 801,
      sprites, speed, wander]. [approximation: butterflies walk the ground; the sunset butterfly uses the
      crimson sprite as its prefab does]. Yellow fireflies placed by rooms have no sprite (a particle effect)
      and are left out (1 on the map).
- [x] Self-check: open the page with `?check` (or call `__cavekit.check()`): sprites that didn't load,
      creatures / chrysalis / fish / wires placed within 200 tiles, room objects still missing, the electricity
      running by the first wire, page errors; the report is logged as "CAVEKIT CHECK {...}" and kept in
      `window.__check`. Last run: ok, no page errors, 3 room objects missing (melody murals, yellow firefly).
- [x] All items [data: tools/extract-items.cjs, 2014 items with names, icons, type, rarity] so any drop or loot
      shows up; the later biomes' 21 natural tilesets draw with their own wall / ground sheets, and their walls
      mine with the game's health / armor and drop their blocks [data: Wall*/Ground*Block prefabs].
      [our mapping: walls of tilesets without art use their biome's: Forest Nature, Desert, Sea, Crystal...]
- [x] Later-biome creatures: 29 enemies and 17 critters [data: extract-creatures]; every creature's respawn
      rule read from EnvironmentSpawnObjectsTable respawnObjects. Territories past ring2 (400) [decompiled:
      SpawnTerritoriesInNewAreasSystem]: Nature 30% poison slime / 70% caveling gardener+hunter, Sea slippery
      slime; Stone caveling territories now lay chrysalis and spawn caveling 3% / shaman 1% / brute 0.3%.
      Their chrysalis and slime draw with their tileset's sheets. [approximation: slime variants and
      butterflies use the base sprite: their reskins aren't read yet; poison slime doesn't poison yet]
- [x] Later biomes look: wall fronts, cliffs, floor clutter and cracks from each biome's master template
      [our mapping by name, NAT_MASTER; guess for Meadow / Obsidian / Excavation*]; roots and shore foam per tileset.
- [x] Water: translucent over a continuous lake bed, with drifting caustics_1.png light and a fainter
      counter-moving layer for the reflections [data: WaterAmplify.mat colors; approximation: the shader's
      code isn't exported; biome water colors aren't in the export]
- [x] Later biomes' environment objects (73 props: trees, bushes, tall grass, kelp, coral, desert rocks, crystals,
      ore boulders, digging spots...) [data: extract-props]. Fixed: the spawn table's biome is the game's Biome
      enum (Nature 5), not ours (4), so before this only the first three biomes got their objects. Tiles are
      16-bit now (old saves load), later-biome wall tiles moved to 4000+.
- [x] Later ores in walls: gold, scarlet, octarine, galaxite, pandorium, relucite [data: ore tilesets 2/8/10/26/55/71];
      drawn from their biome's master sheet, one ore dropped per wall [approximation: loot amounts not read;
      gold art and 55 = Pandorium are guesses].
- [ ] Still left out of rooms: melody murals (a multi-part sprite the extractor reads as one small piece).
- [x] Room floors and bridges (tile 64 / 65) in every building tileset the rooms use (wood, stone, red, purple,
      brown, white, black, grey) with each tileset's own floor / bridge sheet, and dug-up ground (49). Laid when a chunk
      is first made and saved, so a floor you take up stays gone. Seen: the cart room's wood bridges over its lake and
      DirtRuins7's stone floor and dug patches.
- [x] Stone-brick walls (BaseBuildingStone, WallDecorativeStoneBlockEntity: 300 health, reduction 55) with
      tileset_BaseBuildingStone_wall + decoration2. DirtRuins7's pillars now look like the official Steam screenshot
      of the same ruin (they were dirt before).
- [x] Pits are holes (were water); stalagmites stay at the bottom of them, out of sight, as in the game (sprite
      at y -3.3125, Stalagmite.cs doesn't move it). Matches the screenshot, which shows no spikes there.
- [x] Ancient pots glow: their _emissive sprites are added over the light map (emissiveColor 1, 1, 1). Seen.
- [x] Rugs (tile 67, layer 32: height 0.012 over the floor, joins on all 8 sides) in each building set's rug sheet.
      Seen: a purple rug with its gold border in a room at (-98, 108).
- [x] Non-wood fences: the rooms' stone (set 7) and brown (set 20) fences use their own master sheets (decoration2,
      paintable_brown_tileset) and shadows, joining only fences of their set (onlyAdaptToOwnTileset). Seen: a
      ring of stone fence at (-234, 148). [approximation: breaking one drops a wood fence item]
- [x] UNBLOCKED: the world generator is the game's own compute shader, decompiled from the SPIR-V variant in
      ComputeShader/CoreKeeperWorld.asset with Unity's bundled SPIRV-Cross (spirv-cross-c-shared.dll from
      Unity 6000.0.59f2) and converted to a WebGL2 fragment shader by tools/convert-world-shader.mjs
      (src/worldgen/world.frag). src/worldgen/gpu.ts runs it per 64x64 block with the parameters read from the
      player's "CoreKeeper World Default Parameters.asset" (seed passed as (int)(float)seed like the game).
      Fix needed for GPUs: small ints stored as float bits (denormals) are flushed to zero, so the converter
      rewrites those bitcasts as plain int<->float conversions. src/worldgen/mapping.ts applies the game's
      TileTypeMapping rules (from the player's TileTypeMapping.asset) to get ground/wall/ore/water/pit per tile.
      Verified: a 512x512 map image shows the Dirt biome (~150 tiles) with lakes/grass/sand, Clay south,
      Stone north, chasms and ore; in game the caves, rivers and walls follow it.
- [x] Coordinates: our (tx, ty) = game (x = tx, z = 1 - ty), sampled at the tile centre (+0.5) like the game.
- [ ] Water is drawn as a flat fill in DirtWater.mat's deep color [approximation of the water shader];
      pits use the same blocking WATER tile; Turf/Sand/explosive walls use the dirt/clay/stone art (no art loaded).
- [ ] Old saves keep their edited chunks from the old generator, so their edges won't line up with new terrain.
- [x] Second gray-box source fixed: wall/floor sheets have flat gray filler cells that the autotiler could pick
      as a roof; tiles.ts now skips them.
- [x] Enemy territories (src/worldgen/territories.ts) with the game's placement rules: 256-tile spawn cells,
      16-32 Halton-sequence tries, squares 25-40 wide, 27-tile spacing, Dirt = slime, Clay = 30% slime / larva
      (past ring 1), Stone = caveling (blocks space only). Slime territories: 40% of floor -> ground slime
      (now autotiled from the slime sheet's own pieces), slimes on 5%. Larva territories: larvae on 6%.
      Mushroom enemies on 1% of Dirt-biome floor. Seen in a snapshot (slime patches + slimes).
      The game's exact RNG sequence isn't reproduced; chunk repopulation after 2 min stands in for the
      respawn system [guess]. Chrysalis floor, cocoons, big/acid larvae and cavelings aren't in yet.
- [x] Tile choice uses the game's own adaptive lookup tables (src/tilesetLayers.ts), read at runtime from
      Data/TilesetLayerDefinitionDataBlock/tileset_main.asset [decompiled: QuadGeneratorExtensions.ResolveQuad]:
      8-neighbor mask -> generatedTextureAdaptativeSpriteLookupTable -> 16x16 cell of the layer's sheet.
      Used for ground (layer 8), wall tops (layer 3), ground slime (18), big roots (15), water shoreline
      foam (10, tileset_Dirt_water.png) and wall front faces (layer 4: 16x16 pieces from the master sheet
      dirt/clay/stone_tileset.png with end caps by east/west wall neighbors; the 64-px block I used before
      is layer 9, the ground's cliff edge into pits). Seen in snapshots. The ground's dark wavy edge
      pieces show at the foot of walls (and against water), as in the real screenshots. Seen in a snapshot: slime blobs join correctly.
      The variant pick is the game's: new Unity.Mathematics.Random(math.hash(int2(x, z))).NextInt(0, 256)
      % list length [decompiled: PugMapLayer2, PugMap.Common AdaptativeSpriteLookupTable; hash and Random
      checked against the installed game's Unity.Mathematics.dll]. Falls back to the old art
      matching if the file is missing. Ground cliff into water (layer 9): the top 16 rows of one of its six
      16x64 strips sit under the water on tiles with ground to the north [how much shows is a guess; not
      clearly visible in snapshots under the 0.9-alpha water]. Not yet: roofHole (2) and its light beams
      (27), bigRoot shadow (47/57), the tall roof extrusion (5). Water color is still a
      flat tint (DirtWater.mat's shader isn't reproduced).
- [x] Ground slime matches SlimeTerritorySystem: each floor tile in a slime territory on its own at 40%
      (so it lies in scattered blobs), none within 20 tiles of the Core.
- [x] Environment odds from environmentSpawnObjects.json: small stones 5% (50% by walls), small grass clusters
      from 2% of tiles and always by water (still drawn by the approximate decor pass, not the ported spawner).
- [x] Environment spawning ported from SpawnEnvironmentObjectsSystem (WorldGen.EnvironmentalObjects.dll), with the
      rules read at runtime from EnvironmentSpawnObjectsTable.asset: 16x16 areas, per-rule count roll, shuffled
      tiles, 12-tile Core gap (21 for fireflies/glow tulips), biome / tile / tileset / neighbor checks, spot and
      cluster spawns (spread^distance), several spawns per rule at one tile. Placed so far: small crates, long /
      large / tall crates, wild heart berry, glow tulip and bomb pepper plants, giant mushrooms, mushrooms. Other
      objects the rules place still take up their tiles but aren't drawn. Checked in snapshots: crates cluster along
      walls; plants show up more often next to water.
- [x] Their art from each graphical prefab: SpriteObject local positions, SpriteAsset pivots, crate random flip and
      random small-crate sprite. Plants are recolored at load by their gradient maps (gray step -> one of the map's
      N colors), checked in a snapshot: pink heart berries, blue tulip, red pepper.
- [x] Breaking them: crates (health 2) roll loot table 42 (small) / 43 (large) + 20% wood; plants (health 3, 1 damage
      per hit) drop their crop + 75% seed; giant mushroom (health 10) drops GiantMushroom2. Checked: drops arrived
      with the right icons. New items: heart berry (edible), glow tulip, bomb pepper, their seeds, fiber, mechanical
      part, ancient gemstone, gold ore, giant mushroom. Loot entries for items the web edition lacks are skipped.
- [ ] Unverified guesses: wild plants are drawn ripe (they spawn with variation 1; whether that means ripe wasn't
      confirmed), the heart berry uses the plain plant sheet, flat boulder debris order. The area RNG seed is ours, and
      the game's ShuffleListKindOfRandomly is replaced by a Fisher-Yates shuffle.
- [x] Copper ore boulders are placed and drawn (their colors are right: the copper ore icon uses the same palette).
- [x] Boulders: CopperOreBoulderEntity's health has requiresDrill 1 [data], so only the mining drill (late game, not
      in) damages them; pickaxes doing nothing is right. Their damage-loot (healthPercentageDamageToDeal) isn't in.
- [x] Wall grass (rule 5542, drawn on wall faces from the master sheet's wall-grass cells) and fireflies (rule 3500,
      swarms of glowing specks over the floor) are placed by the ported rules. Fireflies seen in snapshots; wall
      grass hasn't been picked out in a snapshot yet. The
      firefly drift and speck count are [GUESS]; their real effect prefab isn't ported.
- [ ] Not yet: digging spots (need a shovel), fungal growth, wingling moss, fish shoals.
- [x] Farming [decompiled: HoeSlot, WaterCanSlot, PlacementHandlerSeeder, PlantsGrowingSystem, WateredGroundSystem]:
      right click with a hoe digs up bare ground, flattens dug-up ground (destroying what grows there) and harvests
      ripe plants and mushrooms, every 0.4 s. The water can (100 water, 5 a use, refilled from water) turns dug-up
      ground into watered ground for 600 s. Seeds go only on dug-up ground. Crops grow only on watered ground: seed
      120 s, then the plant's two stages of 240 s each, then ripe. Dug-up / watered ground uses tileset_main layers
      16 / 17 and each biome's own tileset_*_dugUpGround / _wateredGround sheet; crops use plant_*_stage1-3
      recolored by their gradient maps. Checked in snapshots and through a save + reload.
- [ ] Farming: (resolved: an unripe crop is the seed's own entity, so it gives back its seed) the seed is drawn with the plant's
      stage1 sprite (the seed object's own sprite wasn't read). Rare (golden) seed variations aren't in.
- [x] Roots ported from SpawnRootsInNewAreasSystem (installed game's WorldGen.dll): per 64x64 area, 1.7% of
      ground tiles (0.85% on Crystal) seed a root that floods 80% per side, 20 tiles examined at most, through
      non-Obsidian walls, only on Dirt/Turf/Clay/Nature/Sea/Crystal, never next to 2+ roots. All roots draw as
      joined big roots. The RNG seed per area is ours (the game seeds from an entity id), so the layout is the
      same kind, not the same tiles.
- [x] Rooms/dungeons (PugWorldGen.Dungeons) ported: see worldgen/dungeons.ts.

## 4. Content
- [x] The missing props of the Underground, Clay Caves and Forgotten Ruins [data]: tools/extract-props.cjs reads
      88 objects from the export into src/propsData.ts (tiles 65-152): ferns, moss plants / mushrooms /
      destructibles, pine, meadow, grave and cherry trees, water lilies, hive veins / bones, large ancient
      destructibles, ruins pieces, pedestals, amber boulder, large shell, caveling walls and furniture, water well,
      spear rack, larva BBQ, rugs, tent, camp and home furniture, potted plants, minecart, go-kart, tin / iron /
      gold boulders. Sprites, part positions, skins, variants, animation strips, atlas rects, health, loot and
      blocking come from the data. Dungeons, rooms and environment spawn rules place them. Checked: the moss,
      meadow, hive, ruins, clay and wood dungeons hold them and their sprites are built (257 prop sprites around
      the moss dungeon).
- [x] Pedestal skins: each pedestal picks its sprite by the version in its entity's variations list
      (pedestal_ruins / pedestal_stone) [data]. Table items (TableItem parts) are no longer drawn on tables.
- [x] Ore boulders (copper, tin, iron, gold) say "Needs a drill" when hit: requiresDrill 1, reduction 99999999
      [data]. The mining drill isn't in this edition, so they can't be mined yet (as in the game early on).
- [x] Caveling skull and small caveling skull lie in rooms as items [data: room objects 5010 / 5028, wall_loot icons].
- [ ] SmallGrass and WinglingChrysalis have no sprites anywhere in the export (no graphical prefab), so they're
      not drawn [data]. Their spawns are still read.
- [x] Chrysalis cover (tile 134): drawn from tileset_main layer 21 with tileset_Dirt_chrysalis.png, joining on all 8
      sides; breaks in 2 damage, with the chrysalisDamage / chrysalisDestroy sounds [data: ChrysalisEntity health 2,
      sfx table volume / pitch]. Broken chrysalis is saved. Where it lies in larva land is still our guess (half the
      floor of a larva territory) [guess]; in rooms it comes from the room's own tiles [data].
- [x] The first three biomes' creatures, read by tools/extract-creatures.cjs into src/creaturesData.ts [data]:
      caveling, skirmisher, spearman, shaman, brute, cocoon, big larva, acid larva, mushroom brute, wingling,
      roly poly, raptor, cow, goat (+ babies), clay worm, hive spike trap. Health, regen, speeds, chase range,
      melee / ranged attacks and their projectiles, loot table, radius, animation strips (down / side / up, fps,
      pivots), gradient-map colours, and extra parts (animal heads, goat horns, drawn at their prefab depth).
      Behaviour: wander / chase / melee / ranged; animals flee when hit; mushroom brute charges (windup 0.5 s,
      3 s charge, stunned 0.8 s) [data: CREATURE_EXTRA]; cocoon spawns 3-9 larvae when broken [data];
      acid larva explodes within 1 tile (radius 2, 64 damage) [data]; spike trap hits for 36 x 0.3 [data];
      mushroom brute starts its charge within 6 tiles [guess].
      Clay worm: head with 11 trailing pieces, 0.55 tile apart [guess on the gap], sprites turned in 18 degree steps.
      Checked in the browser: placement over the map, colours, cavelings hurting you, worm pieces, cow / goat heads.
- [x] Winglings spawn on chrysalis like larvae [data: environment rule chance 0.03 (pc), 0.15 a tile, 1 a respawn,
      6 tiles]. Not seen spawning yet in the browser (the chance is low).
- [x] Fish shoals on water: the water tile now keeps its own tileset, so the rule's tileset filter matches
      [data: FishShoal tileType 126]; drawn as blinking stars from star_blinking_0.png [guess on the look: the game
      uses a particle effect]. Blue fireflies [data: 3501] use the firefly drawing in teal [guess on colours].
- [x] Tests: `npm test` (vitest, tests/data.test.ts) compares cavekit against the export (CK_EXPORT, else the
      default path; skipped without it): item ids, recipe costs vs requiredObjectsToCraft, loot tables and their
      rates, generated creature / prop files current, creature health, every sprite / sound present, chrysalis data.
- [x] Recipes now follow each station prefab's canCraftObjects list and each item's requiredObjectsToCraft
      (they were wiki values before). Changes: the copper pickaxe, copper hoe, copper anvil and tin workbench come
      from the new copper workbench (wood 8 + copper bar 6, made at the basic workbench); the copper sword moved to the
      anvil (5 bars); copper helm / chest / pants cost 6 / 8 / 7; tin workbench wood 10 + copper 6 + tin 10. New
      items: wood sword (33 damage), wood hoe, copper hoe, water can, wood helm / chest / pants (armor and health from
      their conditions), copper workbench, iron bar (17 s in the furnace). Checked: the copper workbench window lists
      its four recipes; icons show.
- [x] The tin sword is made at the tin anvil, like the game.
- [x] Crate loot (tables 42 / 43) and what it's used for. Every drop is now a real item with its icon, name and
      ObjectID name, so crate rolls give it:
      - Gear [data: givesConditionsWhenEquipped]: peasant, ranger, witch doctor and warrior sets, copper cross /
        azure / orb necklaces, swift feather (offhand), cave bag (bag slot). All 10 character slots now take gear
        (rings fit either ring slot). Their stats work: armor, max health, crit % (1.5x damage + critical damage %),
        dodge %, melee / range / magic damage and movement speed (per mille), range attack speed. Checked: warrior
        helm + ranger chest + witch pants + cave bag gives 139 max health while well fed (132 x 1.05).
      - Weapons [data: damage, cooldown, conditions, projectile speed]: rusty dagger (0.3 s, crit 5), copper sledge
        (0.7 s, +23 mining while held), slingshot, wood crossbow, flintlock musket, basic staff. Ranged ones fire at
        the cursor (life 10 s, stop at the first hit). Checked: the slingshot hit a slime for 65.
      - Food [data: conditionData]: raw values fixed (they were the cooked ones): mushroom 9 food + 21 healing over
        20 s, larva meat 11 + 28, heart berry 9 + 28, glow tulip 1 + glow 60 s, bomb pepper 5 food and -11 health,
        giant mushroom 15, caveling bread 36. Checked: the bomb pepper takes 11 health.
      - Cooking pot (workbench: wood 2 + copper bar 4) with all 21 ingredient pairs. The dish comes from the primary
        ingredient, picked with the game's own rule (CookedFoodCD, Unity Random.CreateFromIndex). Its effects keep
        the highest of each condition from the dish and both ingredients. 10 s to cook. Checked: heart berry +
        mushroom made a pudding.
      - Alchemy table (tin workbench: wood 8 + slime 8 + tin bar 5): the 6 potions, small bomb, bomb, seeker
        bomb, dynamite pack, grenade and stun grenade. Each potion has its own 5 s cooldown. The healing potion heals
        30%; enrage / keen give +30% melee / range for 60 s. Checked: enrage gives +300 melee.
      - Explosives [decompiled: ExplosionDamageSystem]: placed bombs burn 4 s; grenades land where you aim. In the
        radius, every creature takes the damage (you too), every tile takes the mining damage, and bare floor becomes
        dug-up ground. Checked: a bomb broke the walls in radius 2 and left dug ground.
- [ ] Gaps in the above: (dish names resolved: "{adjective of 2nd} {noun of 1st} {dish}", e.g. Hearty Berry Salad,
      from PlayerController.GetObjectName and I2Languages); the game recolours dish
      icons by ingredient (mapping not found, plain icon used); the cooking pot is a recipe list here (the game has
      two input slots) and shares the furnace's queue; grenade range (8 tiles) and stun length (2 s); the seeker
      bomb is placed rather than crawling; the staff's shot is a small tinted square (its art is a particle effect).
      Not working yet because the systems are missing: glow (no player light), mana and the mana / magic / minion
      potions, witch doctor / orb necklace minion bonuses, pouches (storage), pets, the copper key, the tome of
      range, the old amulet / ear plate (valuables to sell). The sledge, musket and slingshot recipes need stations
      that aren't in yet, so for now they only come from crates.
- [x] Building, digging and new gear, recipes from each station's canCraftObjects list. Checked in the browser:
      all 20 new recipes show at the right station.
      - Hand: wood shovel, storage chest (moved from the workbench, per the player's own craft list), wood bridge.
        Workbench: wood wall, wood floor, wood door, wood fence, wood spike trap. Copper workbench: copper shovel,
        small lantern, jute bag, bed. Copper anvil: rain chest / pants, wood bow. Tin workbench: tin shovel, tin hoe,
        spike trap. Tin anvil: tin axe, tin dagger, slingshot.
      - Shovels dig ground [decompiled: DamageFromShovel, only the Digging condition]: ground has 60 / 120 / 180
        health by zone and drops ground dirt / clay / stone, leaving a hole (blocks walking, shots fly over).
        A ground item fills a hole; a bridge goes over one. Floors and bridges take 2 shovel hits and drop
        themselves. Mined walls now drop "Dirt Block" etc. (their own Blocks-atlas icons); the old icons belong to
        the ground items. Checked: the wood shovel dug dirt ground in 3 hits.
      - Wood floors and bridges (layers 28 / 29, sides only: ignoreDiagonalQuads), wood walls (BaseBuildingWood wall
        sheet, faces from tileset_base_building), fences (layers 31 / 49 + shadow 48). Checked: floors, walls,
        bridges show.
      - Wood door opens near the player. Checked: a door in an east-west wall opens; a closed door between walls north
        and south shows its vertical sprite.
      - Spike traps hurt enemies standing on them (wood 24, spike 56, from the prefabs). Checked: 25 on a larva.
      - Bed: right-click sets your spawn point, and you respawn there while it stands. Checked.
      - Digging spots (environment 5530, loot table 50) break with one shovel hit. Checked: the spot breaks.
      - Small lantern (glow 3, lantern slot) lights around you; the light radius is the glow value (the largest light
        wins). Jute bag (+6 health, bag slot). Checked: the lantern's light shows.
- [ ] Left in the above (resolved: doors open with use / E, not by distance; spike cooldown 1.25 s; fence heights from
      _BuildMeshSingle (top 0.625, front 0..1); lantern colour combined like CombineLightSources; the bow's own arrow
      sprite; door collision key bug fixed): placed ground uses
      the zone's ground art (the ground kind isn't stored per tile); a filled hole becomes normal floor.
- [ ] Still to check: (fence now seen as rails between posts, joining, at the decompiled heights); holes look brownish because of the
      cliff strip; the dig spot's loot was picked up before it could be counted.
- [ ] Not yet: fishing rods, glass, the other stations, break/salvage particles, trash hover flash, prioritized
      repair material, reinforce bonus.
- [ ] More enemies, bosses.

## 5. Keep working
- [x] New required files (LootTableBank.asset, ObjectID.json, fonts) added to REQUIRED_FILES; title art is optional.
- [x] Saves: new characters/worlds save and reload (autoplay reloads kept the mined walls and the character).
- [ ] Old-save conversion: the conversion code wasn't changed (item ids and save shape are the same; skill XP
      is re-read with the new curve), but it wasn't re-tested with a pre-character-split save.
- [ ] Players must pick their folder again once (new required files). Dev testing uses `?devassets` instead.
