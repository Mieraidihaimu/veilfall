# Veilfall

[Play Veilfall](https://mieraidihaimu.github.io/veilfall/)

Fight Veyr, Iskra, Torven and Nyx alone or in two-player co-op. Each has two phases. Select any boss or move on after a victory. Each encounter restores health, stamina and flasks. Share the game link to play with a friend. The single-file edition at `dist/Veilfall.html` also opens directly in a browser. To serve the game locally, run `python3 -m http.server 8416 --directory dist`.

## Play together

One player chooses Host Game. The other chooses Join Game and types the six-character code. Both players need the updated build. Once connected, the host chooses a boss for both players. Keep the host tab active. A or D moves, J strikes, K performs a heavy attack, Space rolls and F consumes a flask. Leave stamina for a roll as the gold line fills. Stand near a fallen ally without attacking for 1.5 seconds to revive them. The team can revive again after six seconds. Escape pauses solo play only.

PeerJS Cloud handles room discovery and signaling. The manual connection option exchanges WebRTC offers and answers by copy and paste. Both modes use Google and Cloudflare STUN for address discovery. Only connect with trusted players, as connection details can reveal network addresses. Gameplay runs on a direct WebRTC data channel. No relay is configured, so restrictive NAT or firewall settings may prevent a connection. The host simulates combat at 60 Hz and sends snapshots to the guest. A disconnect ends the session.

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

The plain JS sources, styles, fonts, audio synthesis and art are in dist. No package installation is needed. Run `node test.mjs` for deterministic combat checks, co-op hazard tests and simulated controller inputs. Run `node portable.mjs` after changing any game files to rebuild the self-contained edition. PeerJS 1.5.5, Cinzel and EB Garamond licenses are included alongside the assets and embedded in the single-file edition.

## Publishing

GitHub Pages serves the root of the `gh-pages` branch. To publish an update, run the tests and rebuild the standalone edition, then commit the changes to `main` and push:

```sh
git push origin main
git subtree push --prefix dist origin gh-pages
```
