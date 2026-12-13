# Veilfall

[Play Veilfall](https://mieraidihaimu.github.io/veilfall/)

Fight Veyr, Iskra, Torven and Nyx alone or in two-player co-op. Each has two phases. Select any boss or move on after a victory. Each encounter restores health, stamina and flasks. Share the game link to play with a friend. The single-file edition at `dist/Veilfall.html` also opens directly in a browser. To serve the game locally, run `python3 -m http.server 8416 --directory dist`.

## Walk the path

Choose **Walk the path** or **Boss only** above the boss portraits. With a keyboard or controller, move up from the top row to change routes. Boss only starts the original duel. On the path, move right, defeat the guards and walk to the glowing shrine. A Hollow staggers on any hit. Use a heavy attack to interrupt a Warden.

Each knight chooses one skill at each shrine. Both knights recover health, stamina and flasks when the party moves on. The first choice applies to the next pair of guards and the boss. The second applies to the boss. Check the game menu to review your skills. A retry or a new boss starts a fresh run.

| Shrine | Skill | Benefit | Trade-off |
| --- | --- | --- | --- |
| Blades | Frenzy | Strike damage 39 → 56 | Heavy damage 87 → 65 |
| Blades | Sunder | Heavy damage 87 → 120 | Heavy stamina cost 34 → 40 |
| Blades | Blood Pact | Heal 5 HP for each enemy hit | Flasks 3 → 2 |
| Ash | Fleetfoot | Roll stamina cost 23 → 12 | Flask healing 48 → 32 HP |
| Ash | Ironhide | Take 25% less damage | Stamina recovery 31 → 24 per second |
| Ash | Overdrive | Stamina recovery 31 → 46 per second | Take 20% more damage |

## Play together

One player chooses Host Game. The other chooses Join Game and types the six-character code. Both players need the updated build. Once connected, the host chooses a route and a boss for both players. Either knight can reach the shrine once the guards fall. Play resumes after both players choose. Keep the host tab active. A or D moves, J strikes, K performs a heavy attack, Space rolls and F consumes a flask. Leave stamina for a roll as the gold line fills. Stand near a fallen ally without attacking for 1.5 seconds to revive them. The team can revive again after six seconds. Escape pauses solo play only.

PeerJS Cloud handles room discovery and signaling. The manual connection option exchanges WebRTC offers and answers by copy and paste. Both modes use Google and Cloudflare STUN for address discovery. Only connect with trusted players, as connection details can reveal network addresses. Gameplay runs on a direct WebRTC data channel. No relay is configured, so restrictive NAT or firewall settings may prevent a connection. The host simulates combat at 60 Hz and sends snapshots to the guest. A disconnect ends the session.

## Scoreboard

Open **Scoreboard** from the main menu or after a fight. Solo and Co-op track wins, losses and fastest victories separately for each boss and route. Path times include the walk and guard fights. The clock stops while choosing skills. Previous records are under Boss only. Select a defeated boss to see your five fastest wins with remaining HP and flasks. Co-op shows team totals. Only finished fights count.

Records are saved in the current browser. The hosted and standalone editions keep separate scores. If browser storage is unavailable, new results last for the current session.

## Battle music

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

The plain JS sources, styles, fonts, audio synthesis and art are in dist. No package installation is needed. Run `node test.mjs` for deterministic combat checks, shrine and skill tests, co-op hazard tests and simulated controller inputs. Run `node portable.mjs` after changing any game files to rebuild the self-contained edition. PeerJS 1.5.5, Cinzel and EB Garamond licenses are included alongside the assets and embedded in the single-file edition.

## Publishing

GitHub Pages serves the root of the `gh-pages` branch. To publish an update, run the tests and rebuild the standalone edition, then commit the changes to `main` and push:

```sh
git push origin main
git subtree push --prefix dist origin gh-pages
```
