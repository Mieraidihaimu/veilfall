# Veilfall battle score

**Eclipse March** accompanies Veyr and Torven. **Winter Choir** accompanies Iskra and Nyx. The original arrangements use S. Christian Collins’s [GeneralUser GS](https://www.schristiancollins.com/generaluser.php) instruments. Each theme has a base recording and a synchronized second-phase recording.

## Render the score

Rendering requires NumPy, FFmpeg with libmp3lame, a C compiler, the GeneralUser GS SoundFont and [TinySoundFont](https://github.com/schellingb/TinySoundFont). The game ships with the recordings and can run without the rendering tools.

From the project root on macOS, point the compiler at the directory containing `tsf.h`, then pass the SoundFont and compiled library to the score script.

```sh
cc -O3 -dynamiclib -I /path/to/TinySoundFont music/render.c -o /tmp/veilfall-score.dylib
python3 music/score.py /path/to/GeneralUser-GS.sf2 /tmp/veilfall-score.dylib
node portable.mjs
```
