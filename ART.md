# Veilfall art notes

The three new arenas and the triptych of shrine witnesses were generated with the built-in image generation tool, exported as JPEGs and composed with the existing Canvas renderer. Actors, spell effects, weather and combat poses are drawn in code. The following prompts correspond to the assets in dist.

## Combat pixel grid

These checks apply to the playable scene, including the HUD, portraits, effects, bell labels and damage text. Menus and story illustrations keep their painted style and scalable typography. The approach follows the [eight pixel-art principles](https://mopan.ai/blog/how-to-make-real-pixel-art-games-with-ai).

| Property | Target |
| --- | --- |
| Canvas | 416 × 234 reference. Fit the largest integer zoom in physical pixels and extend the native viewport to fill unused space. At 1280 × 720 the viewport is 427 × 240 at 3×, with one physical column cropped. Portrait uses a 320-pixel width budget. |
| Scale | At reference size, 3.75 simulation units per pixel. A standing knight is about 41 px tall, a Hollow 32 px and crowned Veyr 75 px. Bridge stones repeat every 16 px. The camera reframes on portrait and wide screens and zooms out to keep separated allies visible. |
| Layers | Index the painted backdrop once per size and arena, with reduced contrast. It tracks 12% of camera travel. The foreground follows the bridge and the HUD stays fixed. Offset the nearest-neighbor blit by the camera remainder rounded to a physical pixel. |
| Materials | Eight ramps of eight inks in `dist/pixels.js`. Steel for plates, brass for trim, crimson for damage, frost for ice, dusk for magic, verdigris for stamina, mist for distance and dawn for warm light. Upper-left key light. Use hard shade boundaries, stepped glows and bright attack edges. |
| Cleanup | Rasterize at native size. Map RGB555 to the nearest palette entry and discard alpha below 112. Every surviving pixel is opaque. The original illustrated sources remain intact. |
| Lettering | Seven-pixel capitals with one pixel between glyphs. Double size for arrival and phase banners. Check Circle and Square at 1×. |
| Timing | Simulate at 60 Hz. Use eight gait poses, eight roll poses over 530 ms and 8 Hz cloth motion. Commit to the last windup pose 50 ms before contact and hold impact for 100 ms. Strike lands at 205 ms and Heavy at 510 ms. |
| Readability | Check the knight, warning banner, ground countdown and bell marker together at game size. The Veyr test requires a median grayscale gap above 45/255 between knight and sky and a range above 125/255 across the warning stripe. |

Run `node test.mjs` for pose and encounter coverage and `node browser-test.cjs` for real framebuffer checks. See the development section in README for browser setup.

## choir.jpg

Generate a brand new 16:9 panoramic landscape game environment background plate for a gothic fantasy side-scroller. High-end digital matte painting with richly textured painterly edges, dramatic atmosphere, cinematic lighting, strong depth. Pure side elevation, camera level. Exactly one perfectly flat narrow stone bridge runs uninterrupted, horizontally edge to edge across the foreground. Its walkable top is a fine luminous line EXACTLY 78 percent of the way DOWN the image. Below that, the bottom 22 percent shows dark supporting arches dropping away into darkness. No railings, no obstacles, no road into depth. Keep the entire broad middle band (45–77% height) soft luminous mist for gameplay silhouette contrast. Frame far left and right with detailed ruined arches. Strong majestic focal point in upper center. No people, no enemies, no text, no UI. The Frozen Choir. An immense moonlit glacial hollow. A gothic pipe organ carved entirely of gigantic translucent ice towers above the hanging blue fog, a circular luminous silver rose window floats behind the pipes, green auroras in a midnight blue sky, sparkling icicles and hanging chains. Snow on the low bridge.

## vault.jpg

Generate a brand new 16:9 panoramic landscape game environment background plate for a gothic fantasy side-scroller. High-end digital matte painting with richly textured painterly edges, dramatic atmosphere, cinematic lighting, strong depth. Pure side elevation, camera level. Exactly one perfectly flat narrow stone bridge runs uninterrupted, horizontally edge to edge across the foreground. Its walkable top is a fine luminous line EXACTLY 78 percent of the way DOWN the image. Below that, the bottom 22 percent shows dark supporting arches dropping away into darkness. No railings, no obstacles, no road into depth. Keep the entire broad middle band (45–77% height) soft luminous mist for gameplay silhouette contrast. Frame far left and right with detailed ruined arches. Strong majestic focal point in upper center. No people, no enemies, no text, no UI. The Ember Vault. A black cathedral forge inside a vast volcanic cavern, an impossibly large cracked golden bronze church bell suspended by colossal chains in the upper center above a pool of glowing molten gold. Thin lava falls, sparks, saturated amber haze behind the dark basalt bridge. Dramatic chiaroscuro.

## hour.jpg

Generate a brand new 16:9 panoramic landscape game environment background plate for a gothic fantasy side-scroller. High-end digital matte painting with richly textured painterly edges, dramatic atmosphere, cinematic lighting, strong depth. Pure side elevation, camera level. Exactly one perfectly flat narrow stone bridge runs uninterrupted, horizontally edge to edge across the foreground. Its walkable top is a fine luminous line EXACTLY 78 percent of the way DOWN the image. Below that, the bottom 22 percent shows dark supporting arches dropping away into darkness. No railings, no obstacles, no road into depth. Keep the entire broad middle band (45–77% height) soft luminous mist for gameplay silhouette contrast. Frame far left and right with detailed ruined arches. Strong majestic focal point in upper center. No people, no enemies, no text, no UI. The Violet Hour. A surreal upside-down city of gothic spires suspended like stalactites in the night sky above a sea of lilac fog, a luminous crescent moon, ribbons of starlight, countless tiny golden lanterns floating up, distant flocks of birds. Wisteria cascading over side ruins. Purple and deep indigo with gold and radiant opalescent lavender.

## witnesses.jpg

A horizontal triptych for a dark fantasy video game's dialogue portraits. Landscape 3:1, exactly THREE equal width square panels flush against each other, no borders, no text. Three different people, each a tight centered head and shoulder portrait against dark smoky background, visible face center in each third, striking three quarter poses, detailed hand painted gothic fantasy concept art, painterly dark oil textures, atmospheric rim lights, expressive luminous eyes, warm gold highlights and deep black shadows. Left third: a wiry older ferryman woman with warm dark brown skin, deep smile lines and silver dreadlocks under an enormous weathered saffron hood, a dangling gold coin earring,lit from below by a lantern. Middle third: young adult male deaf bellfounder, pale freckled face with soot across his nose, fierce wild red hair, brass ear protectors and leather apron, orange forge firelight. Right third: a mournful ghost woman with a translucent white lace veil, long flowing white hair and luminous white eyes staring directly at us, deep blue shadows and teal spectral light.

## Six-chapter 2D release

The built-in image generation tool produced the following two original sheets. The browser crops them at draw time. The combat figures, attacks, falling poses and bells use Canvas geometry.

### dist/faces.jpg

Square atlas of EXACTLY 16 different fantasy creature head and shoulders portraits, perfectly regular 4 by 4 grid of equal square cells, edge to edge, no gutters or borders or text. For an original dark fantasy RPG. In every square show one expressive tightly framed three-quarter face centered, fills cell with forehead to shoulders visible against a richly colored misty dark background. Stunning painterly detail, strong warm gold rim light and crisp luminous eyes, old master oil painting, vivid jewel hues, bold iconic shapes readable even as tiny icons. Exact reading order:
Row 1: (1) silver gothic knight in a fully closed steel helm with blazing golden eye slit and red scarf, (2) evil black armored king with spiked gold crown on black helm and orange eyes against a fiery red eclipse, (3) pale blue female frost seer wearing crown of ice crystals, (4) towering dark bronze armored molten titan with two huge horns and lava glowing from cracks.
Row 2: (1) sinister shadow reaper under a purple hood with glowing lavender eyes, (2) forest lord with gold carved stag skull mask and branching antlers in emerald green woodland, (3) radiant avenging angel with white feather wings and a closed ornate gold mask with a blazing golden halo against crimson sky, (4) silver knight in a fully closed steel helm with a blue scarf and icy blue eye slit.
Row 3: (1) ragged undead swordsman in dark brown cowl, (2) armored hollow warden with brass spiked helm, (3) mysterious tide witch with wide pointed crooked hat and teal glowing eyes, (4) white mask of a floating lilac ghost.
Row 4: (1) fierce scarlet dragon, (2) white eagle-headed griffin, (3) dark brown minotaur with gold nose ring, (4) green reptilian basilisk with leaf green crest. No lettering or decorations.

### dist/realms.jpg

A square diptych, TWO panoramic 2:1 landscape painted game backgrounds stacked directly one above the other, exactly equal halves, no border. Each half is a separate gothic fantasy side scrolling game stage. High-end digital matte painting, atmospheric cinematic light, rich detailed painterly textures, dramatic scale and depth. NO characters or UI or text. In EACH of the two panels the ONLY foreground element is a perfectly flat straight thin horizontal dark old stone bridge going from left edge to right edge with NO railings and NO obstructions, walkable surface at exactly 78 percent of the way down EACH half. Below the bridge, dark stone arches drop into an abyss. Pure side elevation. Keep area just above bridge bright with soft luminous mist.
TOP half: the Orchard of Vows, a colossal ancient twisted sacred tree with glowing golden sap and tiny hanging gold bells, roots tangled around mossy gothic ruins, golden shafts of light in a deep emerald green forest, drifting fireflies and teal waterfall mist.
BOTTOM half: the Crown of Dawn, a celestial cathedral city of soaring white gothic bell towers and distant spires breaking through seas of pink clouds with a glowing fiery golden solar halo high in the center of the red and coral sky like a great ring of fire, cream luminous mist below, black banners on sides. No dividing strip.

### dist/faces2.jpg

The second portrait sheet was generated with `faces.jpg` as the style reference. It is a 4 by 4 grid of original characters, in reading order: Maelis, Grusk, Evren, Gargoyle; Lantern Wisp, Pikeman, Crypt Archer, Barbarian; Mace-bearer, Witch, Ranger, blue Barbarian; blue Mace-bearer, blue Witch, blue Ranger, cracked bell (unused). The blue portraits mark the ally in co-op.
