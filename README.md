# Veilfall · The Thirteenth Toll

[Play Veilfall](https://mieraidihaimu.github.io/veilfall/)

Lowtown drowned thirty years ago. This morning a wet invitation arrived for your sister’s wedding. She was in the church when the water came in.

Choose **Play Solo → Walk the path** or host a co-op room. The **Chronicle** keeps the testimony of Mara the ferrywoman, Cal the bellfounder and Linn the bride. Select the question beneath a portrait to hear more. Defeat each path boss to recover a relic. All four open the belfry, where you can decide how the story ends. Revisit the belfry to explore the other ending.

| Chapter | Place | Encounter |
| --- | --- | --- |
| I · The Last Crossing | The Shattered Span | Interrupt Wardens with a heavy strike. |
| II · The Missing Verse | The Frozen Choir | Step outside the Tide Witch’s circles. In co-op, she marks both knights. |
| III · A Heart of Brass | The Ember Vault | Close in and roll through the Ash Dragon before she exhales. |
| IV · Something Borrowed | The Violet Hour | Watch where the Bell Ghost appears. Interrupt it before the sweep. |

An **Echo** rings when an attack connects during the first 0.15 seconds of a path roll. The next hit gets 30 bonus damage. One charge carries across shrines. A fresh run resets it.

Each browser saves its own clues, relics and ending, including in co-op. A failed run keeps conversations you reached. If storage is blocked, progress lasts for that session. Boss only skips the story and Echo mechanic.

Fight Veyr, Iskra, Torven and Nyx alone or in two-player co-op. Each has two phases. Select any boss or move on after a victory. Each encounter restores health, stamina and flasks. Share the game link to play with a friend. The single-file edition at `dist/Veilfall.html` also opens directly in a browser. To serve the game locally, run `python3 -m http.server 8416 --directory dist`.

## Explore in 3D

Move with **WASD**, the arrow keys, the left stick, the D-pad or the touch joystick. Your knight faces nearby threats automatically. Roll in the direction of travel or use the side of the arena to escape a telegraphed attack. The camera tracks your knight and frames the boss during a duel. WebGL draws the 3D world. A basic overhead view is available when WebGL cannot start.

Each approach has an optional side bridge. Follow the map to the two amber dots, activate the seals and approach the pale reliquary to claim a bonus for both players. The main route continues to the right. The side court is safe from pursuing guards.

| Chapter | Trial | First court | Second court |
| --- | --- | --- | --- |
| I | Step on both seals | Strike +4 | Damage taken −4% of base |
| II | Stand still on each for one second | Stamina recovery +3/s | Flask healing +6 |
| III | Heavy attack while on each seal | Heavy damage +8 | Heavy cost −4 |
| IV | Light both within four seconds | Roll cost −3 | Echo damage +15 |

**Character** shows your saved knight, stats, talents and hidden relics. Drag the model to rotate it. Select a talent for its effects or a recovered relic to hear its story. The pause menu shows your current build.

## Walk the path

Choose **Walk the path** or **Boss only** above the boss portraits. With a keyboard or controller, move up from the top row to change routes. Boss only starts the original duel. On the path, move right, defeat the guards and walk to the glowing shrine. A Hollow staggers on any hit. Use a heavy attack to interrupt a Warden.

Each knight chooses one skill at each shrine. Both knights recover health, stamina and flasks when the party moves on. Each talent and hidden relic stays with that knight across chapters, retries and browser reloads. Distinct effects add together, including trade-offs. Choosing a learned talent keeps the same build. The numbers below describe a first purchase from base stats. Boss only always uses base stats. The hosted and standalone copies have separate saves.

| Shrine | Skill | Benefit | Trade-off |
| --- | --- | --- | --- |
| Blades | Frenzy | Strike damage 39 → 56 | Heavy damage 87 → 65 |
| Blades | Sunder | Heavy damage 87 → 120 | Heavy stamina cost 34 → 40 |
| Blades | Blood Pact | Heal 5 HP for each enemy hit | Flasks 3 → 2 |
| Ash | Fleetfoot | Roll stamina cost 23 → 12 | Flask healing 48 → 32 HP |
| Ash | Ironhide | Take 25% less damage | Stamina recovery 31 → 24 per second |
| Ash | Overdrive | Stamina recovery 31 → 46 per second | Take 20% more damage |

## Play together

One player chooses Host Game. The other chooses Join Game and types the six-character code. Both players need the updated build. Once connected, the host chooses a route and a boss for both players. Either knight can reach the shrine once the guards fall. Play resumes after both players choose. Keep the host tab active. WASD moves, J strikes, K performs a heavy attack, Space rolls and F consumes a flask. Leave stamina for a roll as the gold line fills. Stand near a fallen ally without attacking for 1.5 seconds to revive them. The team can revive again after six seconds. Escape pauses solo play only.

PeerJS Cloud handles room discovery and signaling. The manual connection option exchanges WebRTC offers and answers by copy and paste. Both modes use Google and Cloudflare STUN for address discovery. Only connect with trusted players, as connection details can reveal network addresses. Gameplay runs on a direct WebRTC data channel. No relay is configured, so restrictive NAT or firewall settings may prevent a connection. The host simulates combat at 60 Hz and sends snapshots to the guest. A disconnect ends the session.

## Scoreboard

Open **Scoreboard** from the main menu or after a fight. Solo and Co-op track wins, losses and fastest victories separately for each boss and route. Path times include the walk and guard fights. The clock stops while choosing skills. Previous records are under Boss only. Select a defeated boss to see your five fastest wins with remaining HP and flasks. Co-op shows team totals. Only finished fights count.

Records are saved in the current browser. The hosted and standalone editions keep separate scores. If browser storage is unavailable, new results last for the current session.

## Voices and battle music

The game includes 35 synthetic voice clips rendered offline with Kokoro using eight voices. Listen to the introduction from Chronicle, open follow-up questions at shrines and discover voiced memories in side courts. Bosses speak at half health. Dialogue lowers the score automatically. Toggle speech independently under **How to Play → Dialogue**. All lines have accompanying text. The game makes no calls to a voice service. See [the voice rendering script](music/voices.mjs) for casting and processing.

Two original orchestral themes play during combat and build in the second phase. The music note button toggles the score while keeping combat sounds audible. See the [score notes](music/README.md) for the composition and rendering tools.

## PS5 controller

Connect a DualSense over USB or Bluetooth, focus the game and press a button. Use a browser that exposes a standard Gamepad mapping. The controller prompts appear when the browser detects the pad. Each player uses their own device. The left stick and D-pad navigate menus, Cross selects, and Circle goes back. On the room keypad, Square deletes a character and Triangle submits the code.

| Combat action | Control |
| --- | --- |
| Move | Left stick or D-pad |
| Strike | R1 |
| Heavy strike | R2 |
| Roll | Circle |
| Heal | Square |
| Menu | Options |

## Development

The plain JS sources, styles, fonts, audio synthesis and art are in dist. See [art notes](ART.md) for the arena and portrait prompts. No package installation is needed. Run `node test.mjs` for deterministic combat checks, shrine and skill tests, co-op hazards, simulated controller inputs, campaign saves and rendering checks. Run `node portable.mjs` after changing any game files to rebuild the self-contained edition. Three.js r160, PeerJS 1.5.5, Cinzel and EB Garamond licenses are included alongside the assets and embedded in the single-file edition.

## Publishing

GitHub Pages serves the root of the `gh-pages` branch. To publish an update, run the tests and rebuild the standalone edition, then commit the changes to `main` and push:

```sh
git push origin main
git subtree push --prefix dist origin gh-pages
```
