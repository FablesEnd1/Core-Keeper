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
      the walls seen from above). Falls back to the old CPU light map if WebGL2 is missing (that path still
      doubles direct light as a stand-in for bounce light).
      Approximations [GUESS / not the game's data]:
      - albedo is one average color per tile (the game uses each pixel of the gbuffer); emissive sprites
        (torch glow, "Indirect Light Emitter" materials) don't feed the bounce light yet
      - 3D surfaces are rebuilt from the tile grid (floor 0, walls 1 tall, south faces), not a real depth
        buffer; SSAO/shadow noise is a hash, not the game's blue-noise texture
      - shadows are hard per step (no comparison-sampler PCF)
      - the AO blur keeps to "same surface kind" where the game weighs depth and normal
      - the tonemap now runs per pixel as in the game (albedo x light, then filmic); the light map is passed
        sqrt-encoded in an 8-bit texture up to 4x, so very bright light is cut off at 4
      - torch scene: matches a real screenshot out to 2.5 tiles; further out ours is somewhat brighter
        (not tuned, the test room's layout differs from the real one); start room overall ~15% brighter
- [ ] (The awake Core's spill of light is in, src/halo.ts, seen. Lava's is left out: at most about 3% more light, 2 to 4 px wide, on ground lava already lights, for drawing all lava twice.) Bloom (threshold 1.9, intensity 0.2, width 4) is in for what is brightly lit (seen: around torches) [approximation: 13 samples];
      what shines by itself (the Core, lava) doesn't spill its light yet.
- [x] Volumetric light on wall tops (pugLighting.ts FS_VOL) [decompiled: Amplify/TopWall pixel shader, PugRP VolumetricLightRenderFeature]:
      a top adds its full colour x a 3D light grid (48 x 32 x 10 tiles, slices at 3.75, 1.25, -1.25, -3.75), whose point
      lights have shadows and falloff but no N.L. A torch hangs at 0.75, under the tops, so this is what lights the rims.
      (An earlier note here said the grid wasn't needed; that was wrong for tops.) Ground and wall faces only use it for
      glints, not ported. Particles still get floor-level light. The grid's blur is the game's own (Shaders/WideBlur).
- [x] Ore [data: tileset_main layers 13 / 19 and 14 / 20, OreTopAmplify.mat, OreFrontAmplify.mat; Amplify/WallResource pixel
      shader, disassembled]: it lies on the wall's top and on its front face (it was drawn once, flat on the tile, where the
      next wall's top could cover it), and has its own light: a soft one from the volumetric grid on tops, a shine on faces, and
      a faint glow around the player. Seen: ore shows in dark rock near a torch, wobbles with its wall, goes when mined.
      [approximations: no normal map, a fixed view direction. VisibleOreDistance is in: the glow round you is 2 tiles wide and that many more]
- [x] Object shadows [decompiled: LightTracingRenderFeature, ObjectShadowChannel; data: PugRP.asset, main camera; Deferred
      ENABLE_LT_SHADOWS, disassembled]: at the default setting the lights trace the shadow sprites' shapes by type (Object,
      Tall, Short, Soft) and the sprites aren't drawn. Seen: the floor east of a crate lit from the west drops to 0.64-0.77,
      west of it stays 0.97-1.00. Replaces the fixed spots plus the sprite depth-map shadows; same cost. With darkness off the
      spots are drawn (the game's setting 1).
- [x] Walls' own shadows [decompiled: PugRP _WorldToIndirect, _IndirectBlockerDepthTexture, _IndirectBlockerMinZ; Deferred
      ENABLE_RAYMARCHED_SHADOW, disassembled]: tested against the walls seen from straight above, at 0.95 high at most, so a
      wall also stops light passing over it; normal push-out 0.0368 [PugRPUtils.GetShadowBias]. The volumetric grid, bounce
      light included, gets the game's blur, which is what lights the rims. Measured in the rebuilt screenshot room, red going
      into the south rim: real 91 74 52 35 15 8, ours 94 63 43 29 11 3 (before: 88 69 55 29 13 3, but too green); the pit's
      north rim and the rim above faces are closer than before, the pit's east rim a little darker. Same cost.
- [x] Dug and built areas were lost from a save when you hadn't been near them since opening the game (game.ts loadSave: only
      chunks that had loaded were written back). Checked: a tile changed 390 tiles away survives a reload and a save.
      No automated test: none loads game.ts.
- [x] Hidden glows (layer 21 light emitters) feed the bounce light in their own colours [data: each prefab's emitters, shaders
  SpriteObject/StandardCK and Amplify/Additive] (tools/extract-props.cjs -> PropDef.emit, 64 -> 135 objects). They were all plain
  white before (a broken colour lookup), so ore boulders glowed; now they darken their patch. Furnace and cooking pot glow while
  working (STATION_GLOW). Seen: crystal, glowing mushroom, ancient pot, coral door, tin boulder, furnace, cooking pot. Not seen:
  Christmas lights, info boards, alien tech.
- [x] Hidden boxes that block light in big objects (LIGHT_BOXES in shadowsData.ts, from tools/extract-shadows.cjs) [data:
      HiddenShadowCasterAmplify boxes on layer 21; layer 19 isn't in the overhead camera's mask, so it doesn't count here;
      decompiled: Gate, ElectricalDoor, ElectricalDropGate, RandomObjectEnabler]: 45 objects (pillars, monuments, shelves,
      fireplaces, closed doors and gates; trees have none). Seen: light behind a stone pillar 0.065 -> 0.011, beside it 0.34 ->
      0.33; behind a wooden door 0.080 with no door, 0 closed, 0.078 open. Same cost (light pass median 38 ms either way).
      Not seen in the browser: electric doors and gates, up-and-down doors, bounce light stopped by a box on its own.
      [approximations: an object's picture is lit as if it stood just south of its box; a gate's slide isn't followed]
- [ ] Found by checking the game's camera and shaders against ours (default options: PrefsManager.cs 1399-1407), not in yet:
      - (The volumetric light on wall tops is dimmed by Tall object shadows now, FS_VOL in src/pugLighting.ts.)
      - Furnace's after-glow (SRLightEmitterPostGlow): glows while finished bars wait in it (seen, on and off). Its fires are in (see below).
- [x] The furnace's own window [data: ProcessResourcesCraftingUI; decompiled: the same class]: recipes above, one slot in and one out below. A click on
      a recipe (or a shift-click on ore) puts ore in, it smelts by itself, and bars stay in the second slot until taken. Seen: all of
      that, a copper bar waiting there holding up tin, a wrong item refused, a reload in between. The glass smelter and the egg
      incubator (slots only, no recipes [data: hideRecipes]) seen too; the smelter kiln, table saw (with the
      game's power bolt, pulsing while it has none; it stands still then) and fury forge windows seen too, nothing made in those three. The second slot is shaded from the bottom by the
      time left [decompiled: OutputSlotUI] (seen at half).
      - (resolved: the smelter kiln works and glows, STATION_GLOW)
      - Emitters are flat patches of their average light, not the exact soft sprite shape; 64 at most, nearest first.
      - Slime reflections (planar, on by default). (Water has them, see "Water" below.)
      - Output dithering at the default 24 bits (ditherOutput; too fine to see). 15-bit has it.
      Checked and fine: ground fog (on by default, but only tints tilesets 71, 74 and 75), glints (crystal ground and walls
      only), colour depth limit and CRT filter (off by default), all sounds in SOUND_FILES are played.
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
- [x] Torch glows are depth-tested: each glow is drawn into a texture, then the walls south of that torch (their
      top and front face) are painted black over it, north to south, and the texture is added over the light map.
      Checked: the wall top in front of a torch reads 1,2,2 against 9,20,65 on the floor above it. [that the
      game's TorchGlow material depth-tests is still unverified; Core and statue glows aren't masked]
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
- [x] Ground shadows (src/shadows.ts, data read by tools/extract-shadows.cjs into src/shadowsData.ts): the game puts a
      black sprite at 0.70 opacity on the floor under everything that stands (a "Shadow" child in each graphical
      prefab); we drew none, which made objects look pasted on. Now under 624 entities' props, the player, enemies, Glurch
      and dropped items. Measured: the floor under the player (107, 51, 36) -> (26, 9, 5). Players have to pick their
      folder again for the new files; without them there's just no shadow.
- [x] Standing sprites go into a depth map for the ambient occlusion. (They also blocked light through it, which the game
      doesn't do: its object shadows come from the shadow sprites, see above.)
- [x] Plants' shadows: the plant's own sprite in black at 0.61, a pixel lower [data: Plant.prefab]. Seen on ripe plants, with
      dropped items' and Glurch's shadows. Glurch was drawn 9 px too high (anchor guessed 0.82; the prefab gives
      0.48, 0.726), which made it float over its shadow: fixed.
- [x] More shadows: planted seeds (their own sprite, black at 0.40, a pixel lower [data: Seed.prefab]; seen, the floor drops to
      about 0.6x) and gravestones (a dark rim 2 px behind the stone [data: Gravestone.prefab]; seen, floor to 0.26x; the stone also
      moved 6 px up, its foot on the tile's centre). The three boss statues now block light (all three are passed in; measured on the east one): the same frame with and without
      the statue differs only on the wall behind it, (46, 27, 8) -> (19, 10, 2).
- [x] Percentage mining bonuses: Orb Lantern +9%, bronze helm +5%, applied to the whole mining damage (the tooltip line is added but not seen).
      Seen on a dirt wall with bare hands: 19 a hit, 21 with the lantern, 20 with the helm.
- [x] Walls and ground bend in and out (src/wallShape.ts) [decompiled: vertex shaders of Amplify/Wall, TopWall and Ground]: each
      tile corner moves up to 2 px by simplex noise at half its world position; wall tops, faces, ore, floor, slime, shores and
      foam share the corners. Corners touching an entity with IgnoreVertexOffsetsAuthoring stay put (src/noShiftData.ts, made by
      tools/extract-noshift.cjs). Seen: cave walls and a pond bend, a wood wall and a laid floor stay straight, no gaps.
      Chunks are their own render group: best frame 7.8 ms, 14-15 ms before this change (busy computer, so low end only).
- [x] Hive walls breathe: every top corner touching one slowly rises up to 4 px and sinks again [disassembled: the wall shaders' second
      noise x 0.25, time x 0.2] (hivePulse in src/wallShape.ts). Seen on placed walls: the row moves, no gaps.
- [x] Dying [decompiled: PlayerState.Death; data: MinerDeath.anim]: flash and four blood frames (0.42 s), HUD out in 0.3 s, black
      from 1 s to 4 s, moved at 5 s, picture back from 6 s over 1 s. After it nothing hurts you until 2 s after you move or click.
      Seen: each of those, and a larva doing no damage until then. The "You fainted..." text was ours and is gone.
- [ ] Dying left (the blinking after a respawn seen; hardcore seen: a small red line at the lower left after 1 s, where the game's chat is): the
      fade's curve is a smoothstep [data: CameraSceneFader smoothAnimationCurve].
- [ ] Shadows left: DecorativePot, ItemCollector and RobotPatroller (no still sprite to read). The statues' own ground shadows
      were only checked by position.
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
- [x] Rim brightness vs the real game: same room rebuilt from a real screenshot. Pit's east rim real 133,75,26 / 85,37,7 /
      86,42,9, ours 96,56,21 / 86,41,9 / 110,56,20 (was 41,13,5, too dark and red); faces real 98,46,10 to 113,54,13, ours
      103,48,11 to 109,51,12. The ground under a wall's bent edge is dark, as in the screenshot [approximation: x 0.15];
      no floor shows inside the rock, also after digging and refilling.
- [x] Wall faces and rims get bounce light: the game keeps bounce light on a top-down world grid and
      each pixel reads it at its world spot. A face stands on its wall's south edge, so it reads the
      floor's light there (was reading inside the wall: faces 8 tiles from a torch got 0.001 of their
      color, now 0.025 against the floor's 0.046; next to the torch 0.48 against 0.49). Wall tops read
      one row further south, moved across the nearest open edge [approximation of the game's leak
      prevention], which lights the rims along corridor sides as in the real screenshot.
      (Since changed: tops read the bounce light at their own world spot, without the shift across the nearest open edge,
      and faces 0.15 tile out from the wall [data: indirectLightNormalBias].)
- [x] Wall rims (where the roof ends, above faces and along wall ends) now take light; they were black.
      [GUESS: lit as a bevel facing up and south; the game's wall mesh normals aren't decoded]
- [x] Deferred outlines (Hidden/PugRP/DeferredOutlines, shader disassembled): a pixel next to a nearer
      surface takes that surface's outline color. Tiles (Amplify/Lit) write no outline; only sprites with
      SpriteObject.outlineColor alpha > 0 do: Chest, BossChest, NonPaintableChest and the SignText prefabs
      (black). Chests now get the 1-pixel black line on left, top and right. [approximation: the bottom
      edge is left out because it rests on the floor at about the same depth; signs aren't in our game]
- [x] The waypoint's own light/glow/particles: [decompiled: WayPoint.SetGlow] they scale with its strength, which is 0 until
      it's activated (objectData.amount >= 360); the Core's particles likewise run at 300 x (statues done / 3) [TheCore.SetGlow],
      so a new world shows neither. Both need the particle player's looping systems once bosses / statues exist.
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
- [x] Glurch's arena placed like the game's unique scenes [decompiled: SpawnUniqueDungeonInitSystem; data: MainAuthoringData
      SlimeBoss: Slime biome, best-candidate placement inside ring 4, target 65 tiles, sortIndex 1, radius 25]: Halton
      candidates from Random(seed).NextInt(100000) + 10000, scored by biome match at the centre and 4 corners, then
      closeness to 65. The 65 is now [data], no longer [wiki]. Checked: (67, -28), 72.6 tiles out, all 5 points Slime.
      [approximation: biomes read from a map sampled every 8 tiles (the world shader got a u_step); our world seed]
- [ ] Glurch: jump speed 150/225 is 15/22.5 tiles/s (resolved: the /10 scale is right, steady speed = speed/damping 10).
      (Checked: the game's chests have no lid animation, Chest.Close() is empty; the Slime Oil Idol already brings the slime
      merchant [decompiled: SpawnMerchantSystem].)
- [x] Slime jump attack [decompiled: JumpAttackStateRequest / JumpAttackStateSystem; data: SlimeBlob / AggressiveSlimeBlob
      JumpAttackState]: within 3 tiles (+0.2) along walkable tiles it holds still 0.55 s, re-aims, leaps 0.45 s with its
      push falling off linearly (10 tiles/s at the start), hits only during the leap (r 0.375 against the player's capsule;
      stops the leap), recovers 0.5 s. Slimes no longer do contact damage. Checked: 0.55 / 0.45 / 0.5 s, ~2.1 tiles, 20 damage.
- [x] Larva bite [data: LarvaEntity MeleeAttackStateAuthoring, larva.asset attack strip 4 frames 10 fps; decompiled:
      MeleeAttackStateSystem]: tried within 2 tiles; 0.4 s anticipation facing the player (the attack strip), then 0.3 s hitting:
      a lunge at 13 x min(distance, 1) tiles/s (none within 0.5) slowed by damping 10 (about 1.3 tiles), a hit as it starts and
      one 0.05 s in (radius 0.5); cooldown 0.1-2 s. Larvae no longer bite on touch. Checked: from 0.75 tiles it lands at 0.4 s
      (37); from 1.75 tiles the lunge falls short. [guess: the player takes one hit per bite]
- [x] TookDamageState [data: 0.3 s on larva, slimes, mushrooms; decompiled: TookDamageStateRequest / System]: a hit that
      doesn't kill drops what it was doing (bite, leap, charge) for 0.3 s; it drifts with the knockback; no refresh on new hits.
      Checked: a larva's bite cut off, 18 frames of pause. [guess: a charging mushroom isn't exempt; the exemption hangs on a
      property we couldn't name]
- [x] The read creatures' melee [decompiled: MeleeAttackStateSystem; data: each one's MeleeAttackStateAuthoring, now in
      creaturesData.ts as meleeState]: cavelings (and their gardener / hunter / scholar / assassin / infected kin), big larvae,
      winglings and the rest with a lunge wind up (anticipationDuration), lunge (moveForceForward) and hit a circle
      hitRadius wide hitDistanceInfront ahead, within minDistanceToAttemptHit. Checked: a big larva winds up 0.5 s at
      1 tile and bites for 79. Brutes now use their box hit (see below).
- [x] Chasing [decompiled: ChaseStateSystem]: a melee chaser heads for a point min-maxDistanceToKeep short of you and
      slows as it closes (speed x clamp(distance / 2, 0, 1)) instead of walking onto you. [approximation: the
      distance's drift along that range is a slow wave, not the game's Perlin noise]
- [x] Caveling brute's swing [data: CavelingBruteEntity MeleeAttackStateAuthoring; decompiled: MeleeAttackStateSystem.Hit
      and its hitTiles branch]: 0.56 s wind-up, then a box hit 1 tile ahead and 0.3 north, 2 tiles along the swing and 1.3
      across (half sizes), swung only along the axes, 163 damage. Its second hit also slams the tiles in half that box
      (rounded) for 315 (Void brute 1155): walls and roots break with no loot, bare ground is dug up. The brute has no
      charge state at all (no ChargeStateAuthoring; its charge sprites are unused), so there's no charge to port.
      Checked: hit at frame 35, swing over at 58; facing west it broke the dirt wall and root in the box, the stone wall
      took 260 (315 - 55), the walls outside the box were left, 3 floor tiles dug up, nothing dropped; the swing
      direction snapped to (-1, 0). tools/extract-creatures.cjs now reads bw / bl / offZ / disc / tile (the robot miner
      gets tile damage 2289 too). [approximation: Math.round, the game's RoundToInt may round halves to even]
- [x] Creature animations play like the game's sprite player [decompiled: PugSprite.dll (now in Decompiled/_PugSprite)
      FrameAnimation / SpriteObject.PlayAnimation / EndAnimation; data: each SpriteAsset's frameData holdFrames,
      m_exitAnimationGuid, m_transitions]: a frame shows for 1 + holdFrames ticks (the brute's idle is 13 ticks, not 5);
      a non-looping animation goes on to its exit animation (attack -> idle, eatStart -> eatLoop -> eatEnd -> idle);
      asking for B while A plays first plays A's transition to B (idle -> eatLoop goes through eatStart). Action lengths
      (attacks, shots) now count the held ticks. Body parts follow the same animation.
- [x] Idle and combat emotes [decompiled: IdleEmoteStateRequest / System, CombatEmoteSystemRequest / StateSystem; data:
      Idle / CombatEmoteStateAuthoring, read by extract-creatures into idleEmote / combatEmote]: out of combat, after a
      min-max cooldown, a random idle emote: preIdle min-max in idle, then the emote for its duration (brute: eat 5.12 s or
      scratch 2 s; goats, roly polies, turtles, mimites and the caveling kin have theirs). In combat, every min-max (5-20 s)
      a combat emote facing you (caveling points 1.6 s, brute taunts 1.1 s), at once on entering combat 30% of the time.
      Emotes outrank walking / chasing / attacking (lower StateID wins), a hit ends them. Checked on a brute: waited 1.78 s,
      eatStart 66 frames, eatLoop 154, eatEnd 47, back to idle, emote over at 308 frames (5.12 s); taunt after 0.43 s,
      66 frames, facing the player, next cooldown 8.2 s. [approximation: an emote doesn't start mid-swing]
- [x] In combat [decompiled: IsInCombatSystem]: while chasing, attacking, combat-emoting or hurt, and for 3 s after.
      Used by the emotes and sleep.
- [x] Sleeping [decompiled: SleepStateRequest / SleepStateSystem; data: SleepStateAuthoring, read into sleep]: cavelings
      (sleep 20-60 s every 20-120 s, wake radius 2), void caveling miners, goats, cows, dodos (7-12 s every 20-50 s, never
      woken by you) and the ancient golem. Out of combat at full health the cooldown runs down; it falls asleep the next tick
      (the code tests isRunning || elapsed on the pre-sleep timer, so the 1-2 s wait never happens), plays sleep -> sleeping,
      and ignores you (Sleep locks and outranks everything) until hurt, its time is up, or you're within its wake radius
      with no wall in between (the game's ray plus a tile check every half tile). Then wakeUp for wakeUpDuration.
      Checked on a caveling: asleep at once, sleep clip 0.6 s, stayed asleep with the player 3 tiles away and 1.9 tiles
      away behind a wall, woke the frame the wall went, wakeUp 1.2 s; a hit woke it. [guess: the first cooldown is a
      min-max roll; maxSleepDuration 0 (golem) is taken as "until woken", as the code stops the timer]
- [x] Chasing (src/chase.ts) [decompiled: ChaseStateSystem; data: each creature's ChaseStateAuthoring]: every enemy heads for a point its own
      distance from you, circles you when close (cavelings from 1.5 tiles, shamans and hunters from 6) and shooters keep off walls.
      Seen: a caveling at 1.5 tiles, a shaman holding 5-6, hunters about 4, all drifting round you. [guess: side-step distances are
      squared like the rest] [approximation: simplex noise; it turns round when it bumps into something, the game when it loses
      sight of you].
- [x] Seeing you (src/path.ts) [decompiled: ChaseStateRequest, ChaseStateSystem, RangeAttackStateRequest]: enemies look out every 1-2 s, need
      a clear line to notice you, bite or shoot, follow a path round walls when they lose sight and give up without one. Seen: behind a
      closed wall a caveling and a shaman did nothing for 170 frames; with a gap the caveling walked round and came. [approximation: only
      walls block the view; paths up to 12 tiles]. (Those that break walls do [data: hitTiles].) Open: Glurch and the bosses don't use it.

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
- [x] Menu and creation flow with file-style saves (src/menu.ts, src/menuData.ts, src/saves.ts, src/db.ts). Seen in
      the browser: world list (icon, mode, date, info, delete), world maker (40 save icons from WorldInfoTable.asset,
      Content tab, Creative hides the seed and both other tabs), character type, backgrounds' items, characters
      filtered by Creative, map file only on the first visit, reload keeps a placed tile, deleting a world removes its maps.
      Tests: tests/saves.test.ts.
- [ ] Menu flow, open: moving old saves into files is only tested with made-up data, not a real old save; the slot
      crystals are seen on a world's slot, all three (the "Classic world" label can't come up: no world here is of that kind). Every background starts with its skill at level 3 (tests/saves.test.ts).
- [x] The 8 generation settings (src/worldgen/settings.ts, from CoreKeeperGenerationSettings.cs; the test compares it
      with CoreKeeper Generation Settings.asset). They also pick the chance of 23 ore boulder / crystal spawn rules.
      Measured on the real generator, seed 5, a 1200x1200 area sampled every 6 tiles, Off / Low / Normal / High / Extreme:
      ore in walls 0 / 0.4 / 2.1 / 6.7 / 14.4%, open floor by Tunnels 49 / 50 / 58 / 60 / 61%, by Chambers 51 / 52 / 58 / 72 / 91%,
      water by Rivers 5 / 11 / 19 / 21 / 22%, by Lakes 17 / 17 / 19 / 24 / 63%, pits 6 / 6 / 9 / 26 / 56%, roof holes
      0 / 1 / 8 / 30 / 56%; Chaos moves biome borders. Generator pits are now the HOLE tile (were water), in every world.
- [x] Ceiling holes (src/sunbeams.ts): sun beams and dust on roofHole tiles, from the beam's disassembled shader (additive,
      strength 0.03, two drifting noises, times the light at its foot). The white floor patch (layer 2) isn't shown itself:
      it is what the sun shines through (next item). Holes come from the generator and from 5 environment rules (Nature, Sea, Desert),
      which the Ceiling holes setting doesn't change. Seen: beams up to 34/255 brighter by torchlight; 595 holes near the start
      on Extreme; rule holes in all 3 biomes on Off; no measurable frame cost. Holes no longer block other objects, so
      decorations in those 3 biomes can shift. Tests: tests/sunbeams.test.ts.
- [x] The sun through the holes in the roof (the user: Azeos's arena is bright). [data: Global Objects > Directional Light, white, 0.85,
      straight down, culling mask layers 19 + 23 CeilingHole; decompiled: PugLight.UpdateDirectional; disassembled: Deferred's
      directional pass] It lights the floor and wall tops under a hole, not wall fronts, and feeds the bounce light and the beams
      (pugLighting.ts FS_SUN). Seen: Azeos's nest, near black before, in daylight now. An earlier note here said a hole gives no
      light; that was wrong. Open: how bright it is wasn't compared with a real screenshot; other holes not looked at yet.
- [ ] Ceiling holes, open: beam light is the floor's light at its foot (the game's is a 3D grid); whoever stands in
      front of a beam hides it now, the nearest four (measured: exactly the player's outline). Not compared with a real screenshot.
- [x] Roofing Gadget (src/roofing.ts, from RoofingToolSlot): right click opens or closes a 1x1, 2x2 or 3x3 area, R changes
      the size, 0.4 s between uses, 1 of 200 durability each. A wall closes its hole for good. Saved with the world.
      Seen in a normal and a Creative world: open, close, 3x3, wall, reload, dust puff. Tests: tests/roofing.test.ts.
- [x] Placing objects from the Creative browser: 554 can be put down (src/placing.ts; 386 new ones in propsData.ts, marked
      "made", read by tools/extract-props.cjs). Several-tile objects are centred on the mouse and need every tile free;
      45 chests open with their own slots; objects give themselves back and lose at most their maxDamagePerHit a hit (also
      the rooms' own objects). Seen: chest, table, rug, stool, statue, tree; break, storage, reload.
- [x] Building tiles from the Creative browser (BUILD_ITEMS, BUILD_WALLS in config.ts): 10 floors, 8 bridges, 6 fences, 2 rugs and
      12 more walls (7 building sets, stone brick, hive, turf, alien, excavation border). A shovel takes up a rug, then the
      floor; each gives its item back. Seen: lay, dig up, fence back, no floor on a hole, bridge over one, reload, every set's look.
- [x] Glass walls and coloured light (src/glass.ts, GLASS_COLORS in config.ts): thick and thin, clear and 13 colours, painted
      with the brushes (right click; white gives back clear). Light takes the glass's colour on its way to the floor (the least of
      every step, as the game's march does), bodies are stopped, they break in one hit into the clear item. Seen: place,
      paint, walk into, break, door held by glass coming off, reload, every colour; behind red glass only red light is left,
      behind blue, green and yellow theirs; no slower with 40 glass tiles in view.
- [x] Glass smelter and glass workbench (copper workbench: 5 copper bars; 8 wood + 8 glass) [data: both prefabs, Glass.prefab].
      One block of any sand gives a glass piece in 10 s; the workbench makes thick and thin walls (2 each time) and the 12
      terrariums and aquariums. The smelter's fire and glow show only while it works. Seen: craft, place, smelt, craft walls by
      clicking, place them, fire on and off, break the smelter. Not seen: making a terrarium or aquarium.
- [x] Station windows as in the game [decompiled: UIManager.OnPlayerInventoryOpen, SmallTitleUIBackground]: E opens the nearest
      station, centred, without the character window (the salvage station keeps it); Tab shows your own recipes; title boxes fit
      their text and use the game's titles; the window closes when the station is out of reach. Each station smelts on its own,
      side by side (copper 7 s and glass 10 s together).
- [x] What the stations are making is saved with the world (SaveData.smelting). Seen: a copper bar and two glass pieces half done,
      page reloaded, same seconds left, fire lit again, all three finished and stayed gone after another reload.
- [x] A broken station stops and drops what went into everything unfinished, the half-done one included [decompiled:
      PugAutomationCraftingSystem uses ingredients up only when an item is done, DropLootSystem.DropContainedEntitiesJob]. Seen:
      furnace, cooking pot, glass smelter (also after a reload); the other stations carried on.
- [x] Items on the ground are saved with the world (SaveData.ground) and don't expire [data: DroppedItemEntity has no timer].
      Seen: a broken chest's 11 items in the same spots after a reload; 7 picked up, reloaded, only the other 4 left. Dungeon
      items (caveling skulls) use the same list, not seen.
- [x] Used gear keeps its wear on the ground, in broken chests and over a reload (Pickup.d, addStack). Seen: a pick with 77
      left out of a broken chest and picked up, one with 55 left lying there after a reload. Also seen: a sword with 55 left goes into a grave and comes back out with 55. Not seen: throwing a stack.
- [x] Every station and its recipes from the game's lists (tools/extract-gear.cjs -> gearData.ts, STATION_INFO in config.ts):
      41 station tiles, 359 recipes, each in its slot of the window, costs checked against the prefabs by a test. Seen: iron sword and
      helmet at the iron anvil, brush at the painter's table and its window, gold bar in the smelter kiln. Not seen: the other
      stations one by one.
- [x] The later tools, weapons and armour (GEN_GEAR, HELD_GEAR) with the game's damage, speed, wear and bonuses, up to solarite.
      Seen: iron sword hit and wore down, iron shovel dug, numbers of the iron set. Not seen: the rest in the hand.
- [x] Fishing [decompiled: PlayerState.Fishing, FishingMiniGame, FishingUI; data: rods, loot tables]: src/fishing.ts. Hold right click to
      cast (further the longer you hold), click on the bite, then reel only while the fish is calm. 7 rods, bait, double fish, the
      fishing skill, water that needs better fishing, shoals bite faster, the reeling bars. Seen: a cast, things and a rockjaw caught,
      bait used up, skill saved, walking off and casting on land end it. Tested, not seen: the line snapping, a fish getting away.
      All four baits can be crafted now. Open: boss bait.
- [x] Fishing nets (src/nets.ts) [data: FishingNetEntity: 3 x 3, 4 slots, takes critters (tag 31), 480 to 720 s each]: goes on open water,
      E opens it, critters go in by click or shift-click and each turns into a fish of that water. Seen: placed, worms put in, fish
      caught, reload. [approximation: the window's size, half see-through]
- [x] Bugs out of broken things [data: SpawnOnDeathAuthoring; decompiled: DropLootSystem]: a crate lets 1 or 2 blackbugs out (a big one 5 to 8) 30% of
  the time, a big root one 15% of the time unless two are within 3 tiles, excavation boxes shrews. Without it blackbugs, and so Omoroth's bait,
  hardly came at all. Crystal ground also keeps to its own critters now. [ours: things a boss crushes let nothing out]
- [x] Critters and the bug net (src/critters.ts): they appear out of sight by biome and ground, wander or flutter, are squashed underfoot
      (butterflies aren't), are caught in front of the net and can be let go again; a kept one is saved. Seen: 4 appearing 31-38 tiles
      away, net took the two in front and left the one behind, squash, let go, reload. [guess: a let-go critter can be squashed too]
- [x] Cooking pot window: two ingredients, an arrow that fills, the dish. 80 ingredients (tools/extract-food.cjs -> src/foodData.ts),
      45 dishes with rare and epic ones, names from both ingredients, and the new food effects. Seen: golden heart berry + angle fish
      made a rare pudding in 10 s, shift-click in and out, eaten for food, max health and melee damage. [approximation: slot places, arrow]
      (Every effect a food has is read somewhere now, checked by name on 2026-12-27.)
- [x] Pouches: 4 pouch slots behind a button, their rows under the bag, pickups go to the pouch that takes them. Seen: ore, fish,
      critter and potion pouches filling, four rows fit the screen, taking one off drops what was in it, reload (an empty one). A short
pouch's row starts at the bag's left edge [decompiled: InventoryUI.GetSideStartPosition]; seen with the 5-slot ore pouch.
      The large ones are in no station's list, so they can't be crafted. Not seen: pouches in a grave [guess: their contents go in it].
- [x] Rails, carts and boats (src/vehicles.ts): E gets in and out, hitting an empty one gives it back. Seen: rails laid, bending and dug
      up, a cart round a bend and stopping at the end, a boat placed on water only, sailed, stopped by the shore, no getting off far
      from land, saved and reloaded while riding. Seen placed, not ridden: speeder boat, wonky minecart. [approximation: the export
      has no rail art, so rails are our own drawing; how high you sit; the "can't get off" words]. Go-karts: see "Go-karts" near the end.
- [x] Bows, guns and staffs can be charged with the right button [decompiled: RangeWeaponSlot, RangeWeaponSpawnProjectileSystem]: more
      arrows or more damage and speed, crossbows go through enemies at full charge, the left button calls it off. Checked: wood bow
      33 -> 66 at 3 x speed, iron bow 3 arrows, crossbow hit three larvae in a row.
- [x] Magic: 7 staffs and mana [decompiled: ManaSystem; data: each staff's manaCost]: 100, +10 a second, half that for 1 s after a cast,
      a full charge costs double; bar over the food bar; mana and magic potions, max mana and regeneration on gear. Seen: shots, bar,
      costs, no shot without mana, potion +30. [approximation] the basic and sun staffs' shots are particles in the game and use the
      other staffs' sprites here; the chaos staff picks from four of them. No magic skill yet.
- [x] Locked chests and keys [data: each Locked...ChestEntity]: 7 ores and 3 bosses' chests; right click or E with the key in the
      bag [approximation: the game has a key slot]. A natural wall you break has 1 chance in 370 of one beside it [decompiled:
      DestroyTileSystem]. Seen: all ten opened with loot, the message without a key, copper ones behind dirt walls.
- [x] Smelter kiln with fire, glow, embers and smoke, the furnace's and glass smelter's too (STATION_SMOKE) [data: each
      prefab's ParticleSystems]. Seen: kiln and furnace working side by side. Not compared with footage; the smoke adds up to nearly white.
- [x] Electrical wire can be laid, and a shovel lifts it: after a rug or floor, before a bridge [decompiled:
      GetSurfacePriorityFromJob]; saved. Seen: generator, wire, lamp on; wire lifted, lamp off; a floor over it goes first; reload.
- [x] Large bomb and greater healing potion work from their data. Seen: bomb placed, potion 20 -> 60 health. Not seen: the bomb going off.
- [x] Objects' own lights: lamps, stations and glowing objects light up as their prefabs say, and powered ones only with power [data].
      Seen in the browser. Not looked at closely: the lamp's bulb, a working furnace's light, the siren's turning.
- [x] All 15 crops (tools/extract-crops.cjs, src/cropsData.ts): seeds, growth, harvest, and golden plants at 3% (rolled at planting
      [guess]). Seen: golden plants drawn golden, a golden tulip gives the golden one, kept after a reload. Open: golden seeds aren't an
      item of their own; coral and gleam root plants don't spread; no shine when ripe; a ripe gleam root may be too bright.
- [x] Machines: seed extractor 40 s, shredder 15 s, incinerator 20 s for the whole stack, table saw [data, decompiled]. They need
      power. Seen: an arm carries a sword from a chest into the shredder; without power it stays there. Open: the timers aren't
      saved; the window takes any item; the shredder takes anything with a gear level [approximation]; the saw's chips and smoke.
- [x] R turns machines, turrets and the item collector before placing; saved. Not seen: a turned machine laying its products in front.
- [x] Item collector, flamethrower turret and galaxite turrets [data, decompiled]. Seen: 3 stone and 7 wood moved into the chest
      behind it; flames hurt a larva; a galaxite turret hits for 267, not through walls. The collector's scan is in (SCAN in automation.ts) [data: its colours, widths, speed; approximation: how they go together, the shader isn't exported]; seen.
- [x] Fireworks (5 colours and the big one) [data, decompiled]: lit by a torch within 1 tile or by power, fly, burst, with trails
      (src/particles.ts `trail`). Seen: green, yellow and big; big lit by a torch; red without power stays unlit. Open: the flash gives
      no light; other effects gained trails too (Sprinkler water, WaterSplash, Explosion_Legendary...) and weren't looked at.
- [x] The game's own sounds (tools/extract-sounds.cjs, src/soundsData.ts) [data: SfxTableElement, soundOptions, TileEffectAuthoring]:
      634 objects and creatures and every wall have their own hit and break sounds, volumes and pitch; they fade with distance (in a
      straight line [guess]). Running sounds: torches, belts, generators, machines, collector, flamethrower; arms, fireworks. Checked by
      which sound the game picks (dirt, clay, stone, hive, crates, pots, slime lumps, bones, torch, shredder, a mushroom dying) and that
      all 274 files load; NOT listened to. Open: the saw's sound loops [approximation].
- [x] Livestock (src/livestock.ts) [data: *Entity EatState / Breed / Evolve / Mount authoring; decompiled: EatStateSystem, BreedStateRequest,
      ChaseStateRequest, Casting.SaddleCattle, MountRiding]. Seen in the browser: a Moolin on the leash follows on its rope; the cage turns it
      into an item that goes down again; it walks to the feeding tray and eats; E shows its food and gives milk for 2 food; two full
      ones with 30 meals have a baby, which grows up after 8 meals; a saddle, riding (1.3 x 0.95 of walking, no food spent), all five
      mounts from three sides; a hit mount drops as an item with its saddle; food, mounts and tray survive a reload.
      [guess: a baby gets hungry again after a minute; how near E works] [approximation: red puffs for the hearts, a small window,
      getting off is a step south]. Tested only with the Moolin: goods and babies of the other four.
      They also eat ripe plants and live critters off the ground, which leave nothing behind (seen: a Moolin and a RolyPoly).
      Names and the breeding switch are in E's window (seen, both survive a reload). There is no stay / follow in the game's code.
      The racing saddle is in (1.1 instead of 0.95; seen; drops beside the animal when it is hit [approximation]). Open: the milk slot's place is [approximation].
- [x] Pets (src/pets.ts, petsData.ts by tools/extract-pets.cjs) [data: *Pet prefabs, PetTalentsTable, PetSkinTable; decompiled: PetInitSystem,
      PetExtensions, EntityUtility, PetTalentsWindow]. Seen: an egg in the powered incubator (30 min, nothing without power), the cracked
      egg opened, all 11 pets drawn; biters, jumpers and shooters fight and earn xp, bird and moth help you instead (bird: +7% walking speed
      measured); treats give xp; the Pet info window takes talents row by row and a name; these and the colour survive a reload; a cat's
      burning, a slime's slowing, a dog's stun of 2 s, a bunny's piercing shots. Eggs and treats come out of the game's loot tables (all
      141 tables resolve to items; no egg drop was seen in play).
      Slippery hits (6 s) and poison are in (not seen). Open: idle emotes. E beside it pets it (seen: 1.3 s happy; sound not listened to; [guess: how near]). The item's
      picture takes the pet's colour (seen on ten). Reset takes 200 ancient coins (seen). [guess: 10 mana from a tardigrade's hit] [approximation: the minimap
      hides behind the window, glow colour]
- [x] Training dummy: placed, hit, shows its DPS after 3 s, still there after a reload. [approximation: any tool that isn't a weapon takes it away]
- [x] Boat and cart riders sat too high (their height was added to the standing one instead of replacing it). Seen: right in both now.
- [x] What machines work on carries on after a reload (seen: a shredder at 12.9 s). Potions go in the hotbar and are drunk there (seen).
- [ ] Stations, open: left out of the windows because they do nothing here yet:
      the egg incubator's cracked eggs come from eggs. (Nothing in the game makes the greenery pod [data], so it stays out.) Some things that
      can be made are only decoration.
- [ ] Glass, open: refraction (the moving bend of what's behind, up to 8 px) is left out on purpose: it needs the finished picture read back for every pane, each frame, which costs speed, and the reflection is of an average floor
      [approximation], so clear glass is very faint; brushes paint up to 5 x 5 now (R, seen with 3 x 3). Not seen: shots, bombs thrown at it, things hung on it. (Done and seen: fences lean on walls,
      leanMask in glass.ts.)
- [x] Painted walls and floors in the game's 14 colours (PAINT_SETS), glass floors and bridges in clear and 13 colours. They dig up as
      the plain item. Seen: floor, glass floor and wall painted blue, painted floor dug up, reload. Not seen: painting a bridge.
- [x] Loose flooring (Tin Workbench) [data: layer 45, tile type 77]: single stepping stones in six shapes. Seen: laid, dug up again, reload.
      [approximation: a tile holds a rug or loose flooring, not both; its own sounds aren't used]
- [x] (seen: the song and its red notes beside the stand; a held right click no longer starts and stops it over and over) Sheet music [decompiled: PlayInstrumentHandler.UpdatePlayingSheetMusic]: a sheet on a Music Sheet Stand within 1.5 tiles is played by
      the instrument in your hand until you stop or walk off. Checked by which song is asked for (harp, Core Keeper theme: starts, stops
      out of reach, starts again); NOT listened to. [approximation: the stand always shows a sheet; quicker fades]
- [x] Building tiles: lit floors are in (Carpenter; placed, painted, under other floors, dug after them, saved: all seen), and GleamWood walls,
      fences, floors and the desert's explosive walls shine and light what is near [data: the tilesets' overrideMaterials]; what stands in front
      covers the shine (seen). Galaxite has no glow in the game either [data]. The crystal land's roots shine too (seen at 892,226). Amber crystals glow very brightly [data: emissiveColor 4.9]; not compared with a real picture.
      [approximation: how much of each picture's light gets out]
- [x] Conveyor belts (src/automation.ts) [data: ConveyorBelt<dir>Entity moveTime 1; decompiled: ConveyorBelt.GetDirectionalVariantHash,
      GetAnyVelocityAffectorForce]: four ways (R turns the one in hand), walked over, start / middle / end pictures from the
      belts ahead and behind. Seen: a player pushed 0.97 tiles in 1 s and pulled to the belt's middle line; an item carried
      1 tile a second and slid off the end; east and south runs drawn. The strip runs at 15 frames a second [data]. [guess] that
      moveTime is in seconds.
- [x] Robot arms [data: moveTime and cooldown 0.6333 s; decompiled: PugAutomationSystem]: four ways (R), take a whole stack from the
      tile they face (ground first, then a chest's first full slot or a station's output) and put it down behind them: into a chest,
      into a furnace that smelts it, else on the ground. Need power. Seen: chest -> arm -> furnace -> arm -> chest gave 3 copper bars;
      torches passed over a furnace to the chest; no power stops the arm; breaking one drops what it holds; turned with R and placed
      by hand. Not seen: feeding a cooking pot, an arm after a reload. The filter window: see the end.
- [x] Robot farm arms [data: RobotFarmArm.prefab, SpriteAsset seedArm_arm; decompiled: MoverHarvestJob / PlantJob, RobotArm]: harvest a
      ripe plant on either side and put the crop down on the other, take one seed at a time to plant on dug-up ground. Seen: seeds
      from a chest planted, a ripe plant harvested into the chest and a new seed planted after it. Open: which side it holds something from after a reload is worked out from what it holds [approximation].
- [x] Circuits: T, L, I, cross, delay and logic, every way (R), each with its own picture and lit lines while powered [data:
      directionSprites / spriteVariants]. Seen: power through a T, L, cross and delay, a T turned with R and placed. The glow of all but
      the cross is guessed to work like the cross's. The faint picture of what R turns to is ours [approximation of the
      cursor_placement sprites]. PulseCircuit left out: no code for it found in the electricity system.
- [x] Belts, splitters, pressure plates, sensors, levers, circuits and poison traps are walked over [data: collision response 254]. Seen
      with a circuit.
- [x] Sprinkler [decompiled: SprinklerSystem]: waters the dug-up ground within 2 tiles every 1 to 2 s, no power needed. Seen: 24 of 24
      tiles. Open: the ripples where drops land (a sub-emitter).
- [x] Garden trowels (2x2, octarine 5x5) plant the bag's seeds on every free dug-up tile of the square; the large watering can (300
      water, 2x2); R changes the size [data; decompiled: SeederSlot, WaterCanSlot]. Seen: 12 seeds planted at once, 4 tiles and then 1
      watered. No station makes the stone trowel [data]. Not seen: the "I'm out of seeds" line, wear.
- [x] Bucket: takes any of 7 kinds of water, pours into holes, over other water or on dug-up ground (lava waters soil too: the game's
      own check tests variation 3 while lava is 4) [decompiled: BucketSlot]. Seen: filled, poured into a hole (kept after a reload),
      taken back, soil watered. Not seen: how other kinds look when poured. The sound of pouring is the filling one [approximation].
- [x] Conveyor splitters: ground items are stacks now; a splitter sends singles left and right in turn and halves a stack. Seen: a stack
      of 5 came out as 3 and 2.
- [x] Props that play by themselves (31: candles, eerie trees, generators...) run their own animation [data: m_startAnimationHash, fps,
      hold frames]. Seen: candles, eerie tree light, plain generator (on, powering arms beside it).
- [x] Drills (crude and plain) [data: MinerCD 30 / 60 every 1 s, AttackContinuously 12 / 24, radius 0.45, requiresElectricity;
      decompiled: PugAutomationSystem's mining job]: placed in four ways, run while powered, mine the tile they face and hurt what
      stands there. Ore boulders take a drill's damage without reduction, falling off by 0.9^(damage x 0.0137) a second, and drop
      one ore for each 7200 (the boulder never runs out) [data: lootDropsWhenDamaged]. Seen: powered by the underground generator,
      the side picture facing a boulder, 2 ores from 15840 damage and nothing from a pickaxe, a crude drill taking 12-13 health
      a second from the player. [approximation] the active picture's speed and where it stands; the plain generator has no fuel and is always on [decompiled: ElectricityGenerator] (fixed, not yet seen in the browser).
- [x] Explosive walls (Explosive, NaturalExplosive, ExplosiveForest, ExplosiveDesert) [data: ExplodeStateAuthoring, their
      explosions' radius; decompiled: WallExplosiveBlock / WallDesertExplosiveBlock]: the world puts them where its explosive
      tilesets are; a hit lights the fuse (sparks, a wobble at each flash time), they blow when it runs out or their health does,
      and drop nothing. Seen: a 2.5 s fuse, the dirt beside it gone, a wall 3 tiles off left standing (radius 2), a neighbour
      going in the same blast, the desert wall's 0.7 s fuse, the red crossed picture. Not seen: the forest's poison blast.
- [x] Instruments (harp, cello, flute, ocarina, piano, drumkit) [decompiled: PlayInstrumentHandler]: right click starts and
      stops playing, you can't walk while playing, 24 notes from the instrument's two tones (pitched from F sharp) or the
      drumkit's 24 sounds, a Note puff over you. Seen: the harp's C1 at 0.707, F#1 at 1, the upper row and Shift on the second
      tone; walking blocked and back after. [guess] the keys (Z S X D C V G B H N J M, then Q 2 W 3 E R 5 T 6 Y 7 U; Shift
      an octave up): the game's bindings aren't in the export. Open: the instrument window (instrument_ui).
- [x] Hanging things on walls (HANG_TILES, wallSide in placing.ts): 23 kinds, torches included, each with its own look per
      side; they go on the open side nearest you and come down with the wall. Seen: south and west sides, taken side and floor
      refused, broken by hand and with the wall, reload, all 23 looked at. The rooms' side torches now use their side sprites.
- [x] Hanging, the rest (done and seen: paintings and torches over water, holes and other objects, kept after a reload, falling when the wall is dug)
      painted colours are in (see painting furniture).
- [x] Doors and fence gates (DOOR_ITEMS, doorFacing): 7 doors, 6 gates. A door goes between two walls, a gate between two
      fences of its set, and comes off when one is removed. Seen: refused without walls, both facings, open/close, closed
      blocks and open lets through, wall broken, coral gate, old wood doors converted, reload.
- [x] Doors: the ruins gate is a plain five-tile obstacle with 5 health; the game has no code that opens it. (The locked puzzle door is in. Electric doors stand between two walls and turn like the others, drop gates turn with R;
      both show only the way they face, slide open and shut and light up, and come off when their wall goes, however it goes: all seen.
      [approximation: the drop gate's sideways pieces' heights, its sprites don't say])
- [x] Light emitters: the 64 objects whose sprites use the game's "SpriteObject (Indirect Light Emitter)" material [data]
      (wall bulbs and lanterns, glowing mushrooms, ore boulders, potted plants, crystals...) add their light into the
      bounce light over their sprite's rect, strength = the sprite's covered share x colour x emissiveColor. Seen: a
      dark room's mean brightness 2.83 -> bulb 3.59, lantern 3.77, glowing mushroom 5.63.
      Open: the emitter shader's own scale isn't in the export [approximation]; emitter animations (flicker) aren't
      followed; at most 64 emitters around the camera.
- [x] Rooms' built objects: any one-tile object only the player builds is placed when a room has it (rooms' stone doors
      in Clay Hut and the abandoned huts, wood gates in camps, a glass smelter, a front-wall torch). Seen: a stone door
      at (43, 350) between its room's walls. Open: bigger built objects in rooms need their corner offset.
- [ ] Placing objects, open: bridges, boats, wall blocks and what belongs there (lilies, kelp, coral, lava rocks, geysers: see Things in the water) go on water and pits (a wall block lays its ground there first, seen with dirt, grass and hive; walls whose ground is no item don't, as in the game [decompiled: PlaceObjectSlot.GetTileTypeToPlace]); summoning items work by right click at their altar or burrow, not by placing;
      [x] the stone (temple) turrets shoot (see below). [x] The speaker sounds once when power reaches it, the lucky cat waves while
      powered, the explosive block goes down like a wall (all seen). Rooms don't use the new objects yet (kept out so worlds stay the same).
      (The fishing net rack and the vending machine had lost their pictures to others of the same name in the export; they are read from the right files now.)
- [ ] Roofing Gadget, open: made at the Scarlet Workbench (in its list); opening a hole seen; it starts at 1x1 [data: StartOnSmallestSize]; its falling stones weren't seen for sure; the sound wasn't heard.
- [ ] Generation settings, open: in play only Ore density and Pits on Extreme were loaded. Worlds migrated from the old save format stay on Normal.
- [x] Game modes and character types in play (src/modes.ts). Seen in the browser: Hard (slime 158 health, hits for 37),
      Creative (flat dirt within 20 tiles, pit past it, no Core / boss / creatures, new characters wear an Orb
      Lantern), deaths: standard keeps the first 10 slots and worn gear, hardcore loses its bag and its save file,
      casual keeps everything; helm / chest / pants lose 15% durability (not hardcore). Tests: tests/modes.test.ts.
- [x] Creative item browser and options panel (CraftingSelector*, CreativeModeOptionsUI; categories in src/creativeData.ts
      from tools/extract-creative.cjs: 13 tabs, 99 smaller tabs, 1962 of 1965 objects). Seen in the browser: tabs, wheel,
      rarity borders, click gives 1, shift-click 10 of a stackable item, hide / show. God mode: no damage, walls and enemies
      in one hit, no drops, nothing used up when placing, walks through walls. Pause: enemies stand still.
      Creatures are placed with right click. Tests: tests/creative.test.ts.
- [ ] Creative, open: some listed objects can be held but not placed or used here yet; of the 78 creatures, 63, the shrooman and the seven
      merchants can be placed (one of each merchant [approximation]); the Nilipede, the clay worm, the Searpent, the mounts, the Sulfur Worm and the Electro-Pest too (both seen fighting on 2026-12-27; the pest shines for a moment while it leaps, not seen yet); the Colossal Amoeba too (src/amoeba.ts). Pause stops enemies, respawns and crops, not furnaces or electricity. Lists move
      a whole row at a time (the game scrolls smoothly). Shift as the x10 key is inferred.
- [ ] Modes, open (Hard's boss loot and Casual's numbers are seen now): ordinary enemies' damage scaling is
      inferred (their converters aren't decompiled).
      Hardcore's way back to the menu (any key) is our own.
- [x] Menus: the tab bar's spacing (5.375) [data], the title's dust, the streaks round the Core and its moving picture (src/titleDust.ts) [data], the legal text
      raised so both lines show [approximation]. The title's glow is switched off in the game's scene. Editing a character after creation is gone (the game has none).
- [ ] The popup's own layout isn't in the export (a menu-border box is used).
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
- [x] Crafting windows laid out like the game [decompiled: SimpleCraftingUIContainer, RecipesUI; data: Main Manager >
      SimpleCraftingUIContainer]: one window per 6 recipes (3 x 2 slots, 1.42 apart, from the top left), windows 5 apart
      centred at x -4.625 (beside the character window), background 4.6875 x 3.25 at y 1.8125, title 1.817 above. Was a
      single 3-wide list placed from footage. Seen in a snapshot.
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
      material", component not looked up); reinforced items get the game's 15% bonus now (see Reinforced gear); the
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
- [x] Particle effects ("puffs"): `tools/extract-particles.cjs` reads every PuffID prefab in Resources/puffs (450)
      into `src/particlesData.json` (loaded on first use), and `src/particles.ts` plays them like Unity's
      ParticleSystem: main module, emission (rate, bursts), shapes (sphere, hemisphere, cone, box, circle, edge,
      rectangle), velocity / force / limit velocity, colour / size / rotation over lifetime, texture sheets
      (grid and sprite mode), world collision (the floor and walls one unit tall). The game's
      EffectsManager.PlayPuff [decompiled] is Emit(count), or Play() for puffs with child systems.
      Seen in the browser: a broken dirt wall plays its TileEffectAuthoring.destroyPuffs (DirtBlockDust x4,
      DirtBlockDebrisBox x75: chips fly up to about 1 tile, bounce, gone in about 1.5 s); crates play
      WoodDebris / DirtBlockDebris / SmallDirtSmoke per variation [decompiled: WoodenDestructible]; props play their
      EntityMonoBehaviour particlesToSpawn on death (338 objects, e.g. caveling pots: PotDebris, StoneBlockDebris,
      StoneBlockDust); bombs play Explosion_Medium, stun grenades Explosion_Stun [data: Explosion.prefab
      explosionProperties]. The old hand-made explosion puffs and decal are gone (the puff has its own decal).
- [x] Particle gaps (done: sub-emitters, noise and the explosion's circle, src/particles.ts; the circle seen): trails, orbital / radial velocity and rate over distance are played too; mesh particles are drawn as discs; particles are lit like
      sprites and hidden below the floor [approximations]. [guess]: limit-velocity dampen per 1/30 s, a
      sprite-mode particle is its sprite's own size times the particle size (the explosion decal then comes out
      4 tiles across, matching the bomb's radius 2), the material tint counts double. Emissive / additive / glow
      shaders are drawn after the light map (they glow in the dark), the rest is lit.
- [x] More puffs hooked up (each played in the browser, all gone within 4 s): clay pots, bushes, tall grass, hive
      growth, bones [decompiled: their own classes' OnDeath / death trigger]; objects' OnTakeDamage particles when hit;
      Sparks x5 when the pickaxe is too weak; dug ground's Ground*BlockEntity puffs; the hoe's DigGround (DirtBlockDebris
      x5, DirtBlockDust x12) and DigDugUpGround (DirtBlockDust x3); larva death SmallPurplePuff x30; slime deaths
      SlimeBlobDeathOrange / Red x25; extracted creatures' particlesToSpawn on death and damage.
- [x] SpriteTempEffect sprite animations [data: AnimationClip/SpriteTempEffect_*.anim, extracted with the puffs]: HitEffect on
      the player and enemies when hurt (mirrored at random, larva 0.8), ExploDisc on enemy death (0.5, larva 0.25, 2/15 s),
      BloodImpact on hive growth; footsteps [decompiled: PlayerController.StepVFX]: the ground's Dirt/Clay/StoneFootstep x6 and a
      Footstep print (2 px, fades over 1 s); walking into tall grass / bushes: grassImpact, SmallDirtSmoke x4/x2, LeafDebris x10/x5.
      [guess]: an entity's centre is 0.5 up; clip keys are blended linearly.
- [x] Plants shake when walked into [data: TransformAnimation/plantShakeR / L; decompiled: PlayShakeAnim(player, sprite, 2)]:
      turned about the sprite's pivot (up to 20 degrees) with a squash, settling in about 1.2 s; R or L by the side you came from.
      Checked on a stand-in sprite (no grass near the test spawn).
- [x] More effects [decompiled: EffectEventExtensions, PlayerController.StepVFX, SlimeBoss]: eating / drinking puffs
      (mushroom, heart berry, potions have their own), placing (shoop + dirt dust, 3 for an object, 6 for a block),
      footsteps by the ground's tileset (grass / moss, larva hive blood, sand, beach, oasis, clay, stone, wood,
      orange slime with its splat), Glurch's landing burst (the Explosion particles in its prefab) and
      SlimeBossImpact sound, its death explosion and slime burst.
- [x] Camera shake from the game's curves [decompiled: CameraManager; data: defaultShakeCurveX / Y]: Glurch's landing
      (0.2 s, 4 x (1 - d/50) tiles), its death (0.5 s, 3), explosions (0.1 s, 1). The old constant jitter near Glurch is gone.
- [x] Hit tiles wobble [decompiled: EffectsManager.WobbleSequence; data: wobbleCurve]: walls and dug ground squash to
      about 70% and spring back in 0.2 s (half as much on a too-weak hit). The tile shader isn't in the export, so
      drawing it as a squash of the tile's sprite is a guess (the wall's side face doesn't move).
- [x] Slime footsteps by slime type (acid, poison, slippery, oil) from a room's own slime layer; the oil splat clip
      (named FootstepOil, not its id's name) is now extracted.
- [ ] Effects left: Glurch's death particles' height is a guess.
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
      Delay circuits step once a second [decompiled: _delayCircuitClockTicks; were 20 times a second]; open gates fade instead of animating [approximation]; lamps don't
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
      Their chrysalis and slime draw with their tileset's sheets. [slime variants and butterflies use their own sheets, swapped in by name: our mapping; poison slime doesn't
      poison yet]
- [x] Later biomes look: wall fronts, cliffs, floor clutter and cracks from each biome's master template
      [our mapping by name, NAT_MASTER; guess for Meadow / Obsidian / Excavation*]; roots and shore foam per tileset.
- [x] The game's pixel grid: it draws the world 480 x 270 and blows it up [data, decompiled: PugCamera; measured: in its own 1920 wide screenshots the
      colours change on every 4th column], so bent and slanted wall edges and the light go in steps of its pixels. Ours drew them as fine as the
      screen, which made the walls look smooth. The last step (litFilter in game.ts) now takes one colour a game pixel. Measured in the browser at 4x:
      every change is on one column in 4. Glows and things that shine by themselves are added after it and are not on the grid.
- [x] Water at Christmas has its own material [data: Dirt.asset seasonalOverrideMaterial -> ChristmasWater.mat; disassembled: the
      USE_TILESHEET_FOAM_COLOR variant]: the shore is ice in the sheet's own colours (it was painted flat white), the bed tinted blue near the
      shore. Seen in a pool and a Wilderness pond. [approximation: the tint is multiplied in screen colours]
- [x] The camera glides after you, a tenth of the way every 50th of a second [decompiled: CameraManager.FixedUpdate; data: Main Manager prefab]. Seen: one
      tile behind at a run, back within a second; a jump of over 50 tiles is at once.
- [x] Things in the water: kelp and lilies grow in the Wilderness's water by the game's rules, coral, lava rocks and geysers come with rooms [data:
      EnvironmentSpawnObjectsTable, canBePlacedOnWater / Lava / Pit]. Seen: a pond with both; a lily placed (not on land, not twice), lifted, kept
      through a reload; a lava rock refused on water. Not seen: placing on lava and pits, coral placed.
- [x] Shovels work 1 to 3 tiles wide and hoes 1 to 5, R makes it smaller [data: *ShovelEntity, *HoeEntity prefabTileSize]; a shovel lifts pots, crates,
      crystals and water plants whole [data: DiggableAuthoring; decompiled: ShovelSlot.Dig, HoeSlot.Dig]. Seen: 9 holes and 1, one tile after R, a crate
      and a pot as items, a hoe tilling 19 free tiles of its 25 and flattening them again. Not seen: crystals lifted, ripe plants picked over the square.
- [x] Water: src/water.ts, from the installed game's own shaders (read, then written anew) and each water's material: the bank fades out
      3 tiles down, light bent by the waves, foam in three steps, and waves on the graphics card that splashes, floats, shoals and
      explosions stir. Colours for dirt, hive, mold, sea, crystal and passage water. Seen: dirt and sea water, a bridge over it, a blast's
      ring; about 1 ms a frame. Then put right against the game's own screenshots: the light flecks are small and faint (their
      picture was read in the wrong brightness), 30 steps a second (was 50), the shore's foam wobbles faster, boats leave spreading foam
      trails, and what stands by the water is mirrored in it. Seen: trails, foam on the banks, boat and rider mirrored.
      [approximation] no walls in the mirror and the bed doesn't bend; hive, mold and sea water poured from buckets looked at (sea foam and crystal water glow in the dark now); walking
      or placing things beside water doesn't stir it. Not seen: hive, mold and passage water. The glowing waters (crystal, lava) light their banks now;
      crystal water seen by its statue room, its brightness set by a screenshot of the game [approximation: a quarter of its shine, else it burns out here].
- [x] Water's colours and glow, put right against the Steam page's screenshots: the materials' colours are screen colours that Unity turns into linear
      ones, only the [HDR] glows are linear (ours used all of them as linear, so water was teal and foam pale). The sea's foam is a deep blue line that lights
      its banks: foam colour x 0.504 x 8.37 [data: SeaWater.mat; disassembled: CoreKeeper_Water's indirect pass]. What shines by itself is a value for every
      tile in the light map now (pugLighting.ts tileGlow), no longer at most 64 patches. Seen: harbour town, open coast, five test pools. [approximation: the
      foam lights as a tenth of a tile for each side of shore]
- [x] Lava is drawn as the game does it [disassembled: Amplify_Lava; data: LavaAmplify.mat]: lava.png and lava2.png carried about by two noises, shining 2.5 times,
      cooling to red crust along the shore (AbstractOverlay1.png). Seen: a lava lake, the same colours as the Steam page's picture. The three pictures are optional:
      without them the older look stays. [approximation: the crust's light is fixed; the light on its banks is a quarter of the material's]
- [x] A room's water keeps its own kind (it took the land's, so 21 of 155 rooms had the wrong water: lava lakes, mold and hive pools and most of the harbour
      town were dirt water). Seen: the lava lake, mold oasis and harbour.
- [x] Later biomes' environment objects (73 props: trees, bushes, tall grass, kelp, coral, desert rocks, crystals,
      ore boulders, digging spots...) [data: extract-props]. Fixed: the spawn table's biome is the game's Biome
      enum (Nature 5), not ours (4), so before this only the first three biomes got their objects. Tiles are
      16-bit now (old saves load), later-biome wall tiles moved to 4000+.
- [x] Later ores in walls: gold, scarlet, octarine, galaxite, pandorium, relucite [data: ore tilesets 2/8/10/26/55/71];
      drawn from their biome's master sheet, one ore dropped per wall [approximation: loot amounts not read;
      gold art and 55 = Pandorium are guesses].
- [x] Melody murals in their rooms (Dirt / Clay / Stone / Nature / Desert): the extractor's duplicate-sprite filter merged the
      mural's panels (different rectangles of one atlas); now the four stone panels are drawn [decompiled: MelodyListenerMural:
      closed murals hide the glow layers]. Seen in MelodyMuralSceneDirt at (87, 7).
- [x] Melody murals show their melody [decompiled: MelodyListenerMural.InitializeNotes, AffectObjectWhenMelodyPlayedSystem]:
      an unlit orb and a note per note, the note's height from its pitch; the melody picked from the mural's list by
      its position as the game does.
- [x] Melody murals open when their melody is played on an instrument. Seen: orbs light one by one, a wrong note starts over, the whole
      tune by keys slides the halves apart over 3.4 s; closed it can't be broken, open it breaks. Not checked: open after a reload, the hum.
- [x] More things stir the water [data: WaterSimAffector; decompiled: AddImpulse calls]: splash puffs, bridges (laid, hit, broken), a boat
      put down or ridden, ground dug, hit or placed beside it. Seen: a bridge laid, a boat put down and ridden, puffs on water (none on
      land), shaking ground. Not seen: a bridge hit or broken, ground placed. A moving boat pushes the way it moved x 100 x the step [disassembled: Hidden/WaterSim]. Open: worms and other creatures in water, particles falling in it, big objects placed on it.
- [x] Room floors and bridges (tile 64 / 65) in every building tileset the rooms use (wood, stone, red, purple,
      brown, white, black, grey) with each tileset's own floor / bridge sheet, and dug-up ground (49). Laid when a chunk
      is first made and saved, so a floor you take up stays gone. Seen: the cart room's wood bridges over its lake and
      DirtRuins7's stone floor and dug patches.
- [x] Stone-brick walls (BaseBuildingStone, WallDecorativeStoneBlockEntity: 300 health, reduction 55) with
      tileset_BaseBuildingStone_wall + decoration2. DirtRuins7's pillars now look like the official Steam screenshot
      of the same ruin (they were dirt before).
- [x] Pits are holes (were water). (Stalagmites were left out here as "out of sight"; that was wrong, see "What stands in the pits")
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
- [x] Turf, sand and the other walls have their own art (NAT_ARTS, from the master sheets; explosive walls too).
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
      matching if the file is missing. Ground cliff into water (layer 9): its 16x64 strips run 3 tiles down
      from the bank under the water. Not yet:
      bigRoot shadow (47/57), the tall roof extrusion (5).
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
      in) damages them; pickaxes doing nothing is right. A drill's damage-loot is in (see Drills).
- [x] Wall grass (rule 5542, drawn on wall faces from the master sheet's wall-grass cells) and fireflies (rule 3500,
      swarms of glowing specks over the floor) are placed by the ported rules. Fireflies seen in snapshots; wall
      grass hasn't been picked out in a snapshot yet. The
      firefly drift and speck count are [GUESS]; their real effect prefab isn't ported.
- [x] Fungal growth, moss and the cavelings' moss [data: tile type 134 in tilesets 1, 6, 8, 11, 13, 24, 26, 71, 74, 75: health 2, no loot]: in rooms
      too, not only the caveling territories, and one swing breaks them. Seen: a mushroom farm's beds, caveling moss, breaking it. (Digging spots
      are in: placed by the generator, drawn per zone, dug with a shovel for loot table 50.)
- [x] What special ground slime does [decompiled: EnvironmentalConditionsSystem, Walk.UpdateState]: acid 12 a second, poison 15 s with healing at a
      quarter, slippery slime slides you and doesn't slow, oil slows 30%. Rooms' own acid / poison / slippery slime is drawn in its colour. Seen: 12 a
      second, 2.5 healed instead of 10, 11 px of sliding after letting go. Slippery ground for enemies is in too. Not in: mana gained while poisoned,
      lava slime's fire. [guess: armor doesn't help against acid]
- [x] Pushes only where the game has them [decompiled: PlayerController 7343, UpdateHealthFromBufferSystem 293, JumpAttackStateSystem; data: pushback
      fields]: a plain hit or shot no longer pushes an enemy or interrupts its attack; the Heavy swings talent, bombs (2) and pets' hits (interrupt
      only) do. A slime's jump pushes you 1.3 and itself back 0.8, a mushroom's charge 1.3, a brute's 1.5; bites and shots don't push you. Seen: no push on
      a plain hit, 1.8 tiles on a knockback. Not seen: the talent's 3% a point in play. (A push of 1 is exactly a tile in 0.1 s, fast at first: see src/push.ts [decompiled: PushbackSystem].)
- [x] Farming [decompiled: HoeSlot, WaterCanSlot, PlacementHandlerSeeder, PlantsGrowingSystem, WateredGroundSystem]:
      right click with a hoe digs up bare ground, flattens dug-up ground (destroying what grows there) and harvests
      ripe plants and mushrooms, every 0.4 s. The water can (100 water, 5 a use, refilled from water) turns dug-up
      ground into watered ground for 600 s. Seeds go only on dug-up ground. Crops grow only on watered ground: seed
      120 s, then the plant's two stages of 240 s each, then ripe. Dug-up / watered ground uses tileset_main layers
      16 / 17 and each biome's own tileset_*_dugUpGround / _wateredGround sheet; crops use plant_*_stage1-3
      recolored by their gradient maps. Checked in snapshots and through a save + reload.
- [ ] Farming: (resolved: an unripe crop is the seed's own entity, so it gives back its seed) the seed is drawn with the plant's
      stage1 sprite. FIXED: a planted seed is drawn from Seed.prefab with its own SpriteAsset (seedHeartBerry /
      seedGlowTulip / seedBombPepper, pivot 0.5, 0.571, 1/16 up), using the _watered variant on watered ground
      [decompiled: Seed.cs]. Seen in a snapshot. (Golden plants are in: RARE_CROP.)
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
      [data]. Drills mine them (see Drills).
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
      3 s charge, stunned 0.8 s) [data: CREATURE_EXTRA]; cocoon spawns 3-9 larvae (when you come near, see The search through the game's files) [data];
      acid larva explodes within 1 tile (radius 2, 64 damage) [data]; spike trap hits for 36 x 0.3 [data];
      mushroom brute starts its charge within 6 tiles [guess].
      Clay worm: head with 11 trailing pieces, 0.55 tile apart [guess on the gap], sprites turned in 18 degree steps.
      Checked in the browser: placement over the map, colours, cavelings hurting you, worm pieces, cow / goat heads.
- [x] Winglings spawn on chrysalis like larvae [data: environment rule chance 0.03 (pc), 0.15 a tile, 1 a respawn,
      6 tiles]. Not seen spawning yet in the browser (the chance is low).
- [x] Fish shoals on water: the water tile now keeps its own tileset, so the rule's tileset filter matches
      [data: FishShoal tileType 126]; drawn with the game's own particles, one set for each kind of water. Blue fireflies [data: 3501] use the firefly drawing in teal [guess on colours].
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
      - Explosives [decompiled: ExplosionDamageSystem]: placed bombs burn 4 s; grenades are thrown as the game does (see GRENADE in config.ts):
        hold to wind up (1 s, up to 3.5x speed), 5 tiles/s times the 16-step speed curve, 1.25 s of flight with three hops
        (verticalCurve x 0.625), up to 4 wall bounces, exploding at the end or on touching an enemy; cooldown 1.5 s.
        Checked: unwound, 3.2 tiles (curve: 3.35), peak 0.51 tiles. In the
        radius, every creature takes the damage (you too), every tile takes the mining damage, and bare floor becomes
        dug-up ground. Checked: a bomb broke the walls in radius 2 and left dug ground.
- [ ] Gaps in the above: (dish names resolved: "{adjective of 2nd} {noun of 1st} {dish}", e.g. Hearty Berry Salad,
      from PlayerController.GetObjectName and I2Languages). Done since: dish icons take their
      ingredients' colours (DISH_COLORS, FOOD_COLORS), the seeker bomb chases (seen: hit after 0.32 s), stun 2 s
      confirmed (Constants.kStunDuration), the wind-up bar, the plain grenade.
      The old amulet and ear plate sell to merchants like anything else. The sledge, musket and slingshot recipes need stations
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
- [x] Left in the above (resolved: doors open with use / E, not by distance; spike cooldown 1.25 s; fence heights from
      _BuildMeshSingle (top 0.625, front 0..1); lantern colour combined like CombineLightSources; the bow's own arrow
      sprite; door collision key bug fixed; placed ground now stored per tile (saved): a filled hole shows the ground
      you put in and gives that item back when dug, seen with dirt placed in a later biome; a filled hole now has a
      blended edge against the zone's own ground, groundKindAt, seen).
- [ ] Still to check: (fence now seen as rails between posts, joining, at the decompiled heights); holes look brownish because of the
      cliff strip; the dig spot's loot was picked up before it could be counted.
- [x] Reinforced gear gives 15% more (at least 1) [decompiled: WeaponDamageCD, SummarizeConditionsSystem]. Seen: iron sword 132 -> 156 on average over 8 hits each, wood helm 3 -> 4 armor,
      5 -> 6 health, max health 111.
- [x] Salvage and trash can bursts: 10 dust puffs, 20 bits [data: SalvageButton / TrashCanUI particles]. Seen both. Reinforcing takes copper
      bars first, bronze gear double [data]: seen, 2 bars for a bronze helm and 2 for a copper one. Not yet: trash hover flash.
- [x] Skills [decompiled: SkillExtensions; AddCombatSkill..., OnHarvest, UpdateHealthFromBufferSystem, InventorySlotUI]: range, magic, vitality,
      gardening and cooking besides mining, melee and fishing, each with its bonus. Seen: bow 1.75 a hit, staff 2.5, sword 1, a larva kill 176
      vitality, a harvest 1, a dish 1; at cooking 100, 45 extra of 200. Skill window behind the star tab [data: SkillsWindow]; all 12 are in.
      Open: the extra plant is one more crop [approximation]; the bar's colours.
- [x] Summoning (src/minions.ts) [data: Bat/MinionPickaxe/MinionFireMite, Tome*, *Scepter prefabs; decompiled: MinionExtensions, SummoningWeaponSlot,
      MinionSummonAndDismissSystem]: the Dark, Breach and Ashes tomes call a bat, a digging pickaxe and a fire mite; right click one, hold to
      fill up or send away, left click to command. Each keeps back mana. Seen: a bat 33-36 a shot, the mite 56 and 31 burn, the pickaxe through a
      wall in 4 hits, another kind taking the first one's place, the counter and shorter mana bar, tome wear, points for each hit, the talents' numbers.
      A scepter's curse: 49 instead of 35. Also seen: scepters fired by hand (10 mana, 31-33), holding the button fills and sends away.
      Open: sounds, the call puff and how they spread around you are guesses; not seen: minions on a boss. The four later tomes: see the later gear, at the end.
- [x] Explosions skill [decompiled: ExplosiveSystem]: a point for each blast that hits something, 1% damage a level, its 8 talents. Seen: a point, the
      fire left behind (24 a hit, 22 burn). Also seen: dropped materials, cheaper casts, stronger swings after. Not seen: free bombs.
      [guess: how often the fire hurts; the plain grenade's and seeker bomb's level]
- [x] Skill talents [data: SkillTalentsTable, SkillTalentTreeUI, I2Languages; decompiled: SkillTalentUIElement, EntityUtility.CalculateDamage,
      PlayerController, ConditionUIExtensions and others]: click a skill for its 8 talents, a point every 5 levels and 5 more at 100, up to 5
      each, one above must be full first, reset for 200 coins, saved with the character (tools/extract-talents.cjs -> src/talentsData.ts).
      Seen: locked ones refuse, lines light up, points survive a reload, over-spent ones come back; ore 227 from 200 walls at 15%, +2
      durability a wall, +20% speed; hit and shot stacks 200, same target 150, slow 40%, stun, crits after shots; +32 health at 105 levels,
      1.3 health a second under half; berry 9 -> 11, dish 19 -> 29 food and 20 -> 26 s; healing potion's slow heal.
      Also seen: magic damage after a crit, poison landing, a seed from every harvest at 100%, 1 food a harvest, the reset taking 200 coins.
      Also seen: boss damage 133 -> 160, boss hits 50 -> 43, cheat death about 1 in 10, 133 -> 166 on poisoned targets, the barrier talents.
      Also seen (switched on by script): golden plants, 40 rare extra dishes from 200, explosion damage 287 -> 510+, mana back from crits.
      Rarer fish: no common ones left at 100% (1007 of 1500 without it). Not in (the tooltip says so): nothing any more (snare plants hold you now, and gear shortens that).
      [approximation: remaining-mana damage counts when you cast; explosion damage only on creatures; an extra ore is one more]
- [x] Running and crafting [decompiled: Walk, HungerAndRunningSystem, InventoryUtility, CraftingUIBase, ChangeDurabilitySystem, AuraConditionsSystem]:
      a point for each tile walked, and for each ingredient with a price in what you craft (2 if none); 15 of their 16 talents. Seen: +10% speed
      and +15% damage after 3 s of running, 25% less food, 25% dodge after standing 3 s, +20% speed after a dodge, enemies near you 3 -> 2.4 tiles/s,
      armor 22 -> 25 at +50% speed and 22 -> 29 at low health, extra walls, bridges and potions, wires 9 -> 24, half the rings polished, anvil 8 -> 6 bars,
      repair 6 -> 4 scrap, tools and armor sometimes not wearing. Food no longer changes your speed, as in the current game.
- [x] Thorns and the magic barrier [decompiled: AttackPlayerSystem, EntityUtility, MagicBarrierSystem, ManaSystem, PlayerDamageAbsorbed; data:
      barrier_bar_border], from rings, necklaces, bags, food and talents. Seen: 22 back a bite, none for a hit that isn't melee, it can kill
      and hits bosses; the barrier takes hits first, refills a tenth a second after 6 s; border on the health bar and (9/30) beside it.
      A hit on the barrier flashes you cyan with its own sound; the health bar flashes white at any hit (both 0.15 s; seen). Not known: whether what you wear on your back flashes too (here it doesn't).
- [x] Panels turned see-through when something half see-through was drawn before them (Pixi keeps the last fill's opacity). Fixed in font.ts and for the HUD.
- [ ] More enemies, bosses.

## 5. Keep working
- [x] New required files (LootTableBank.asset, ObjectID.json, fonts) added to REQUIRED_FILES; title art is optional.
- [x] Saves: new characters/worlds save and reload (autoplay reloads kept the mined walls and the character).
- [ ] Old-save conversion: the conversion code wasn't changed (item ids and save shape are the same; skill XP
      is re-read with the new curve), but it wasn't re-tested with a pre-character-split save.
- [ ] Players must pick their folder again once (new required files). Dev testing uses `?devassets` instead.
- [x] (nothing known is missing; what is left are the approximations and guesses noted above) Try to get everything up to the wall in game so the whole beginning part of it all the items bosses ect
      - [x] Played with a new character from the start to the wall: wood, copper, workbenches, furnace, Glurch (31 s with a copper sword), his
        statue, Ghorm (iron sword), the Hive Mother and Malugaz (their health cut near the end), the Core's lines, the wall down in 10 s and still
        down after a reload. Shortcuts: jumped to the bosses, and was given the swords, two crystals and Malugaz's idol. Fixed on the way:
      - [x] Second time through, by script, for the steps skipped before. Seen: hoe, plant, water, grow, harvest with the hoe (seeds back),
        cooking pot; walked to the clay caves, tin at 1.3-1.5 s a block, copper pickaxe worn out after 400 hits, tin bars, tin workbench,
        pickaxe, anvil, sword, bronze armour; iron at 1.7-2.5 s a block (ore in walls 1.4% stone, 2.1% clay, 1.5% dirt), 17 s a bar;
        electronics table -> generator -> powered table saw -> planks (10 s) -> iron workbench, anvil, sword, armour, shield. The saw needs
        power, all of it made of copper. Shortcuts: given the copper gear, 60 tin bars, 120 iron bars, 12 gold bars, some fiber and
        puddings, jumped back to a grave and to the iron.
        King Slime with iron gear: about 350 damage a second, so ~70 s, one iron sword (350 uses) is just enough. The script couldn't
        beat him unaided (royal slimes hit 60-74); all his and their numbers match the prefabs. Its health was topped up and the last
        stretch forced; chest with all six items seen. The crown idol was given (1 in 430 slimes drop it).
        Every death on the way was looked at: spearmen 54, Caveling 102, Ghorm 86 on his ring, all the prefabs' numbers. One death beside
        the Core wasn't explained and didn't happen again in over 4 game minutes on the same spot.
        Fixed: sorting the bag repaired worn gear (it forgot the wear); Shift-click on gear now swaps with what you wear, rings
        take the free finger first [decompiled: UIManager.AttemptToEquipItem]. Seen: both.
        [approximation: the ore being smelted leaves the slot as it starts; in the game it stays until its bar is done]
      - [x] Off-hand (src/offhand.ts, tests/offhand.test.ts): shields block and parry, dash, blink, hook. Seen: block 45 -> 14 and a wear of 1,
        parry 0, dash 1.87 tiles, blink 4.2 stopping at walls, hook 5.3. [guess: the blink's sound] Not heard: its sounds.
      - [x] Being on fire: burns after 1 s, then every 2 s; burn resistance keeps it off. Seen. Also from a shaman's shot (13). Not seen: from Malugaz.
      - [x] Seasons, the seasonal merchant (moves in to a room with a wall calendar; tabs for all six seasons), presents, snowballs,
        seasonal costumes and drops [data, tools/extract-season.cjs]. Seen: Christmas and Halloween (`?season=Halloween`, dev only).
      - [x] Seasons, the rest. Seen: the merchant's Easter, Valentine, Anniversary and Lunar looks; the Easter workbench's window; Easter eggs
        from slimes (9 of 60) and crates (4 of 60); the Core, its roots and the three statues in snow at Christmas; a snowball hits,
        Easter's daisy floor and Valentine's petals. Not listened to: its sounds. The season can be picked in Settings.
      - [x] Cupid Bow, Blowpipe and Quill Rifle shoot (they did nothing before); their shot sounds are a guess. Charm: 20 s on your
        side, not bosses [decompiled: EntityUtility]. Seen: charmed larva, slime, shrooman, Caveling and shaman hurt another enemy and
        not you, and a larva turned back on you after. Other enemies fight back at it (seen with two Cavelings).
      - [x] Boat speed from gear: 5.49 to 6.09 tiles/s with a Coral Amulet (11%). Walking into a bed gets you into it and claims it.
      - [ ] Gear effects: shorter snares are in (snare plants); a mold tentacle's shot stuns you (seen). Red eyes, ghost and snow from
        the candies are seen, and the poison shield poisons what hits it.
      - [x] A Caveling also hits you at 20 frames a second (seen at 50 ms steps; the earlier note that it can't was wrong).
      - [x] World modes, seen: Hard: Caveling 765 health, hits 214-220, boss loot 9 rolls for 6; Casual: 255 health, hits 51-52.
      - [x] The low caveling walls (5708) can be walked through, as their data says (no collider).
        - A second tool, weapon or armour piece can be crafted (an old "only one" rule stopped it).
        - Slime Sword was hidden under the Ghorm scanner in Glurch's statue; now third (tests/recipes.test.ts checks every station).
        - Rations, sweets and drinks can be eaten (EAT_ROWS), with their side effects. Seen: cake +27 and basket +50 lasting health (once
          each, still there after a reload), AFDrink4's slow, shark head near water, kelp's double fish, burn resistance. The rest not seen.
          [approximation: a potion's bonus replaces the same bonus from food]
        - Glow from worn, held and eaten things adds up, each in its own colour. Seen: glow tulip.
        - Stations use what's in chests within 10 tiles, your own things first [approximation: repairs measure from you].
        - Crafted things go onto the cursor; Ctrl makes up to 10, and puts 10 ore in the furnace. The tooltip lists each material with
          how many you have, and how many are in chests.
        - E uses what you aim at [disassembled: Interaction.dll FindClosestValidInteractableJob; approximation: reach 1.6, doors 1.3]. Seen: door, pot,
          salvage station, bed, anvil, tin workbench, dresser, glass smelter, carpenter's table, chest.
        - The hand icon lights up at the Core and the Great Wall (seen), and at merchants (seen).
        - The page is black while loading, and the Christmas logo shows in season (seen).
      - Checked and already right: a boss's loot falls on the ground when something stands where its chest goes [decompiled: DropBossChestJob]; a
        grave is left even with an empty bag [decompiled: SpawnGraveForDeadPlayerSystem]; a mushroom's charge hits once.
      - [x] Bosses (src/bosses.ts): Ghorm, the Hive Mother and Malugaz at their places, with fights, chests, statues, crystals and recall idols
        (Ghorm's crafted by a real click). Seen: all three fights, the Hive Mother's acid in flight, its puddles. One small light per Malugaz fire.
      - [x] King Slime (called at Glurch's place with the crown idol), its royal slimes, chest and prince egg [data: KingSlimeBoss prefabs; decompiled:
        KingSlime states]. Seen: called, 24188 health, leaps, 12 blobs, red under 30%, dead after 2 s, all six chest items; royal slimes leap for
        53-64 and vanish after 60 s. [approximation: Glurch's music, its own isn't in the export; guess: 2 s death, blobs' spread]
      - [x] Scrapzooka, Stone Mortar, Corrosion Staff, Hand Drill, Stoneskin potion (+58 armor), the warlock pet (one more minion). Seen: all, with their
        numbers. [approximation: the acid beam's look and colours, how high the mortar throws, that the warlock flies]
      - [x] The Core speaks, takes the three crystals and lowers the Great Wall: once it has spoken, E at the wall makes it sink over 10 s (seen).
      - [x] Merchants (src/merchants.ts) with rooms, stock, buying and selling. The fishing merchant works too, but only Azeos (past the wall) drops their Pile of Chum [data: BirdBossEntity]. Ancient coins come only from selling.
      - [x] The game's own music by place and boss. The Grubzooka's piercing shot with its sounds.
      - [x] The Great Wall stands two tiles high with its real front (runes, gems) and top pieces, and sinks two tiles (seen, also its glowing rim).
        [approximation: light falls on it as on a wall one tile high; the game sinks it 4 tiles, the last 2 underground]
      - [x] The three statues by the Core are solid, with the game's boxes: body and two feet, room between them to use it (seen from all sides).
      - [x] (food, coin and key icons beside the name: seen) The hover window (src/hover.ts, hoverData.ts from tools/extract-hover.cjs): the game's names, order, colours and wording; descriptions come from
        the player's own I2Languages.asset. All 2021 items checked by script, about 7 looked at. Whoever picked their folder before this must pick it
        again to get descriptions. [guess: which things say "Requires electricity"]. Not in: the small icons beside the name.
        Comparing with upgraded gear is in the Upgrade Station's own window [decompiled: UpgradeForgeUI].
      - [x] Creatures no longer walk through furniture, crates, pots and roots [data: PhysicsShapes meet category 4]; one you put something on is pushed out
        (seen: larva, slime). The low caveling walls (5708) are not solid [data: response 254], not looked at. 827 objects' solidity compared with the export.
      - In worlds made before this the boss places move and a Great Wall now stands there.
      - [x] What gear and food do besides the main stats (~50 effects from gearData GEN_CONDS: healing, burning, slowing, harvest, pickup range,
        poison / acid resistance, minions, pets...). Seen: +6 health a hit, heart berry necklace, singed armour, larva helm's -52 speed, carapace
        set's explosives, flame necklace, trenchcoat's pickup range, food buffs. Also seen: pets' extra damage (11 -> 22 at +100%), stun, consume burning. Not seen: the new
        tooltip lines on screen. No effect on purpose: immunity to burning / mold, blocking, soul powers, thunder, curses, rarer fish (mostly past the wall).
        Checked by script: before the wall, everything you can hold or craft now does something, except SmallIndustrialTable (no art).
        The lit floor (Octarine) is past it.
      - [x] Worn helmets, chest pieces and trousers show on you, 240 of them (tools/extract-looks.cjs) [decompiled: PlayerController.
        RefreshCustomization]. Seen: wood, copper, bronze, larva, farmer + cape, octarine, front / side / back. No picture found by name:
        wedding flower crown, make-a-wish hat.
      - [x] Furniture that holds things (tools/extract-holders.cjs): tables, pedestals, skeletons, mannequins, pots, planters, aquariums, terrariums,
        pet beds; one thing a slot, only what fits, shown at its spot. Seen: all of those kinds, kept after a reload, a table's window by real
        clicks, a mannequin refusing a torch. [approximation: how fish and critters move, the lights' brightness; guess: no sort buttons]
        (Turned mannequins and tables: see turning.)
      - [x] Critter catcher (a critter for a plant in 480-720 s [data]), signs (typed with E, shown when near), cartography table (E opens the map, seen).
        Seen: all but a catch's full wait (timer set short). [guess: 100 letters on a sign; approximation: no window for it]
      - [x] Dresser (three slots shown instead of your armour, or hidden) and magic mirror (the character screen again). Seen: both, by clicks.
        [approximation: the dresser's window; the mirror's title says Create character, as nothing in the game's code changes it]
      - [x] Painting furniture (tools/extract-paint.cjs): right click with a brush, ~70 kinds, beds, chests, doors and gates too; the paint is lost
        when you pick the piece up. Seen by real clicks: table, stool, pillow, pot, torch, sign, door, chest; kept after a reload. Not in: robot
        arms' own moving parts, the light's colour of a painted lamp, a brush's bigger sizes.
      - [x] Sitting on stools, chairs, thrones and pillows with E or a right click: you can still eat and play, walk 0.15 s or press E to get up
        [decompiled: PlayerState.Sitting; data: SitTransforms]. Seen: stool, pillow, caveling chair from all sides. [approximation: where you get
        off a seat that blocks its whole tile here; its sound; your ground shadow stays]
      - [x] Sleeping in your bed: E or a right click makes it yours and you lie down, eyes shut, under the blanket; heals 2 % of your health a second
        (more with the sleepy hood), any step gets you up after 0.3 s, an enemy within 15 tiles keeps you awake [decompiled: ClaimBedSystem,
        PlayerState.Sleep; data: Bed.prefab, MinerSleepD]. The bed's head, pillow and sheet were missing and are drawn now. All seen.
        [approximation: in the game you walk into the bed instead of pressing E]. The mana after good sleep comes with the pajama set (see armour sets).
      - [x] Turning furniture with R before you put it down (tools/extract-turns.cjs): workbenches, chests, furnace, signs, small furniture, 77 in
        all, with a see-through preview. Seen: wooden workbench, chest, furnace, arrow sign all four ways, kept after a reload. Mannequins too, their clothes turn
        with them (seen). Square turned pieces keep the south view's ground shadow; wide ones have their own (seen).
      - [x] Turning wide furniture: beds, dressers, wide benches, feeding tray, boss chests, big tables. Sideways they take one tile across and two
        deep, as a tile of their own (SIDEWAYS in config.ts). Seen: dresser, music workbench, King Slime chest, feeding tray and bed all four ways, sleeping in
        each, a sideways dresser opened, broken and kept after a reload.
      - [x] Boss chests (all but Glurch's) showed their back; now their front [data: SpriteAssetSkin bossChest<name>]. Seen on King Slime's.
      - [x] Armour sets (tools/extract-sets.cjs, then extract-gear.cjs) [data: SetBonusesTable, 71 sets; decompiled: SummarizeConditionsSystem]: enough
        different pieces of a set give its bonus, shown on each piece. Seen: iron (nothing with 2, armour 34 -> 40 at low health with 3), carapace's
        value, larva (a larva leaves you alone; with one piece it did 86 damage), moss (+1 armour per Gardening level), the pajamas: you doze off on your feet after 3 s and heal (7.7 a second), +50% mana for 30 s; the lines on the cap.
        Scarlet: +3% crits a kill, up to 15, for 8 s (seen).
        Octarine's attack speed at low health, the octopus set by the water, assassin's after a dodge, flame's crits on burning enemies (the first three's numbers seen; of flame only its value, no hit) [guess: how it adds up].
        Moonbell, warrior, soaring and other plain-stat sets come along, not each looked at.
        All the rest are in too, except immunity to mold (nothing infects you); immunity to radiation only shows (nothing here radiates at you). Seen: skull's burning aura (45, not 9 tiles off),
        the commander's radiation (67 at 1, 3 and 5 s), slimes that leave a slime king alone, sulfur's burst, +100% while you burn, a slippery attacker (6 s), oil round your explosions, more health with a pet (158 -> 182), +80% melee while nothing hit you for 5 s, an arrow through one enemy into the next, a 15% kill on what has less health than you, the void set's damage given back after 2 s.
        Tests only: thorns added to hits, longer charm and dash, minions that go off when sent away. [open: the burning aura leaves bosses with their own bodies alone; the kill chance too]
        [approximation: worn pieces are marked in words, the game colours them; pieces held in the hand don't count]
      - [x] Items on the ground and in the hand use the game's small pictures, at their own size (tools/extract-small-icons.cjs) [data: smallIcon;
        decompiled: DroppedItem, PlayerController 3817, RobotArm, CritterCatcher]; they used the bag's bigger ones. Seen on the ground and in the hand
        (wood 14 x 14 -> 11 x 10 pixels); robot arms, catchers, the caught fish, filled buckets and pets use them too, not each looked at.
      - [x] Creatures warn, strike, step, yawn and chat with their own sounds, and flash white just before they strike, each on its own animation
        frame [data: SpriteAsset m_events + eventMask, SpriteObjectAnimationEventEffects, flash curves; decompiled: the same class; tools/
        extract-creatures.cjs `ev` / `events`]: 69 creatures, larvae and slimes. Seen: the flash of a caveling, brute, larva and slime; the sound files
        started for caveling, larva and slime (not listened to). [approximation: the flash is lit like the creature]
      - [x] Glurch squashing down, jumping and getting enraged [decompiled: SlimeBoss.AE_*; data: SlimeBossJump clip] and the mushroom enemy's warning have
        their sounds; so do a brute's slam (with its dust in front), a cocoon hatching (with its puff) and a caveling shaman's hum. Seen: the sound files
        started in real fights; the shaman's own attack wasn't triggered.
      - [x] Wild mushrooms (with a plop), crops, wild plants, ferns, moss plants, reeds shake as you walk through them [decompiled: OnPlayerTriggerEnter].
        Seen: a mushroom and four plants turning, plop and grass rustle started. Not in: their puffs of dirt except the mushroom's.
      - [x] Loot that was missing: a broken dirt / clay / stone wall's Ring of Stone or Ring of Rock (LOOT tables 100-102, never rolled before),
        the Caveling Brute's sure 4 wood, 1 meat from each farm animal [data: *Entity customLoot, lootTableID]. Seen: 2 rings in 2000 dirt walls and 8 in
        2000 stone ones (the game's odds: 1.4 and 6), the wood, the meat of six animals. Every item in the game's 180 loot tables exists here;
        the grenades and tonics still without a use only drop past the wall.
      - [x] What lies on the ground behaves like the game's (src/droppedItem.ts) [data: DroppedItem.prefab; decompiled: DroppedItem, PickUpItemSystem,
        PickUpSystemHelpers, DropLootSystem]: it pops up, floats over its shadow, lies as one stack with its number, waits 0.3 s and then
        speeds up to you; what you mine or dig up comes from any distance (not what a bomb or machine breaks), what you throw only after you've been 1.5
        tiles away. Legendary items have their beam, light and glints. Seen: 1.29 tiles in 0.67 s, mined dirt flying in, numbers, the beam.
        [guess: loot of creatures you strike down is pulled too]. Not heard: the pickup and legendary sounds.
      - [x] Settings (src/prefs.ts, the pages in src/menu.ts) with the game's pages, order, names, steps and defaults [data: the settings prefabs, I2Languages; decompiled: PrefsManager,
        RadicalOptionsMenuOption_*]: Audio, Display, Graphics, Gameplay, UI, Controls. Seen: every page; brightness, bloom, 15-bit, light quality, shadows, ambient occlusion, dynamic
        water, reflections, in-game UI, cursor, crosshair (with a pretend controller), vibration, face mouse, squash bugs, the season (logo, title only), "My character is stuck!", a key
        changed, swapped and put back. Not seen or heard: the five volumes by ear, V-sync off with a frame rate target, fullscreen, Low particles, pet names off, a real controller shaking.
        Fishing now catches a biting fish as you pull; the reeling game is the Legacy fishing minigame setting, off as in the game (seen without it).
        [approximation: middle volume is as loud as before; Ambience moves the hum of machines and things near you; one steady rumble; a clash of keys swaps them, where the
        game asks; a Back line; guess: the 15-bit dither's pattern, the pause between Low particles' bursts]
        Left out: Language (only English names here), Credits, CRT filter and Integer scaling (their shader isn't in the export; ours is always in whole pixels), Ground fog (not ported),
        Streamer mode (does nothing in the game), the gamepad's speaker, trigger effects, RGB lights, and what needs online play. Controls has no controller page yet.
      - [x] The minimap goes away while a bag or station is open [decompiled: MapUI] (seen). The right-click hint shows its mouse symbol again: its
        character had been garbled in game.ts (seen).
      - [x] Breaking a bed that lies sideways gives one bed back and frees both tiles (seen).
      - [x] A bed's ground shadow was half a tile too far east (seen right now). Creatures slide on slippery slime as you do, but not slippery slimes,
        worms, ghosts and bosses [decompiled: AffectedBySlipperyMovementSystem; data: condition 62]. Seen: the same push carries a larva farther there.
      - [x] Wall tops no longer send their corners to the graphics card every frame: 15-24 ms a frame against 22-50 before (busy computer, hidden window).
      - [x] Black slivers in the ground beside wide objects: the ground was only redrawn around the object's first tile. Seen gone.
      - Open: the livestock and station points above. Only past the wall, so not part of this: the go-kart (done since)
        workbench (coral, galaxite) and the laboratory (scarlet).

## 6. Still to do (left over)
- [ ] The beginning, the character and world creation: make the game's beginning just like Core Keeper, then how the
      character is made, the character itself, and world creation. All of it.
      - [x] The opening (src/opening.ts) [data: Intro.unity, TheCore, SpawnEffect and Player prefabs; decompiled: IntroHandler, CutsceneHandler,
        SpawningFromCoreCoroutine, TutorialRunner]: a new character's first world starts with the five story pictures (hold Space to skip),
        then you wake up from the Core (fire, lightning, swirl, flash, "?"), and the five first hints (wood, torch, pick, workbench, smelting)
        with the bag and recipe glowing. Seen: all of it, skipping, no story on the second visit; hints 1-3 (4 and 5 only in tests).
        Not heard: its music and sounds. [guess: the letters' click is menu_select2] The "In-game hints" option is in Settings.
- [ ] Left from the effects / enemy work:
      - Walk across each kind of ground and check its footstep puff. (Seen since: petals give RoseFootstep.) Seen in the browser (walking with D, puff names
        logged): natural ground and placed dirt / clay / stone give Dirt / Clay / StoneFootstep. All 13 puff names exist in
        particlesData. The branch order matches PlayerController.StepVFX. Then walked on generated ground (teleported via
        `__cavekit.groundTs`): grass 13 / 8 / 75 -> Grass, sand 12 / 26 -> Sand, beach 10 -> Beach, hive 6 -> Blood, stone 1
        -> Stone, clay 11 -> Clay. Oasis (66) and sand 71 / 74 walked since: Oasis, Sand, Sand. The five slime grounds walked too: Slime, Acid, Poison, SlipperySlime and OilFootstep, each with its splat. [x] Floors fixed [decompiled: TileTrackerSystem GetTop by TileTypeUtility.SurfacePriority,
        groundSlime above floor]: slime now wins over a floor; floors go by tileset (stone 7 -> Stone, glass 34 / 41-52 ->
        print only, others Dirt); Meadow (35) ground -> Sand. Seen in the browser (puff calls logged): wood DirtFootstep x6,
        stone floor and bridge StoneFootstep x6, glass and red glass only the Footstep print, orange slime on wood
        SlimeFootstep x6 + FootstepSlime 0.25. (Rugs, loose flooring and chrysalis came later, with
        their own steps.)
      - [x] Check the plant shake on real grass and bushes. Seen in the browser on a placed TallGrass / Bush (real
        sprites): grass sways -20.3 / +9.2 / -5.8 deg (the PLANT_SHAKE keys) with squash 1.10 / 0.92, at rest after ~1.2 s;
        SmallDirtSmoke x4 + LeafDebris x10 on grass, x2 + x5 on the bush. No wild grass near the test spawn, so it was placed and then removed.
      - [x] Poison / acid / slippery slime ground is drawn and does its thing, in rooms and territories (see "special ground slime").
      - [x] Wall wobble from the real shader. AssetStudioMod CLI (Downloads\AssetStudioMod) exportRaw / jsonDump of the
        shaders in StreamingAssets\aa\StandaloneWindows64\defaultlocalgroup_assets_all.bundle, the compressedBlob
        LZ4-decoded and the DXBC disassembled with d3dcompiler_47 (D3DDisassemble). Amplify/TopWall's vertex shader: for
        each of the 10 WobbleArray entries, v = (vertex x - x, h, vertex z - z) with h the vertex height (+1 for ground);
        within 1.5 tiles the vertex moves normalize(v) x h x amount (x and up for walls, x and z for ground), the biggest
        one winning; times _ApplicationIsPlaying, faded by _IndirectInput. Ported in game.ts wobbleOffset: wall tops,
        their cracks and the face's top edge move, the foot doesn't, neighbours' shared corners follow; the broken
        wall's spot wobbles too. Before, the "wobble" scaled the roof piece under the wall (hardly visible). Seen: amount
        -0.317 moved every top corner 2.07 px in and 4.14 px down (0.408 / 0.816 x amount x 16), the neighbours' shared
        corners with them, back to rest at 0.2 s; face top edge moved, faces pixel-identical after. Ground still scales
        its cell sprite (the shared corners of the next cells don't move) [approximation].
      - [x] Wall hit / break sounds. Every .wav name in SOUND_FILES failed to load (the export has .ogg), so mining,
        footsteps, pickups and music were silent; all now point at the .ogg files (67 sounds load, was far fewer). Walls
        now use the game's per-wall sfx [data: sfx.json + each wall's TileEffectAuthoring]: dirt "wall" 0.7 / 1.0 at
        pitch 0.9, clay Wall_Clay_dmg_1 0.5 / Wall_Clay_destroy 0.7, stone Wall_Stone_dmg_1 0.6 / Wall_Stone_destroy 1.0
        at 0.8 + wall 0.4; ore walls add oreHit; a too-weak hit is dirtImpact 0.6 at pitch 1.2. Later biomes' walls use
        the set they draw with [our mapping]. Seen loaded in the browser; not listened to.
      - [x] Wall cracks were drawn over the light map, so they glowed in the dark. The game draws them as a tile layer
        with WallCrackAmplify (the WallResource shader, lit, _isWallCrack 1), so they're now in the depth layer just
        over the wall's top and get its light. Seen in the browser (crack mesh at z = wall row + 0.001).
      - [x] Wall break effect limits [decompiled: EffectsManager.PlayDestroyTileEffect]: the break sound and puffs skip a
        tile that had one in the last 1.2 s and anything more than sqrt(200) tiles from the player, and now also play for
        tiles a bomb breaks (the game runs it for every DestroyTile). Seen with play() counted: the same tile broken again
        at once played nothing, bombed stone "stoneBreak wall", a bombed wall 13.1 tiles away played, 15.1 tiles away
        didn't. Not ported: the low particle quality throttle and the wobble at the broken tile (it moves the
        neighbours' shared vertices in the game's shader).
      - [x] Hit kinds [decompiled: PlayerController after damaging a tile, PlayMineEffects, PlayMineFailedEffect;
        EffectEventExtensions.DamageTile / FailedHitWithSparks]: the breaking blow plays only the break sound (it used to
        play the hit sound too); a hit needing round(maxHealth / damage) >= 12 hits is weak (weakHit = dirtImpact 0.6 at
        pitch 1.2, wobble x0.5, ore still adds oreHit); a hit doing 0 damage plays clunk with Sparks x5 and no wobble (it
        used to play the weak sound and wobble). "This will take a while..." / "...forever" (30+ hits) after 2 s of weak
        hits, then at most every 15 s. Seen with play() counted on stone: damage 30 "clunk" no wobble; 80 (25 per hit,
        12 hits) "dirtHit" wobble 0.077-0.098, text at 2.5 s and not at 1 s or 3.5 s; 300 "stoneDmg" then "stoneBreak
        wall". Still open: the tileset 36 / 59 exception isn't mapped.
      - [x] Mining emotes are the game's emote text [decompiled: Emote.SpawnEmoteText / OnOccupied,
        GetTileDamageEmoteType / GetDamageEmoteType; data: EmoteText prefab (grey 0.858, CombatText.controller longBounce =
        FloatUp, the same clip as combat text), I2Languages Emotes/*]: at the player's centre (not the tile), one of the
        type's lines ("I need higher mining damage" / "My mining damage is too low", "I need a stationary drill for
        this" / "It's too hard, I need a stationary drill", "This will take a while..." / "...forever"), shown
        max(5/6, letters x 5/60) s, the same type ignored until then. Seen: two failed hits 10 frames apart made one
        emote, 3.8 px from the player, life 2.25 s (27 letters), grey dbdbdb at full opacity; another after 2.7 s.
        [x] The other messages (Broken!, Refilled, Spawn point set, No chests nearby) aren't in I2Languages at all; none
        shows text in the game, so they're gone. Tool break [decompiled: PlayEquipmentBreakSound]: anvil + toolbreak and
        DirtBlockDust x20 + PotDebris x12 at the player + (0, 0.4, -0.25). Refill [decompiled: EffectEventExtensions
        RefillWater / RefillEffects; data: sfx.json refillWater = puddle2 0.6 at 1.1 + splash 0.8, +-0.1]: SmallWaterSplash
        x8 + WaterDrip x10 at the can, SmallWaterSplash x10 + WaterRipple x1 + WaterSplash sprite at the water. Quick stack
        with no chest near does nothing (InventoryUpdateSystem returns false). Bed claim is silent (ClaimBedSystem.
        PlayerClaimBed) and an enemy within 15 tiles stops it with "I can't sleep when enemies are nearby"
        (CannotSleepWhenNearbyEnemies). Seen in the browser (puff calls and popups logged): pickaxe at 1 durability on dirt
        -> d 0, DirtBlockDust x20 + PotDebris x12, no text; can refilled at water -> the five effects, no text; bed with
        no enemy claimed with no text, with a larva 5 tiles off not claimed, emote shown 3.08 s; puddle2 / splash load.
        Still open: the can's spot is the player's centre (the game uses carryablePlaceItemSprite); acid / mold / lava
        water refill effects; the bed is claimed by right click or E (sleeping is in now); in the game you claim it by standing on
        its sleep spot (offsetForward z 0.625, within 0.4 tiles). That needs the bed's walk-in collision.
        Its two colliders are thin strips at the foot (z -0.28, depth 0.45) and head (z 1.16, depth 0.65), but they're
        category 0 and the player's movement sphere (category 1, colliding with 4 / 5) doesn't meet them, so what really
        blocks the player there is unknown. The enemy check counts every creature (the game skips cattle and
        DontPreventSleeping ones).
      - [x] Mining moves the player [decompiled: PlayerController.PlayMineFailedEffect Pushback 0.3; Pushback.Systems
        PushbackSystem / ReceivedPushbackCD: the distance over 0.1 s along sqrt(t / 0.1); the breaking blow
        ApplyLinearImpulse 10 x (wall - player)]. A failed hit pushes you 0.3 tiles away from the tile; breaking a wall
        moves you half-way to its centre over 0.05 s [approximation: mass 1, damping 100 (PlayerGhostEntity) at the 20 Hz
        tick (PlatformConfiguration_PC) stop it after one tick; whether the game's movement keeps that velocity isn't
        checked]. Seen in the browser: failed hit moved (-0.118, 0.032) / (-0.167, 0.046) tiles in frames 1-2 (the curve),
        x stopped by a root, y went on to 0.079; breaking a wall 1.10 tiles away moved 0.183 / 0.367 / 0.550.
      - [x] Grenade wind-up indicator: the game's cast bar (Global Objects > CastBar; CastBarUI.DisplayWindup), 5.75 UI
        units under the screen centre: health_bar_expandable_1 frame, hunger_meter_expandable_3 fill masked from the left,
        tier dividers (grenades have windupTiers 1, so none), and the frame flashing white over 0.3 s (every 0.4 s) once full.
        Also the cues (WindupEffectCueSystem: clapper per tier at pitch 0.93 + 0.04 x tier, charge_bar_ui_1 every 0.5 s
        when full) and moving at x0.5 while winding up (movementSpeedMultiplier). Seen in the browser at 1024x768: bar
        204x15 px centred at y 568, fill 7 / 104 / 204 px at 0 / 0.5 / 1 s, frame 210,154,124 -> 250,244,240 at the flash
        and back by 0.3 s, gone when the grenade is put away; walking 20 px vs 44 px in 30 frames. The sounds weren't
        checked by ear. `__cavekit.give(id, n)` / `take(id, n)` were added for tests.
      - The plain grenade's flight: every grenade uses FireGrenade's flight code (Grenade and StunGrenade add nothing),
        so only the prefab's verticalCurve / maxHeight could differ. Our "grenade" item has no GrenadeEntity prefab in
        the export under that name; it is the ScatterGrenade (231 / 515 damage, radius 2) [data: ScatterGrenade prefabs].
      - [x] Whether a charging mushroom should ignore TookDamageState [decompiled: TookDamageStateRequest]: only with
        pushbackCountsAsCollision (while charging) or vulnerabilityDuration > 0 (after it connects). The small mushroom
        has neither, so a hit still breaks its charge (as before). The brute has both: a hit while charging ends the charge
        as a collision; after a connected charge it's open ("vulnerable" anim) for 2 s, then "endVulnerable" for 0.8 s.
        It also has maxDamagePerHit 1 (CalculateDamageReductionFromStatesSystem): every hit does 1 except while open.
        Seen in the browser: 1 / 1 / 50 damage idle / charging / open; open 121 frames, leaving 49 frames.

## 7. Past the wall
- [x] The user's Azeos questions and every boss's attacks, checked against the game's code (2026-12-24):
      - His room does have an open ceiling [data: BirdBossArena roofHole]; the sun comes in through it (see FS_SUN in pugLighting.ts).
      - He flies past every 20-40 s while you stand within 10 tiles of his nest and he isn't called, with a screech and three shakes [decompiled:
        BirdBossFlyingAboveState]. Beaten, another takes his place within 10 s [decompiled: BossSpawnSystem], so it goes on, after two minutes'
        quiet. Seen after a real defeat, its shadow too (the two-minute wait was set short).
      - Fixed: his ring and lines of beams close in on him, not on you; the ring's turn; no beams for the 11 s he is about his crystals; crystals up to 9
        off and three tries each; landing takes 2 s. Seen: line, ring, crystals, a beam's 200 damage. Not seen: his other line and the scatter
        after the change (tests/azeos.test.ts covers all four).
      - His beam's look, compared with the wiki's animation of a thunder beam (seen side by side): a tall flickering bolt over a small bright spot,
        sparks flat around its foot, a burn mark left behind. [approximation: how far the bolt bends, measured from the animation]
        The bolt was missing (a line through all particles, Unity's ribbon trail), and what lies on the ground was drawn too big.
        Its thickness and how far down it stays solid are measured from the animation too. It shows from 0.5 s on, before it moves (1 s) and hurts (0.7 s).
        All five of his attacks are in: rows from above and below, rows from left and right (both came from one side only until 2026-12-25), ring, scatter, crystals.
        Each beam keeps up its low hum [decompiled: BirdBossBeam.LoopFX_Coroutine: volume 0.12, heard within 7.5 tiles]; nobody has listened to it yet.
- [x] Every effect made of pictures was drawn at the wrong size: the particle size is the picture's whole size, not a multiple of it.
      Seen since: beams, a boss explosion, slime, smoke. [approximation: a picture that isn't square goes by its longer side]
      Open: the other effects haven't been looked at one by one since the change (big ones got smaller, small debris bigger or smaller).
      - Every boss's attacks compared with the game's code line by line (2026-12-25). Nothing wrong found: Glurch / King Slime, Ghorm, Malugaz, Omoroth, Nimruza, the worm.
        Put right: being enraged halves the wait for Ivy's rain, the Hive Mother's spit and Ra-Akar's sand [decompiled: ShootMortarProjectileStateSystem.SetCooldown];
        Morpha's bubbles go all round and Igneous's fan is twice as wide (the spread is to each side) and slower; the Hive Mother picking one egg twice;
        Ra-Akar's pause after a pattern; the hydras: special attacks as often with ghosts as without, the shockwave 1 s after the rocks (was 4 to 5),
        the lava's line (2 to 14 tiles ahead, straying sideways), a turn passed over while a crystal stands, where ghosts rise.
        Seen in the browser: the lava's line, rocks then shockwave, Morpha's and Igneous's shots, Ra-Akar's shorter wait, the hum's file playing.
        Not seen: Ivy's and the Hive Mother's shorter waits, the passed-over crystal turn.
- [x] Azeos: statue room, fight, death, soul, chest, kept after a reload (seen).
- [ ] Hydras (src/hydra.ts). Seen: Druidra's rocks, shelter, shockwave, nilipede; Crydra with ghosts and ice; Pyrdra's lava; death, chest, soul.
      Bait put down by hand (Druidra came to it and fought) and all three pins on the big map seen; where they are is saved (read, not played). [approximation: the beam's look; guess: the ice's speed]
      Ghosts have no life of their own. The Void hydra is made (Oblidra, see below).
- [ ] Atlantean Worm and nilipedes (src/worm.ts). Seen: rising, splitting, lightning, thorns, water left behind, death, chest in the water after a reload,
      Bait Pillar by hand, scanner. Its pin on the big map seen; its chest kind opens with E, as every other chest does (127 tried). [guess: a lightning ball's life; approximation: sparks between thorns]
- [ ] Boss statues of the later rooms: seen whole are the Passage's and the hydras'; the sea, desert, crystal and excavation rooms' statues too (seen on 2026-12-25).
- [x] Seen in the browser now: Omoroth's whirlwinds (out 9 tiles and back), tentacles and its dive to another pool; Ra-Akar's homing balls, bomb scarabs (five at a time) and digging; Ivy's rain, its
      poison blobs, and the trails of all three later slimes in their own colours; Nimruza's block (hits do nothing), healing when you leave, and her whole death with its two lines and loot; the beam,
      energy ball and whirlwind of the soul powers hitting a creature.
      Fixed on the way: Omoroth's tentacles shine pink [data: OctopusTentacle PugCheapLight] (its body has no light in the game either, so its pools are dark without torches), Nimruza's light has the
      game's colour and strength [data: GiantCicadaBoss ManagedLight], and the pieces of her shell are faceted lumps, not flat squares [approximation: the game uses 3D meshes].
      Open: her first eight redraws take about 0.2 s each while the browser gets going (she is still rising then). No later sound was listened to.
- [ ] S.A.H.A.B.A.R. (src/sahabar.ts). Seen: E at the console without and with a Profane Override, waking, walking, bursts, rockets and fire, big shots,
      legs broken -> it falls and can be hurt -> gets up, enraged with void rockets and chasers, both tunes start, death with its two lines, chest and
      loot, called again at its rune, scanner on the map, saved and loaded (beaten, and in the middle of a fight). A redraw takes about 6 ms (up to 20 on a busy computer).
      Open: its sounds and tunes haven't been listened to; walking into lava; a fight played by hand from start to end; how its walk looks in motion.
      [approximation: the console takes the override straight from the bag instead of opening a window; it walks a round about its own hall; how fast its
      shots fly; the fire's strength; when the face changes; the enraged colours; the small shots' blue as a plain tint; its dying lines are our own words]
- [x] The bits of about 30 explosions (material VoidBits) are single pixels, not whole tiles [data: VoidBits.mat _PixelSize 1]. Seen: the big shot's.
- [x] The page that asks for the game files and the loading screens (src/loading.ts). Seen: the page (its art is our own), what it says when files are
      missing, the bar while files load, a phone's width, the game's hourglass filling while a world loads and fading out.
      [approximation: the game shows the hourglass as it starts, ours on the way into a world, where the wait is]
      Open: a real folder picked by hand; the two logos the game shows at its start aren't in.
- [x] Zips of the game files can be picked on the file page (src/zip.ts), for phones. Seen: at a phone's width with a small zip and a broken one; five
      real zips read outside the browser, all 8,318 files the same. Open: a real phone, and the whole load there.
- [ ] Urschleim (src/urschleim.ts). Seen: rolling, the instant kill, bulbs burst, head out after 2 s, back in after losing over a quarter, bulbs back whole,
      death, chest and loot, saved and loaded, the Primeval Slime Cell (nothing outside the Passage, calls it from behind you inside), the head on the
      east and west sides. Health, speeds, times and what it drops agree with the wiki; its colours were matched to the wiki's pictures.
      The scanner puts it on the map and is used up; the Rift Statue opens with E and makes the scanner (both seen).
      Open: its sounds haven't been listened to; a fight played by hand; it redraws up to 3 lumps a frame and
      still costs about 6 ms (about 12 ms a frame without it); urschleim_amb_distant_* aren't used, as no code that plays them was found.
      [guess: 60 tiles as the distance at which it's asleep and heals; the speeds for its rage bits; when the chest drops]
      [approximation: its shading, as the shader isn't in the export; how the neck's curve ends]
- The Rift Statue makes what works here; Stormbringer and the Pandoric Scepter wait until they do something.
- [x] Controller support (src/gamepad.ts), with the game's own buttons and button pictures. Seen with a pretend controller: walking, aiming, attacking
      and digging, picking up, splitting and moving and dropping items, chests, placing, the torch button, the map, the bag, pause, title and world list, the pictures changing and changing back for a keyboard.
      Open: a real controller, a phone, PlayStation pictures; typing names needs a keyboard.
      [approximation: the pointer moves freely in the menus, where the game jumps from line to line; without aiming you reach the tile before you]
- [x] Waypoints and portals (src/portals.ts). Seen: the waypoints by Glurch, in the Passage and by S.A.H.A.B.A.R.; one wakes within 2.5 tiles and the first one wakes the Core's;
      E opens the map, a click on another one takes you there and back; charges kept over a reload; a portal placed from the bag, its lamps filling, "still charging", opening, travel both ways, broken and picked up again; a waypoint can't be mined away.
      [data: WayPointAuthoring, PortalEntity; decompiled: WayPoint, Portal] A placed one needs 6 minutes; those in rooms are nearly full already.
      The generator now keeps bosses, summoning places and waypoints where a later path crosses them [decompiled: DontOverrideInDungeonGenerationCD]; S.A.H.A.B.A.R.'s waypoint was wiped before.
      [approximation: Glurch's waypoint room stands 20 tiles north of the arena, as his whole dungeon isn't made; far ones sit at the map's edge until you drag or zoom it]
      [guess: the sound of travelling; you come out in front of a portal]
      Seen waking when you stand by them: Ghorm, the Hive Mother, Malugaz, Azeos, Igneous, Omoroth, Ra-Akar, Nimruza and the five statue rooms. Open: Ivy's and Morpha's were seen from afar only; plain WaypointRoom and PassageStatueScene aren't used by anything found; the sounds by ear.
- [x] Snow at Christmas on big roots, dirt, stone and dark stone [data: the _Christmas sheets]. Seen: the roots, dirt and stone ground by the Core, and the water (see The game's pixel grid). Open: dark stone and roof holes not looked at.
- [x] The game's own pause menu [data: Pause Menu prefab; decompiled: LinearLayoutUIComponent]: Continue, Settings, Save and Exit, with mouse, keys and a pretend controller.
      Left out: inviting players, the player list and the other rows that need online play.
- [x] Oblidra, the Void hydra (src/hydra.ts), fought in the browser. Open: its sounds by ear; how its void pools look [approximation]; its mortar traps hurt once.
- [x] The three later merchants (src/merchants.ts, src/merchantsData.ts), seen. Open: the map marker the fishing merchant's stock would show.
- [x] The alien event terminals and their spawner platforms (src/terminal.ts) [data, decompiled]. Seen: the pad, wires, green ring and clock, platforms making enemies, the
      end and its chest. Tested only: losing it, that walls near it can't be dug during it, that a used one stays used. Open: the red ring outside, sounds by ear.
      [approximation: the rings' look; which titan's land counts as nearest]
- [x] The Materializer (id EnemySpawnerPlatform) [data, decompiled: EnemySpawnerPlatformSystem]: with power it makes the monster of the figurine in its slot, one at a
      time; what platforms make drops nothing and isn't saved. Bosses' figurines (and the Nilipede's) don't fit in [data: tag CanBePutIntoEnemySpawnerPlatform]. Seen: empty it makes nothing, a Caveling Figurine makes a Caveling. Tests: tests/figurines.test.ts.
      The Nilipede (WormSegment) is here now: twelve pieces, charges through you, any piece can be hit, bursts piece by piece (seen). Open: whether the figurine shows on it; the look of what it makes (the game's clones).
- [x] Stone turrets [data, decompiled]. Seen: all four directions, hitting you and a Caveling. The game's own rooms place none and no recipe was found, so only from Creative.
      [approximation: an arrow only hurts the side it was aimed at]
- [x] The upgrade station (src/upgrade.ts, src/upgradesData.ts from tools/extract-upgrades.cjs) [data, decompiled]. 1,287 of the 1,288 numbers it works out for things as they are made
      match the game's own (Sea Foam Ring's fishing is 50, the game says 51). Seen: the window, price list, preview, paying, the marks (blue, gold at 20), only things with a level going in,
      shift-click, a reload, breaking the station gives back what was in it, real swings of an Iron Sword at 7, 8 and 20 matching the tooltip.
      Open: its four sounds by ear; bows, staffs, pickaxes, shovels and worn things only through tests and tooltips. Tomes keep their own level.
- [ ] Later areas' music (src/music.ts) plays by area [data]. Not heard by ear, and which song belongs to which list was partly worked out from the order of names. The moss and meadow parts have none of their own yet.
- [x] The Core Commander, the last boss (src/commander.ts, src/commanderData.ts from tools/extract-commander.cjs) [data, decompiled]. Seen: the meteor and its aura, E breaking it,
      the talk, the three orbs and the shield they give, a ring of beams, triangles, whirlwinds, the void with its safe places, the fall when the orbs are down, the change at half health,
      the second form, the death and its chest, the summoning item calling it back, a reload in mid-fight.
      Open: every sound and both songs by ear; the other beam patterns and the scanner's mark on the map weren't looked at; its speech has its voice now; it never teleports.
      [approximation: called back it skips the talk; how long the cracks take; the aura ignores armor; the void's look; the ring round the meteor is left out]
- [x] The ending (src/ending.ts) [data: Outro.unity and its clips; decompiled: IntroHandler, TheCore]. With all six souls the Core tells you what they are for, then which way the
      Core Commander lies (on your map); with it dead, E on the Core saves and plays its farewell, the scan, the white flash, six pictures and "The End", then the title. Once per character.
      The words come from the player's I2Languages.asset. Seen: everything from the Core's farewell on, started with E's own code at a Core woken with real crystals, and no second time after a reload.
      The Core's lines about the souls and the way to the meteor, and its mark on the map: seen. Tested only: skipping by holding Space or a finger.
      Left out: the scrolling credits (a list of a few hundred people's names that only the game's code holds), seeing it again from a menu, the sparks round the Core, its humming loop. Afterwards the Core talks of Nimruza, then S.A.H.A.B.A.R.; it doesn't mark their statues on the map.
      [approximation: the scan wave and the glow, as their shaders aren't in the export] [guess: the Core's speaking sound; Ending_Slides.ogg by its name]
- [x] S.A.H.A.B.A.R.'s broken legs also mend while it walks more than 55 tiles away (they stopped before; 300 runs by script).
- [x] The later gear (src/laterWeapons.ts) [data: each weapon's and projectile's entity; decompiled: PlayerAttackRoutineSystem, QueueHitSystem, ProjectileSystem,
      EntityUtility]. Seen in the browser, each hitting a target: 12 guns, bows and mortars, 7 staffs and scepters, the 4 beams, the right-button shots of the Legendary Bow, daggers,
      sniper rifle, Legendary Mortar, Nature, Legendary and Crystal scepters and the Legendary Staff's orb.
      - Charged swings with the right button (axes, spears, clubs, Legendary Sword): stronger, wider or longer, and they push. Seen for 12 of the 13 weapons (not the AnchorAxe);
        the Shard and Void clubs' spikes, the sword's notes; the Legendary Pickaxe's storm, 0.4 s for each hit saved up (on an enemy; not seen on walls).
      - The four later tomes: skeleton, plant (three shots, poison), jellyfish and radioactive hand (both circle you).
      - Effects seen: slowing, slippery, random effect, bursting cursed enemies, the bow's ghost, the Golem and Lava shields on a block, mana barrier, ore sight. The numbers only:
        the pets' bonus. Not seen: the Godsent set's extra soul chances, more damage on stunned enemies.
      - The pictures are optional: files picked before still open the game, but the new shots stay plain dots until the game folder is picked again.
      - Immunity to oil is in (oil doesn't slow you).
      [approximation: the crystals, the notes and the wide swing's look (the game uses particles), ore sight's look, the hand's rays (5 tiles, once a second), which way splinters fly, the void orb's pull]
      [guess: the beams' colours for the flame, one hit from the pickaxe's storm with nothing saved up, the sound of the notes]
- [x] Go-karts (src/vehicles.ts kartStep): speeder, renegade and primitive, made at the new Go-Kart Workbench. Gas, reverse, turning, drifting,
      hand brake and stopping dead against a wall [decompiled: VehicleRiding]; sheets, 8 directions, shadow, dust and smoke [data: GoKart.prefab]; motor, brake and horn sounds.
      They drive destructible objects, crates and big roots to pieces [decompiled: TryGoKartAttack, 10 damage], not enemies. E gets you in, and out below 8.66 tiles a second.
      At the wheel or on an animal you can't fight or dig, and only a torch shows in your hand [decompiled].
      The karts at the old race tracks were scenery: E makes one a kart you can drive (its tile number stays). Seen in the browser: all of this for the speeder and
      primitive one, with keys and a pretend controller, and a reload while driving. The renegade was only placed and hit by tests, not driven there.
      [guess: H to honk, W/S/A/D and Space, d-pad up to honk on a controller; triggers are gas and reverse]
      [the game never uses its lean clips, so no lean; approximation: tyre tracks are lines [data: TrackL / TrackR], seen, also braking; conveyor belts push a kart [decompiled: VehicleRiding], seen; dust starts behind its middle]
      Not checked: the sounds by ear (they measure quieter than most), karts on slime.
- [x] The missing objects of the later rooms, seen in the browser: vending machine (sells its nine things without end), locked puzzle door (takes the obsidian key), dynamite pack, dynamite and
      remote explosive (they go off when powered or when another blast reaches them; broken without power they come back as an item) [decompiled: ExplosiveSystem], fishing net rack, small industrial
      table, broken core, and the emitter that guards a puzzle room: nothing in its zone can be dug, built or blown up until you switch it off [decompiled: ImmunityZoneSystem, DisableImmuneZoneSystem].
      Rooms' own copies of an object (drills, belts, graves, crates, digging spots) are found by their address, so rooms like ClayAbandonedAutoMine aren't half empty any more.
      Jelly fish drift in the sea; fireflies seen in green and orange. Not seen yet: red, blue and purple fireflies, the bloat oat plant in the wild, the kart in PuzzleNCrystal1T3Kart being driven (a Renegade kart put down by hand drives).
- [x] Sounds of breaking things: big roots played a squeaky stand-in (the dirt sound pitched up); they have the game's own now (woodRootDestroy; thorn, coral and gleam roots theirs, and they drop
      their own wood). All 801 objects and 310 tiles have the game's hit and break sounds, with what their classes add in code (crates, bushes, trees, plants, corals), and stay silent where the game is.
      Shovel, hoe, floors, rails, wires and bridges too [data: TileEffectAuthoring, soundOptions; decompiled: EffectEventExtensions]. Checked by which sound plays and how loud it is, not by ear.
- [x] Sounds of the windows: picking up and putting down a stack, opening and closing the bag, chests and the map, hotbar, sorting, tabs, skills, repair, eating, drinking, getting hurt, a skill going up,
      every kind of explosion [decompiled: UIManager, UIMouse, MapUI, PlayerController; data: Explosion.prefab]. Menu clicks and refusals use the game's (FIXME_menu_select, menu_denied), and a
      sound that isn't "stackable" cuts off its own earlier play. The practice dummy, fishing net, boats and carts break with their own sounds. Roots seen in dirt, nature, sea and crystal ground: each its own sound and wood.
- [x] What rooms put in and do to their things [data: CustomSceneDataBlock prefabInventoryOverrides, prefabDirections, prefabColors, canFlipX / Y]: 159 rooms put exact
      things in chests, pedestals, tables and mannequins (keys, legendary weapon parts, music sheets, core protocols), 31 turn things, 28 paint them, and
      mirrored rooms mirror what hangs or points. Royal graves open with their keys and give all five things; every chest kind is its own; rooms' fishing
      nets are real nets. Seen: seed vaults, the clay mural's copper key, titan temple, three royal graves, legendary scepter and bow part, both nets, painted
      pedestals of the melody desert room. Tests: tests/fills.test.ts. Open: variations of the things put in are ignored; where things lie on sideways tables is a
      guess; not looked at: flame turrets firing sideways, a north-facing chest.
- [x] What rooms bury [data: the rooms' own copies, DropsLootAuthoring customLoot]: 35 dig spots and breakables hold their own thing (Thread of Fate, Obsidian Key,
      Frozen Flame, Turtle Shell, Pet Rock...), some under a stone, sign, rug or glyph block that has to go first. Seen: the Thread of Fate under its block. (tools/extract-later.cjs FINDS)
- [ ] Still left out of rooms: (done and seen: the larva and slime nests some rooms make, ending at their 256-tile cell [approximation]; the sprinkler farm's planted seeds) nothing known. The scepter's speaker is in, in new worlds only (WorldInfoFile.rooms), as are the Anteverse Portal and the Electro-Pests of AFScene; the speaker was seen standing, its tune and turning into a plain one not,
      (done: the fishing, crystal and void merchants stand in their own rooms until a bed is made for them, seen on 2026-12-25; the Cobra Merchant has no room in the data).
- [x] The map (src/worldMap.ts, src/mapColors.ts): one pixel a tile in the game's colours [data: TileTypeColorTable], the small map at the game's scale, the big one dragged with the
      mouse and zoomed with the wheel (1/32 to 4) [decompiled: MapUI]; bosses, echo maps' places and statues have the game's pictures and names [data: uniqueMarkerInfo]; the nine echo maps
      work, and one that is on the map already isn't used up. Seen: dirt, sand, turf, clay, water, ore, roots; Ghorm, two echoes, dragging, zooming.
      Open: zooming with a controller goes by the right stick, not tried; dark tiles are uncovered too; nature, crystal, passage, desert and lava colours seen too, the sea's not; far-off land is coloured as it is now, not as it was when you left.
- [x] The world maker's Content list works for new worlds: what is switched off isn't placed [data: MainAuthoringData contentBundle]. Seen: Titan Shrines and Nimruza's palace left out.
      Worlds made before this keep everything. Open: Abiotic Factor and Guaranteed Bryobasks have no places here at all, so their switches do nothing.
- Left out so that existing worlds don't change: AncientMaze, AFDungeon, AmberBoulder and the four MossArea places before the wall.
- New placeable things go only in the LAST list of tools/extract-props.cjs: their order is the tile number in saved worlds (tests/later.test.ts guards it).
- [x] Sounds compared with the game's code on 2026-12-25 [decompiled]: a statue's crystal (shoop, Bell), locked chests (0.4), using a scanner, an egg or the recall idol
      (teleportLoop, then darkgleam for the idol), a pet's new level (successTone), a boss's idol (MagicBuildup, darkgleam). Seen playing: the statue and the recall idol.
      Each minion has its own arriving sound, orders have theirs [data: MinionBase.spawnSound; decompiled] (heard in the log); the lever and getting on and off a mount use the game's (heard in the log / audio output); so do the locked door and a minion's detonation (not tried). Open: none was judged by ear.
- [x] The bag's lock and quick trash buttons [decompiled: UIMouse, InventoryUtility; data: inventoryUIStateThemes, favorite_border]. Seen: yellow and red slots, locking and letting go,
  sort and the bin leave a locked item alone, the bin takes the place of what was there, the mode ends with the bag, quick stack leaves it alone, a lock is still there after a reload.
  Open: a locked item swapped by hand keeps its own lock, as the game's Swap does; a stack split by hand stays locked only in the slot.

## From the rest of the game's code (105 more assemblies read)
- [x] Knockback (src/push.ts) [decompiled: PushbackSystem]: seen: 1 tile in 6 frames, stops at a wall, a larva pushed 2 tiles. Boss pushes
      use the same measure now; Glurch and the bosses that shove you no longer push again while the last push still goes. Not seen: those, recoil.
      [approximation: the short slide after the 0.1 s is left out]
- [x] What E reaches: vehicles, mounts, cows, pets, merchants, the Core's waypoint [data: InteractableObject radius; decompiled:
      UpdateSelectedInteractableSystem]. Seen on a mount. Every chest, station, door, statue and the Core now has its own distance and points
      (src/reachData.ts, 305 objects) [data]: seen on a furnace, door, aquarium, map table, meteor, hologram pod, the Core (only from its south
      side) and statues. The net's four points [data] not seen. [approximation: wide things that are turned count from their nearest tile]
- [x] The laboratory's bombs and grenades (BOMBS in config.ts) [data: *BombEntity, *GrenadeEntity, Explosion.prefab; decompiled: ExplosiveSystem]:
      blunder (three in a row), proximity (stays in the save; hit it to get it back), sulfur, void (draws enemies in), fire, poison, charm (25%), oil,
      big. Explosions set off bombs beside them. All seen. [approximation: how fast the void bomb pulls; the oil lies at once, not over a second;
      a boss doesn't set off a proximity bomb]
- [x] Also made now: explosive wall blocks (forest, desert), the Galaxite trap (seen: 130 damage and its jet), the Hydra altar and the ancient hologram
      pod with all their scanners and baits (windows seen), three sheets of music.
- [x] Burning oil [decompiled: FireSpreadingSystem; data: OilFireTrapEntity]: fire lights the oil beside it every 0.2 s, burns 7 s and takes the
      oil with it. Seen: a row of oil lit from one end and gone after. Being drenched in oil only marks you in the game, so it isn't in.
      Beam weapons light it too, and oily footsteps are in.
- [x] Events (src/events.ts) [decompiled: EnvironmentEventSystem; data: EnvironmentEventsTable]: every 15 to 30 minutes, where the place fits:
      a cave-in (over 90 tiles from the Core; rocks for 30 damage, holes in the ceiling), larvae out of 8 to 12 clay walls, bomb scarabs out of
      the desert. Seen: all three set off by hand (one sand burst). Not seen: one starting by itself.
      Tentacles in the sea (50 tiles of sea water around you, up to 4) are in: seen rising, attacking and dying. [approximation: the rocks' shadow is a plain oval, one rock colour everywhere]
- [x] Ra-Akar's desert ground was stored under the wrong number, so other ground was drawn. Fixed, not seen.
- [x] Checked, nothing to change: belts, arms, drills and wires came from this same code; our light uses the main camera's settings; the light's
      maths is only in the shaders.
- [x] Fish and critters in tanks move as in the game [decompiled: AquariumFishMovementSystem, TerrariumCritterMovementSystem; data: Aquarium*Entity,
      Terrarium*Entity]. Seen: three fish and three critters keeping inside the glass. In a critter catcher they still move our own way [approximation].
- [x] Far-off bosses are heard now and then (Cues in src/events.ts) [decompiled: AmbientAudioCue; data: *AmbientAudioCueEntity]: Azeos, Ghorm,
      Malugaz (while he lives), Urschleim (in the Passage), every 30 minutes to 2 hours, from some 100 tiles. [guess: which sound is Ghorm's and
      Malugaz's: by name]. Checked: who sounds at which distance and how loud; not heard in play. (The snake boss's own cue is in: the worm's.) Open: the
      eight rooms with cues (the export leaves their sounds empty).
- [x] Enemies' other attacks (src/foes.ts) [decompiled: ChargeAttack-, ShootMortarProjectile-, Explode-, HealOtherEntity-, PlaceObject-, BushStateSystem;
      data: each prefab]. A dozen enemies did nothing to you before. Seen, each on its own: poison, slippery and lava slimes jump (and leave poison,
      sliding, fire); bomb scarabs rush and blow up under half health; mimites dig in, rush and bounce off; the big cicadas fly, charge and buzz;
      void brutes charge; robot miners charge with a shield on three sides; mummies' line of shells; patrollers' oil, oil, fire; scholars heal a friend;
      gardeners plant snares that hold you 4 s; hunters hide as a bush and peek; the crystal snail's shell takes ten hits and cracks twice.
      [approximation: the healing beam, the shield's arc and the falling oil are plain shapes; cicadas fly to points near you, not along the game's paths;
      scholars heal any caveling; how hard the buzz pulls].
- [x] Void cavelings' powers (src/affixes.ts) [decompiled: AffixSystem; data: Affix*Entity]: electric orbs, a turning beam or a fire bomb, one each for life.
      Seen: all three, and their hits. [approximation: the bolt from the caveling to it]
- [x] Combining items at the legendary weapons' recipes, the burrow's cicada call and the Haunted Hive Mother (chest included) work; seen. No item in the
      data makes the Haunted idol. Not in: a summoning place's 1000 damage to things around it; the legendary sound wasn't heard.
- [x] Hover boxes also for things without an *Entity prefab name, and the emotes' real words.
- [x] The Drohmble and the Orex are farm animals now [data: CamelEntity, RaptorEntity]: they eat (plants; critters), breed, give blasting dung and truffles and
      can be saddled. All mounts honk with H [guess: the key]. Seen: saddling, riding every way, both honks; eating and breeding run on the cow's code, not seen for these two.
- [x] The Searpent (SerpentWormSegment 3189) [data: 18 pieces, speeds, 205 damage; decompiled: SnakeTargetingType PassiveUntilAttackedByPlayer]: in the open sea
      (11 in 67,000 tiles), peaceful until hit, then it circles and hurts; seen. [approximation: how it turns away from the shore]. The Sulfur Worm (3163) and the
      Colossal Amoeba (3165) come up by themselves in the Passage (src/roamers.ts, src/amoeba.ts).
- [x] Slime, chrysalis and moss (src/covers.ts) can be taken up and laid again [decompiled: DropLootSystem: a thing drops itself unless DontDropSelf; PlacementHandlerDigging]:
      a shovel lifts any of the 18 kinds, breaking chrysalis or moss drops it (before, both gave nothing). Monsters respawn on what you laid, not under floors:
      a patch of ground slime made 12 orange and 4 red slimes in 12 turns. Seen: laying 15 kinds, lifting slime and moss, the respawn.
      [approximation: they don't go on floors, and not one on another].
- [x] Footsteps sound like what you walk on (src/steps.ts) [decompiled: PlayerController.StepSFX]: 19 surfaces, with the game's loudness (0.1 to 0.19); only dirt and clay sounded
      before, on everything. Mounts step too [decompiled: Cattle.UpdateFX; data: stepWithCooldowns]. Checked: which sound plays on ten surfaces and riding; not heard by ear.
- [ ] Things a Creative world can hold but not put down: boulders, slime lumps and broken sentries can be now (seen: copper, iron and Solarite boulders, both sentries, the crate and both pots; the copper one, crate and pots were missing), and so can the thermite wall (362; seen put down by hand), jellyfish and fireflies
      (seen; the same again takes one away [approximation]) and the Abiotic Factor portal (6837; seen, and it works as a portal; its hum is in, not heard by ear). The bomb scarab figurines are in (seen: the plain one).
- [x] The region's name shows large as a character first comes into it, with its two icons, sound and the music dipping; the map names the region you're in
      (src/regions.ts) [data: RegionTitleHandler; decompiled: over 100 of its own tiles within 10; never in Creative]. Seen: the Sunken Sea's and Azeos' Wilderness'.
- [x] More of the game's sounds [decompiled: each class]: drills and beams start, run and stop (drills had none, beams a guessed one), the voices of the void cavelings
      and the shaman, what robot miners, patrollers, cicadas and bomb scarabs sound like as they go about, proximity sensors, a snare tearing, food that raises your
      health, god mode and the paused world, starting a world, buckets of water and lava. Checked by which sound plays: tools, creatures. Not checked: the Core's hum,
      radiation crystals, immune zone pillars, acid underfoot, the sensors, buckets.
- [x] Nimruza's nymphs crawl out of the ground with their sound [data: their `spawn` clip; their `emergeEffects` is empty, so there are no particles]. Seen: six at once.
- [ ] The pets' own voices are in, the cat's too (not heard by ear yet). (Cavelings falling asleep and waking have sounds in the code, but no animation in the export calls them.)
- [x] The background you hear, by the ground within 10 tiles (src/ambience.ts, tools/extract-ambience.cjs) [data: AmbientSoundsHandler, the names from the export's
      catalog.bin; decompiled: its job]: 17 sounds: caves, water, wind over pits, forest, clay, desert, lava, mold, ore's chimes, crystal, passage, excavation, a base's rooms.
      They follow the Ambience volume. Seen playing in five places, not heard by ear. [approximation: they glide instead of stepping, and don't come from a side].
- [x] Explosive walls sound as they are lit, count down and wobble; a desert one throws embers. Barnacle grass and feather trees shake and sound as you brush past (a name
      pattern had missed them); plushies, the pug toy and the singing crystal answer E (all checked by which sound plays). [approximation: the toys' squash is our plant shake].
- [x] Feather trees are dark until you brush past; then their tips and light come up in their own colour for 5 s (small ones 4) [decompiled: FeatherTree.AnimateLights; data].
      Not in: creatures setting them off. The singing crystal does not repeat instruments: its class can, but its prefab has no MimicPlayerInstrumentNotes [data].
- [x] What flies off things as they break: 327 more objects (benches, chests, plants, ruins, trees, creatures) play the effects their own class plays; before only those
      named on the prefab did (tools/extract-particles.cjs reads OnDeath and the death / takeDamage triggers) [decompiled]. 13 kinds, a bench and a torch checked. Left out: calls
      behind other conditions (the extractor lists them), a wide object's shift to its middle for `center`.
- [x] Shots land with their own effect (dust, splinters, hearts, a splat) and leave with a flash or a spent shell (Ranged.oid, SHOT_FLASH, SHOT_SPLAT) [decompiled]: 13 weapons
      checked; pets', helpers', turrets' and enemies' shots use the same path but weren't looked at. Pet eggs burst in their own colour, the magic mirror flashes and sounds, the
      acid larva leaves a splat (all seen by which effect plays). The cattle cage's puff, the health food's and squashed critters' splats are seen too.
- [x] The magic mirror's grand flash for the looks in PlayerKeyArtTable (seen with one of them), the serpent's blue remains (seen), and effects whose
      material is a ParticleEmissive one shine by themselves (66 of them: hearts, snow, sparks, boss explosions) [data: _EmissiveStrength].
- [ ] Effects that can't be settled: `WallBossSummonPop` isn't played by any decompiled code;
      HydraBoss names no effect for its egg.
- [x] Water flows (src/flow.ts) [decompiled: WaterSpreadingSystem, WaterSpreadingFromTileSystem]: a hole next to water fills after 1 to 2 s, new water runs into the holes beside it
      and so on down a trench, a stronger kind takes over a weaker one (the sea's over all), lava and water make lava rock with smoke. Seen: a bucket filling a trench of four, two
      pools filling, lava rock. Only what was dug or poured moves; the world's own water stays. Splashes from a bucket go by the kind of water (all seven kinds seen).
- [x] Enemies that shoot do it as in the game (src/shooting.ts) [data: RangeAttackStateAuthoring; decompiled: RangeAttackStateSystem]: they aim, fire, get over it, then rest.
      The golem fires three at once, crabs four one after another, assassins three, the robot miner eight to ten in a sweep there and back, the orbital turret two. The hunter
      loads first. Fixed on the way: golems and crabs had never fired (a range of 0 means none in the data), and tentacles and the robot miner only did once you hit them.
      All seen. Left out: the orbital turret's aiming line (its own code only shows it 0.6 s into an aim of 0.33 s).
- [x] A mold tentacle's shot stuns you for 2 s [data: ChanceOnRangeShotToStun 106]: you stand still and nothing you press counts, stars go round your head (and that of any enemy
      you stun). Seen: standing still, walking on after, the stars. The spears and mold balls have their own pictures now (both seen; the bunny's dart not).
- [x] More sounds: cicadas charging, the robot miner's charge and shield, the patroller's aim, the turret's gun, the seeker bomb's fuse and the sun staff's and void orb's flight as
      long as they last, the void brute's roar, the sea serpent's splashing, snoring in bed, a shock from the electric orb, a bait being eaten. Not listened to one by one.
- [x] Every enemy that fights was set beside a player who stands still (2026-12-26): 44 of 49 kinds hurt them. The rest: the orange slime and the acid larva left alone, the hive's
      spikes and the Searpent (not on their own ground), and the poison slime, which hurts once within reach (seen after). Fixed: at 20 frames a second or slower the lunge of
      cavelings, winglings and gardeners went past you without ever hitting (it now looks again once it has moved; seen at 20 and 60 frames a second).
- [x] Pets and helpers also go for enemies that fight without chasing or that only have an attack of their own (mummies, lava slimes, patrollers, scarabs, tentacles); they left
      those alone before. Seen with a dog. The pets that fight (dog, cat, bunny, tardigrade) and all seven helpers do hit, the slime pets too. All 87 weapons hurt an enemy (tried one by one).
- [x] Morpha's landing leaves you slipping and a nature worm's bite poisons you [data]. Both seen in the fights: 6 s of gliding after her landing, 15 s of poison from the worm Druidra drops.
- [x] What a world keeps: saved, reloaded and compared list by list (.claude/skills/cavekit-port/scripts/savecheck.js): chests, covers, paint, floors, rugs, rails, water, ground
      items, bosses' health, merchants; only what moves by itself differed.
- [x] All 128 foods and potions can be eaten (tried one by one). Most were seen to do something; the jingle jam cookie gives its heart-warming feeling, hearts for a minute (condition 47), and a handful of timed ones were only compared with the data.
- [x] New land is built a slice at a time over several frames, as the game's waiting line does (src/game.ts startChunkView, stepChunkView; asked for by the user). Creatures, flowing water and merchants still
      wake at the old distance (Chunk.live): the same creatures in the same places as before in five scenes. Ground made ready ahead is hidden until it is 4 tiles from view (450 frames identical).
- [x] Backpacks add their rows to the bag (30 to 50 seen; taking one off drops what no longer fits), Zealot's Scimitar and the Blizzard Staff work (seen), and the hologram pod shows each boss's scanner and
      summoning item only once that boss is beaten [decompiled: CraftingPrerequisites.IsSatisfied] (seen for Azeos).
- [x] The Colossal Amoeba (src/amoeba.ts) [data: AmoebaGiantSegmentEntity, AmoebaGiantSegment.prefab; decompiled: AmoebaGiantSegment]: the game's own head, body and tail shapes, bent by their
      bones 16 times a second, its brain inside, its eyes, slime trail, shadows and sounds. [approximation: how its slime catches the light and spreads on the ground; its faint surface pattern is left out; no loop of the
      ground shaking under it]. The clay worm's and the nilipede's damage was multiplied twice: 45 and 189 now [decompiled: SnakeMovementStateConverter].
- [x] The Sulfur Worm (src/worm.ts) leaves acid blobs that burst after 2.5 s, and one where it dies (seen). Its figurine makes nothing in the Materializer, as in the game [data: SulfurWormTrophyEntity].
- [x] Keys checked against the game's own control map [data: Rewired Input Manager.prefab]: the horn is the left mouse button or pressing the right stick, for karts and for mounts; Q quick stacks (into the open chest
      or the ones nearby), and with the bag open R sorts, F locks, Delete bins what is under the mouse; Shift holds a torch; U hides the bars. The instrument keys were right. Traveling by portal makes no sound and no puff.
      Not in: the shortcuts window, Alt for the next worn thing to compare. The testing keys (start the world over, forget the files, light everything) need Ctrl and Shift now.
- [x] Boss bars on the bosses [data: HealthBar in each boss's prefab; decompiled: HealthBar] (src/bossBars.ts): the bar and the faint name stand over the boss, only once it is hurt; a shield is a yellow bar above a gray one;
      Malugaz, S.A.H.A.B.A.R. and the Core Commander fill theirs twice. Before, one bar stood at the top of the screen. Seen: Glurch, the Hive Mother. Tests: tests/bossBars.test.ts.
      Open: the others not looked at (Azeos, Omoroth, Ra-Akar, the hydras, Nimruza, S.A.H.A.B.A.R., the Commander, the worm's and Urschleim's names). Crydra seen since: yellow shield bar over the gray one.
- [x] Dying leaves what is in your pouches with you [decompiled: SpawnGraveForDeadPlayerSystem moves the bag only]. Seen: the pouch and its 7 copper stayed, the bag's wood went into the grave.
- [x] Farm animals no longer run from you when hit: the game has no such state. Not looked at.
- [x] Show in-game UI off (U): the slot numbers, counts, key names, boss bars and the pointer go too; it is back on at every start [decompiled: PrefsManager]. A window or the map you open still shows (ours).
- [x] Roofing Gadget used by hand again: each use wears it by one.
- [x] Hive eggs can be struck down while they grow, and then nothing comes out [decompiled: LarvaHiveEggHatchStateSystem; data: LarvaHiveEggEntity, 1530 health, radius 0.8]; before, nothing could hit them. They have their own sounds and blood burst.
      Tests: tests/bosstimes.test.ts. Seen in a test world: 1530, then 730, then burst with its sounds and no larvae.
- [x] Bars of the pieces [data: HealthBar]: hive eggs once hurt (seen), the Commander's orbs and Crydra's ice shards always (not seen).
- [x] The Commander's meteor cracks at 0, 1.6 and 3.6 s [data: meteorCracks], were guessed at 0.8, 1.9 and 3; he clears walls within 2.5 tiles in every state and no more at his change [decompiled: CoreBossSystem.DestroyTilesWithinRadiusJob;
      data: DestroyNearbyOnDeathAuthoring takes only his own leftovers]. The cracks are drawn on the meteor now, were missing. Seen: all three, with their sounds, and his orbs' bars.
      The white flash after the third crack is in; the meteor bursts 0.4 s later [data: spawnTime 4], so hardly any of it shows; his own bar was off the picture.
- [x] A sign holds one line of 91 pixels [data: SignTextUI's TextInputField], was 100 letters; longer texts already written stay until you type on them.
- [x] Right click in the bag as in the game [decompiled: InventorySlotUI.OnRightClicked, UIMouse.DoMove; data: Rewired keys]: takes one, with Ctrl ten, with Shift half; onto the same item it takes more, onto an empty slot it lays that many down;
      held, it goes on after 0.35 s, ten a second; outside the window it drops one. Before, a plain right click took half. Seen by counts with real clicks.
      On a controller: see the end.
- [x] You stand still while the bag is open [decompiled: SendClientInputSystem.PlayerInputBlocked]; before, you could walk.
- [x] Corrosion Staff's beam is amber [data: BeamAcid.mat], was green (a guess). Not looked at. The Caveling Hunter in its bush gets up within 8 tiles [data], was 15.
- [x] The shortcuts window (src/shortcuts.ts) [data: ShortCutsWindow]: S opens it beside the bag, the first chest brings it up once, and it tells about locking and removing while you do that. Tests: tests/shortcuts.test.ts.
      Seen: the shortcuts and the locking text. Its button and its own background are in and seen.
- [x] Compare [decompiled: UIMouse.RenderCompareToolTip, PlaceCompareTooltip]: with Ctrl held over something you can wear, a second card left of the first shows what you wear in its place; Alt shows the other ring. [ours: Alt; and on the right where the left has no room]
- [x] Controller in the bag [data: Rewired joystick maps]: LB takes half, RB one (held: more), left stick press opens the shortcuts window, right stick press compares,
      cross down shows the other ring [ours: it doesn't change the hotbar row meanwhile]. Seen with a made-up controller, by counts; not with a real one.
- [x] Item filter of robot arms and collectors (src/filter.ts): use one to open its window, pick an item, and it takes only that; kept in the save. Arms that farm have none.
      Tests: tests/filter.test.ts. Seen on an arm: opened, copper picked, only the copper moved, cleared, then the wood moved too;
      the arm's lines and the collector's light glow while a filter is on [data: robotArm_arm_emissive_*, item_collector_filtering]. The collector took only its item too. A filter after a reload seen too.
- [x] A caged animal keeps its name, its meals and its breeding switch [decompiled: Casting.CageCattle, EntityUtility.DropCattleInCage]; the name shows on the item [ours]. Tests: tests/livestock.test.ts. Seen: caged, picked up, let out again.
- [x] Leaving in the middle of a boss fight: 16 bosses come back as hurt as they were, and beaten ones stay beaten (hydras come again); Malugaz starts anew. Tests: tests/bossSaves.test.ts.
      The worm is whole again, as when you leave it alone.
- [x] The ending could come without the last fight: the Commander asleep in its meteor counted as dead, so the Core's talk after naming the meteor played it. Now it waits until you have beaten it;
      the Core's hint about Nimruza isn't skipped any more either. Tests: tests/bossSaves.test.ts. Seen by using the Core 40 times: before the fix the ending came, now the hints go on.
- [x] Creative lists move by part of a row, cut off at their windows, half a tile a wheel step [data: UIScrollWindow; guess: a notch is 1]. Seen, a cut-off item clicked too.
- [x] The hologram pod sparks and powers up as you come to it [decompiled: AncientHologramPod.OnSpawn]; the sparks logged, the sound not heard by ear. Finishing the Core's line early makes the game's skip sound [decompiled: TheCore]; tests only.
- [x] A furnace shows its fire while it works, and a dark red one while finished bars lie in it [data: furnaceFire.asset; decompiled: Furnace]; it never had one before. Seen facing south; the other ways tests only.
- [x] Hive, turf and alien ground can be laid over water and holes, and every wall lays the ground of its own tileset (desert and limestone walls didn't) [decompiled: PlaceObjectSlot.GetTileTypeToPlace]. The grounds seen side by side; laying a wall over water tests only. Dug-up ground gives its own dust [data].
- [x] A skirmisher idles 2 to 5 tiles about a spearman within 8 [data: RandomFollowStateAuthoring]; seen: mostly 3.2 tiles away, at most 6.3.
- [x] The Atlantean Worm is heard from afar too (the "snake boss" cue) [data: SnakeBossAmbientAudioCueEntity]; not heard by ear.
- [x] Portals showed the tiny opening star over and over instead of the steady ring (the sheet's two rows were the wrong way round) [data: PortalStart, PortalLoop]; fixed, seen. The Abiotic Factor portal has its green glow too, seen.
- [x] The orbital turret's shield is orange, follows its aim, unfolds in 0.3 s and pulses with its shots; the miner's unfolds too [data: EnergyShield; approximation: its shader]. Seen on the turret.
- [x] What cooks in a pot is saved; filters and pots seen again after a reload.
- [x] A potion's bonus adds to the same one from food [data: the ...FromPotion conditions]; Cosmic Cheese shortens stuns and snares. Tests only.
- [x] The two logos at the game's start stay out on purpose: this isn't the studio's own release.
- [x] The Core, the Commander, Nimruza and S.A.H.A.B.A.R. speak: a letter every 0.1 s and a clip of their own voice at each word (src/speech.ts) [decompiled: PugTextEffectEnunciateSyllables]; the hologram pod says one when used. Seen, the clips logged for the Core and the Commander; not heard by ear.
- [x] "Pause world" stops arms, belts, drills, collectors, turrets and flamethrowers too [decompiled: simulationDisabled]; furnaces, machines and power go on, as in the game. Seen on a collector.

## Reported by the player, 2026-12-27
- [x] Character creation: the picture behind you goes with the background; all eleven seen.
- [x] Effects (buffs and such) don't show below the health bar (seen)
- [x] Creative: yes, the game's own creative world is a 39x39 patch of dirt in endless pits too, ours is the same.
- [x] The arcane staff and the corrosion staff don't look right; check every staff (seen: every unlit shot, yours and the enemies', now shines in its own colour and lights the ground, from src/shotGlow.ts; the arcane dart points where it flies; the acid beam. The smoke, sparks and streaks behind 73 projectiles, thrown grenades and minions, bubbles on the poisoned, slowed and cursed; arrows, bolts, darts and quills use their sheet's own row for each direction, they flew sideways before; a beam no longer pulls you along when it breaks a wall. Shots with a glow map of their own have it now, seen: slime, lava, void orb, galaxite chakram, razor flake [approximation: added over the shot, and over what stands in front of it]. A trail is only mirrored in the game, never turned [decompiled: EntityMonoBehaviour.SetOrientation], as ours)
- [x] The inventory's trash slot has no trash icon (seen)
- [x] What minions reserve isn't shown on the mana bar (seen: the bar is cut off with the purple mark where it is reserved)
- [x] God mode: yes, it kills in one hit in the game too.
- [x] Instruments: no music menu, the controller doesn't work for it, check every instrument's sounds; a note may go on too long (the menu and the controller came before; all six compared with the game's code: same tones, pitches and 24 drum sounds, a note ends 0.2 s after its key is let go and when the window loses focus; fixed: a held note starts anew when the octave button changes. Not heard by ear; that last one not tried with a controller)
- [x] The fire ash minion doesn't visibly set monsters alight (seen: flames on what it hits; the mite now trails fire, every minion has its trail and soft light. As in the game a minion only goes for what is after you, what was just hit, or what you send it at)
- [x] Controller and keyboard: check every control (all compared with the game's maps [data: Rewired Input Manager]; the controller already matched. Fixed and tried with a made-up pad: no slot change while the torch key is held or an instrument is played, no bag, map or quick stack while playing one, the slot sound, the middle button shows the other ring, Backspace, E and WASD in the menus. Open: a real controller; Q, F, R, S, Shift and Delete can't be rebound)
- [x] The menus: the chosen option's letters hop in a wave [decompiled: PugTextEffectMenuOption] and a flickering blue glow follows it on the title
      [data: Background_TITLE Button Highlighter; approximation: a soft band for the flare's picture]. Seen, with the dust and the Core's streaks. The glow's own sparks
      start left of a 16:9 screen, so they are left out.
- [x] Things missing around the levels (skills) (every fifth level says "New talent point available in ...!" with a shine and a tone of its own, seen; "+ 1 mining" stands below you with a window open; the level's threshold could be one point short. The skill window and talents match the game's code)
- [x] The big arrow button in the equipment window can't be clicked (seen: it opens the stats list)
- [x] The map isn't finished (compared with MapUI: portals and waypoints are dimmed unless you stand at one, a portal that isn't ready shows too, seen dimmed; its "not ready" words and the bright marks while traveling not seen. Left: the pointer being drawn to marks with a controller)
- [x] The map and the inventory can be open at the same time and shouldn't be (seen: opening one closes the other)

## Reported by the player, 2026-12-27, second list ("I'll find more soon"; "check" = not sure it's wrong, compare with the game first)
- [x] Characters are tied to a world and shouldn't be (they weren't: any character goes into any world with what it carries, and the world stays as it was: tests/saves.test.ts. Fixed on the way: the character list never showed the souls it has [data: SaveSlot.prefab]; not seen on the list yet)
- [x] The boss statues by the Core: opening one should show a slot for the boss's item with the item as a black outline, not the item itself (seen, empty and filled. Open: its FlareElements glow and puffs)
- [x] Fireflies don't look right, probably because they give no light (seen: they shine now. The game's own flies light nothing around them either [data: Firefly.prefab])
- [x] The ones in the walls (ore, gems) don't have their sparkle (seen)
- [x] Controller: quick stack should be R2 / ZR + B or X (seen, with the bag open and closed; d-pad left (the game's own) works too)
- [x] Check the enemies' animations; the mushroom's charge looks strange (it did: it only had its walking pictures. The first larva, slimes and mushroom now have all of theirs, src/firstFoes.ts; a hit flashes red, healing green, a minion's target blue, the closed big mushroom yellow with a clunk, src/flash.ts; a charge stops aiming just before it goes, and one that misses runs on the spot for a second; pets sit, stretch and so on when idle. Seen, but for the blue one)
- [x] Some settings do nothing or the wrong thing; the settings overlay doesn't look right (done: light quality now changes shadows and flicker at every step, Ground fog added; the pages match the prefabs. Open: comparing Low to Very high in pictures) (measured in pictures by the Core: light Low changes 15% of the picture, Medium 5%, Very high hardly differs from High; brightness, colours and reflections clearly act. Measured in a scene with walls, water, moss and stations, against 0.2 to 0.3% flicker: shadows off 1.2%, occlusion low 2.9% and medium 1.3%, ground fog 5.5%, light Low and Medium 22%. Water moves on 4.5 / 2.8 / 1.9% of the picture on High / Low / Off. Very high light and bloom hardly show, and by the game's numbers they shouldn't: a few more shadow steps, and only what is brighter than 1.9 blooms [decompiled: CameraManager])
- [x] The blue hover box doesn't work right when hovering over things (only for placing, hoe, shovel and the like, as in the game)
- [x] Check how breaking the ground looks (matches: same dust and debris; blasts do dig up bare ground in the game [decompiled: ExplosionDamageSystem])
- [x] Explosive walls: the pulse before they blow and the blast itself look off; check the bombs' animation too (a hit takes 1 health at most, so a wall always pulses its whole fuse, it blew at once before; its blast comes 0.2 s after it is gone, 0.1 when another blast broke it; the forest wall's two rings of four more blasts; the red goes with the wall; bombs flash red, not white. Seen, but for the bombs' flash. [approximation: the shader's red is laid over the wall; where the game applies it wasn't found])
- [x] The messages at the bottom left (src/messages.ts) [decompiled: ChatWindow]: new item, caught, extra and gained items, talent point, soul, pet level, worn gear on dying, a lost hardcore character, in the item's rarity colour, 4 s each. Seen: the talent point's. "... defeated!" over a boss is gone, the game has none. The Core's whisper is in too (12 s). Left out: dying of hunger, which no code read here shows
- [x] An empty chest was found: a real bug. Crafting or a quick stack near a chest nobody had opened yet wrote it down as empty; now it is filled first (chests already emptied in a saved world stay empty)
- [ ] How everything is placed in the world feels wrong, in structures too (compared: 20515 objects in 406 rooms are read right, mirrored rooms follow the game's sums; the 45 objects that stand between tiles are drawn there now, seen with a sapling and a glow tulip; their light boxes go with them; what blocks still takes up whole tiles, and nothing of it is saved. Wants an example place)
- [x] The drops don't feel right (compared: pop, float, pull and spread already use the game's numbers)
- [x] Furnace: the sparks from its top look wrong; the output slot should show some outline of the bar, not a blank slot; the ore should only go once the bar is done (seen: the smoke no longer piles up to a white blob, as the game tones its sum down; the outline and the ore work. approximation: "screen" blending for that curve)
- [x] Check: floors may break with other things than the shovel (they do in the game too: picks, hammers and bare hands, not swords)
- [x] The furnace's glow shows through characters; look for others that do (seen for the furnace and the objects' glows. Open: shots, bosses' and creatures' own glows still lie over what stands in front)
- [x] Holes all over the world: should they be there? They look very wrong, also from behind a wall when seen from another room (they belong there. Now with 3 tiles of cliff and drifting mist (src/pitFog.ts), and black in the dark; before, their background was dark grey and showed through walls. Open: the mist takes the floor's light, not the light at its own depth)
- [x] The cooking menu is missing (seen: the book with its count of recipes, its three filters and filling the pot from it. Open: holding a button to repeat)

## Reported by the player, 2026-12-28

- [x] Text wiggles now (since the last push?) (my mistake, taken out: the game's code can make the chosen line's letters hop, but it is switched off everywhere [data: isDanceWhenSelected 0]. The glow behind the chosen line now is the game's own flare, brightest at the left edge)
- [x] The menu should first show the "press any button" screen, then start, quit and so on (done, with the copyright line only there [data: Title.unity]; both screens seen)
- [x] The character turns to face the mouse while the inventory is open (stands still with a window or the map open [decompiled: isSteeringBlocked]; seen with the bag open)
- [x] The levels in the skills window look wrong, dull (five icons had the wrong colour and there was a fourth column; now UIManager.skillColors and 3 columns, seen. Before: numbers, bars, colours and hover text compared with SkillUIElement: no difference found; the xp each level needs was fixed in 2a38759, maybe after the player looked. Ask what looks wrong)
- [x] Some items are too big on the ground and in the hand (seen: twisted agate; maybe meant to be) (twisted agate is right: one 16 x 16 picture for bag, hand and ground [data: icon = smallIcon]. The others go by the game's own small pictures)
- [x] Check that off-hand items work right (the swift feather didn't look right when used) (the feathers now throw the game's streaks instead of dirt [data: Player.prefab DashEffects]; how far and how long compared with the code. and the dirt puff with them. All off-hand items compared with UseOffHand: the Remote Boom Clicker did nothing, now sets off remote explosives within 8 tiles; the hook shoves enemies aside and stops at bosses; the teleport has its own sound; casual characters get 0.4 s to parry and no wait between potions. Seen working in the browser: shield (a hit of 36 became 10, none on a parry), feather, hook, rift lens, boom clicker)
- [x] The map shows a lot more than was explored, and it fills in by square blocks, which looks weird (single lit tiles within 7, and walls beside them [decompiled: MapUpdateSystem]; seen. What a character has already uncovered stays. See mapCells.ts)
- [x] Fireflies still look off and don't glow (swarms now wander [data: RandomWalkState 5 to 8 tiles, speed 6]; they shine but light nothing up in the game either: no light in the prefab, its lights module is off)
- [x] Controller: R2 + X is also what puts armor on; check the other buttons for such clashes (works pressed at once too, and R2 only moves a thing after a short press; the cross's up and down for the hotbar rows were swapped. tests/gamepadButtons.test.ts; not tried on a real controller)
- [x] Ore shouldn't show in the walls the way it does; the sparkle should be there (the game shows it too: ore on a wall's top takes the light around it, plus a faint glow within 2 tiles of you [disassembled: Amplify/WallResource]; ours has the same numbers)
- [x] The furnace's smoke at the top still shows through characters (goes behind whoever stands in front, as do all glowing particles; seen)
- [x] The walls still don't look quite right (maybe) (the player says it's done, 2026-12-28. Before: nothing found to differ in the pictures taken; needs a picture of the spot)
- [x] Equipment window: opening one arrow should close the other (stats, pet and pouches close each other [ours: in the game the pouches stay open]; stats and pouches seen)
- [x] Quick stack's hover text in the inventory seems to miss information (name and description from the game's texts, for all four buttons)
- [x] Hitboxes: above a crafting table and the like there is a gap you can't move through (you are 0.7 wide and 0.4 deep now [data: PlayerGhostEntity's shape] and drawn 1 px lower; measured 0.2 above and below, 0.35 beside. Before: measured: you stop 0.2 tiles from the bench's tile, as in the game (player radius 0.2, bench 1 x 1). Not found: a gap you can't pass; needs the spot)
- [x] The hotbar's arrows are backwards: up goes down and down goes up (the controller's cross was backwards, fixed. The arrows on the screen do what the game's do: up = the row above, from the first to the last)
- [x] The markers don't look right, flat, wrong ones to start with (starting shapes fixed, seen; the ones not chosen are shown at a quarter in the game too [decompiled: ApplyPresetVisuals]. Before: pictures are the game's own (map_markers); needs a picture of what looks wrong)
- [x] Holes still look off; picture: from a room, a hole beside it shows the wall in it (circled in red) (the game's: three tiles of the ground's side, then mist [data: tileset_main layer 9]; in the picture that is the side of the ground, not a wall)
- [x] Plants and other things stand inside rocks (the player says it's done, 2026-12-28. Before: no overlap found among the 21 big objects looked at near the Core, and small plants only go on empty floor; needs the spot)
- [x] The blue outline box lies over the block, when placing and otherwise; check whether the game does that (pictures) (it lies on the ground in the game, so what stands there hides it [disassembled: Amplify/PlaceIcon: ZTest LEqual]; seen with a bench)
- [x] Breaking walls seems a little off (the player says it's done, 2026-12-28. Before: a mined tile stays bare now, before, stones and grass came up there [decompiled: EnvironmentalDecorationUpdates]; ask if something else is off)
- [x] Tin ore may be showing as iron ore (yes: ore's picture goes by its own tileset, tin's is LarvaHive's sheet; seen)
- [x] A glowing plant's light stayed behind or jumped aside when you brush past it (it sways with the plant; seen)
- [x] Straight black slits beside walls in narrow tunnels (the sides of the walls are drawn there now; seen)
- [x] Ore's sparkle should show as far as you can see, without the ore (it does, to both edges of the screen in the dark; seen)
- [x] Placed things don't look right against the wall (benches, furnace, pot and chests stood 1 to 4 px too low; heights from their prefabs, PROP_FOOT; seen under a wall)
- [x] Holding the button on a recipe should go on crafting (after 0.35 s, then every 0.1 s, a dish every 0.05 s [decompiled: RecipeSlotUI, CookBookRecipe]; measured with the mouse; the controller's A is held now too, not tried on a real one)
- [x] A bigger blue box should be several small ones (one per tile [data: PlaceObjectSlot SR Tiled]; seen with a 2 x 2 hoe)
- [x] The blue box shouldn't go over the player (it goes behind; seen)
- [x] In a low window (1264 x 625) the top of the character window with its tabs is cut off (the UI is a size smaller when the window is too low for it; uiScale in phone.ts, tests/uiScale.test.ts; phones already went by their height)

## After the reports, 2026-12-28
- [x] Lava was drawn over whatever stood on it (boats, creatures, bosses, walls below it); now it is cut out round them (drawFront in src/game.ts, uFront in src/water.ts) [approximation: anything drawn over a lava tile stands before it]. Seen: S.A.H.A.B.A.R. and a wall.
- [x] S.A.H.A.B.A.R. splashes when it steps into water or lava and stands 0.6 deeper; one big splash when it falls into lava, 2000 a second there [decompiled: RobotBossLeg, RobotBoss]. Seen in lava; not heard by ear.
- [x] A controller's pointer on the big map is pulled to the markers [decompiled: MapUI; data: markerAttractionCurve]. Tests only, no real controller.
- [x] Souls tab: the game's own words, a switched-off soul 30% see-through [decompiled: SoulsUIElement]. Seen.
- [x] The Core Eye shows ore further off in the game's way [disassembled: Amplify/WallResource]; the pulsing marks we had made up are gone. Seen.
- [x] The hologram pod's window opens with E (seen, right up against it: its reach is 1 tile).

## The search through the game's files (what ours still lacked)
- [x] Seven pets whose eggs dropped but couldn't hatch: Hoppet, Azeos Jr., Dave, the Electro-Pet, the magic one, the cat that hits, Momo (src/pets.ts, tests/morePets.test.ts) [data: Pet*Entity; decompiled: the pet states].
  Seen: all seven; all but the magic one (it only helps) hurt an enemy; Azeos Jr.'s shot breaks into shards. Not seen: opening their eggs, their talents one by one; not heard: their sounds.
- [x] Pets lunge as they strike [data: moveForceForward; decompiled: MeleeAttackStateSystem].
- [x] The mount's window when you open your bag while riding: its name, stay / follow / roam, saddle off [data: MountUI; decompiled: MountUI, MountCommandStateCD]. Seen, all but roaming.
- [x] Cocoons hatch 3 s after you come within 5 tiles; the empty one stays; broken, critters come out half the time [data: HatchWhenPlayerNearbyStateAuthoring, SpawnOnDeathAuthoring; decompiled]. Seen.
  It used to let its larvae out when broken.
- [x] Wells and washbasins fill buckets and watering cans (the mold well: mold water); lava doesn't go in a can [data: WaterSourceAuthoring; decompiled: PlacementHandlerWatering, PlacementHandlerBucket]. Seen with a bucket.
- [x] A hit on the three giant shells knocks their necklace out; they no longer open like a chest [data: DropAllItemsOnHitAuthoring]. Seen emptied by a sword.
- [x] Creatures heal by their own share out of combat; worms, cocoons and critters not at all [data: hasHealthRegeneration, healthIncreasePercentPerFiveSeconds]. It was 50% for all.
- [x] The Harpoon Gun's harpoon flies out and back [data: speedCurve1; approximation: straight back]. Seen.
- [x] Compared and complete: objects (what is left is debris and helpers), crafting stations and recipes, music, seasons, the in-game windows. A boat in lava looks right.
- [x] Enemies follow your scent trail (src/scent.ts): your tiles smell for 55 minutes; every 3 to 6 minutes one over 26 tiles off, of a kind you killed since, calls a group and they follow for a minute [data: SpawnGroupTable; decompiled: PheromoneSystem, PheromoneStateRequest, SpawnGroupSystem]. Seen with a caveling round a corner, and it saves. [approximation: the new ones of the group set out at once]. The DesertBrute follows too in its data, but nothing found places it.
- [x] Cavelings, big larvae and mining robots break what they walk into, 50 / 90 / 50 swings in a life (src/smash.ts, tools/extract-smash.cjs) [data: DamageObjectStateAuthoring, cantAttackTags]. Wood walls, painted walls, ruins, the hive and pots are safe from them; stone from big larvae. Seen for all three.
- [x] A raptor that sees you comes up to sniff you, once in 15 minutes [data: ChasePlayerSubStateAuthoring]. The baby seen too.
- [x] Mushrooms (three kinds), kelp and water lilies come back over time, like the creatures [data: EnvironmentSpawnObjectsTable respawnObjects].
- [x] Compared: all 180 loot tables (every item is known here), every enemy's health and loot table, what the biome rules place and bring back, and which attack states each of the 119 read creatures has. The attack numbers were read out of the files again: no difference.
- [x] Structures looked through again: of all the objects the game's rooms list, 22 had nothing here. Eleven are now in, in new worlds only (WorldInfoFile.rooms 2): the old race tracks' ten own karts [data: RuinKartEntity_RacingTrack*] (seen on two tracks, and E gets in) and a Mold Shell in a melody room (seen). The other eleven are bosses, event terminals' and echo maps' marks, which have code of their own. In six rooms of a made world every object stood on its own tile. Not done: a side by side with the same room in the real game.
- [x] The bug net catches fireflies and the shovel lifts jellyfish; what you take stays gone and new ones come over time [data: CritterAuthoring, JellyFishEntity DiggableAuthoring, respawnObjects]. Seen (one red firefly came back; the jellyfish's own return not seen).
- [x] Bosses burn, as in the game, which leaves them out of stuns and charms only [decompiled: EntityUtility.CalculateDamage]: from your talents, pets, minions, fire on the ground and the fire aura. The Electro-Pet's and the spectral hand's rays hurt a boss that fights already. Seen on Glurch and S.A.H.A.B.A.R. with the fire lit by a test, not yet through a weapon. [approximation: one fire for a whole boss; talents' extra damage on burning ones reads the boss]
- [x] A room's item may lie on something flat (the Mold Shell on its mold vein never showed). Seen, and picked up.
- [x] What stands in the pits: all ten kinds (dirt, stone, tree, temple and metro pillars, lava, crystal, alien, passage, oasis) [data: Stalagmite.prefab, OasisStalagmite.prefab, 3.3125 tiles down; decompiled: Stalagmite.cs]. Their tips come out of the mist from the second tile of a pit on; the near rim hides them; a shovel lifts them. Seen: every kind in a dug pit, and dirt, stone and tree ones in the world's own pits. In a room a metro pillar used to turn its pit into floor. Explored places that were changed keep their saved look. [approximation: the thin mist lies over all of them, their light is the floor's, dimmed] [open: they can stand in water in the game]
- [x] Skins set on the sprite object itself are read for the 11 objects where that is right (Upgrade Forge, desert and desert temple pots, metal barricade, a throne; seen). Left out: the hive chest, which would become the Relucite one [guess]. Their shadows too.
- [x] Figurines and rose bouquets stand as their own item picture, shadow too [decompiled: Trophy.cs]; pets', farm animals' and mounts' item pictures are coloured in every list; a tool's area shows one box per tile again after its size grows. All seen. [open: an animal's own coat isn't kept with its item]
- [x] The light 'you can use this' edge is on everything E works on: also vehicles, animals, all merchants, pets, graves, the Core (its upper part), statues (upper part) and the Core's waypoint; none on the Ancient Fountain [data: InteractableObject optionalSpriteObjectOutlines / optionalOutlineControllers]. It is placed after everything has moved (seen on a walking cow, 240 frames).
- [x] From the playthrough to the wall: sensors, dynamo (a sword hit lights a lamp for a second), pressure pedestals keep their part, fireball staff's charged shot, chaos staff's shots, upgrade forge's second box, text margins, the wall's dust as it sinks [approximation: the game's is in a shader that isn't in the export]. All seen.
- [ ] From the playthrough, left as an approximation: see the items tagged so above; sounds were not heard by ear.
- Left out on purpose: achievements (Steam only, no screen in the game), the rolling credits.

## Asked for during the playthrough (fix once the playthrough is done)

- [x] Ghorm's ring has slime splotches along it now, in new worlds only (WorldInfoFile.rooms).
- [x] Glurch's arena is the game's own room now (SlimeBossScene, optional file; new worlds only); the Ivy, Morpha, Igneous and hive arenas checked: slime in spots, as in the game's rooms.

## Seen on photos of the real game, 2026-12-29

- [x] The question mark in the opening stands a tile higher, right over your head, with the lower bounce (FloatUpShort).
- [x] Your eyes shine a little by themselves, so they show in the dark (Player defaultEyeEmissive 0.2078). [open: seen facing you in the full dark]
- [x] Windows by their theme: titles dark on a paler copy, stone windows for the furnaces and machine benches, no dark square behind recipes, worn things and pouches; what you can't make is half seen through (0.5).
- [x] The trash slot is green; the pouch button is a narrow tab like the two beside it; the mouse pointer has its three shades.
- Already right: the held torch's light (6 tiles, 0.7; the photo is brighter than the screen), the bag's layout, the button hints.
