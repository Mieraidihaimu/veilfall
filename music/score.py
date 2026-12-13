"""Original Veilfall battle music. See music/README.md for rendering instructions."""
import argparse
import ctypes as ct
import math
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

RATE = 44100
STRINGS, PIZZ, HORN, CELLO, TIMPANI, CHOIR, MARCATO, BRASS, HARP = range(9)

# Bass and four upper voices per bar. Melody notes are
# (start, length, MIDI pitch) with time measured in eighth notes.
MARCH = [
    (38, 50, 57, 62, 65), (34, 53, 58, 62, 65),
    (41, 53, 60, 65, 69), (36, 52, 55, 60, 67),
    (38, 50, 57, 62, 65), (34, 50, 58, 62, 65),
    (31, 50, 55, 58, 67), (33, 52, 57, 61, 67),
    (34, 53, 58, 62, 65), (36, 52, 55, 60, 67),
    (38, 50, 57, 62, 65), (41, 53, 60, 65, 69),
    (31, 50, 55, 58, 67), (34, 53, 58, 62, 65),
    (33, 52, 58, 61, 65), (33, 52, 55, 61, 64),
]
MARCH_MELODY = [
    [(0, 3, 62), (3, 1, 65), (4, 2, 69), (6, 2, 67)],
    [(0, 4, 65), (4, 4, 62)],
    [(0, 3, 69), (3, 1, 67), (4, 3, 65), (7, 1, 60)],
    [(0, 5, 67), (6, 2, 65)],
    [(0, 3, 62), (3, 1, 65), (4, 2, 69), (6, 2, 72)],
    [(0, 4, 70), (4, 2, 69), (6, 2, 65)],
    [(0, 3, 67), (3, 1, 65), (4, 3, 62)],
    [(0, 5, 61), (6, 2, 64)],
    [(0, 3, 70), (3, 1, 69), (4, 4, 65)],
    [(0, 3, 72), (3, 1, 70), (4, 4, 67)],
    [(0, 4, 69), (4, 2, 65), (6, 2, 62)],
    [(0, 3, 69), (3, 1, 72), (4, 3, 77), (7, 1, 76)],
    [(0, 4, 74), (4, 2, 70), (6, 2, 67)],
    [(0, 3, 65), (3, 1, 67), (4, 3, 70)],
    [(0, 3, 73), (3, 1, 74), (4, 4, 73)],
    [(0, 4, 69), (4, 2, 67), (6, 2, 61)],
]
CHOIR_WALTZ = [
    (40, 52, 59, 64, 67), (36, 52, 55, 60, 67),
    (43, 50, 59, 62, 67), (38, 54, 57, 62, 66),
    (40, 52, 59, 64, 67), (36, 52, 55, 60, 64),
    (45, 52, 57, 60, 69), (35, 51, 54, 59, 69),
    (36, 52, 55, 60, 67), (38, 54, 57, 62, 69),
    (40, 52, 59, 64, 71), (40, 55, 59, 64, 71),
    (45, 52, 57, 60, 69), (36, 52, 55, 60, 67),
    (35, 52, 57, 59, 66), (35, 51, 57, 59, 66),
]
WALTZ_MELODY = [
    [(0, 2, 76), (2, 1, 79), (3, 2, 78), (5, 1, 71)],
    [(0, 3, 72), (3, 3, 76)], [(0, 2, 74), (2, 1, 71), (3, 3, 67)],
    [(0, 4, 69), (4, 2, 78)], [(0, 2, 76), (2, 1, 79), (3, 3, 83)],
    [(0, 3, 84), (3, 3, 79)], [(0, 3, 81), (3, 2, 76), (5, 1, 72)],
    [(0, 4, 75), (4, 2, 78)], [(0, 3, 84), (3, 1, 83), (4, 2, 79)],
    [(0, 3, 86), (3, 1, 84), (4, 2, 81)], [(0, 4, 83), (4, 2, 79)],
    [(0, 2, 76), (2, 1, 78), (3, 3, 79)], [(0, 3, 81), (3, 3, 84)],
    [(0, 3, 79), (3, 2, 76), (5, 1, 72)], [(0, 4, 78), (4, 2, 76)],
    [(0, 4, 75), (4, 1, 71), (5, 1, 78)],
]


def arrange(chords, melody, eighths, tempo, waltz):
    beat = 30 / tempo
    events = ([], [])
    length = round(len(chords) * eighths * beat * RATE)

    for bar, (bass, *harmony) in enumerate(chords):
        swell = 7 if bar % 8 in (4, 5, 6) else 0

        def note(layer, voice, pitch, start, duration, velocity):
            first = round((bar * eighths + start) * beat * RATE)
            stop = min(length - 1, first + round(duration * beat * RATE))
            events[layer].append((first, voice, pitch, min(127, velocity + swell)))
            events[layer].append((stop, voice, pitch, 0))

        note(0, CELLO, bass, 0, eighths - .2, 68)
        for pitch in harmony[1:]:
            note(0, STRINGS, pitch, .06, eighths - .22, 53)
        for step in range(eighths):
            pitch = harmony[(0, 2, 1, 3, 1, 2, 0, 2)[step]]
            note(0, HARP if waltz else PIZZ, pitch + (12 if waltz else 0),
                 step + .015 * (step % 2), .82, 78 if step % 3 == 0 else 61)
        if bar % 2 == 0 or not waltz:
            note(0, TIMPANI, bass + 12, 0, 1.45, 86 if bar % 4 == 0 else 67)
        if not waltz:
            note(0, CELLO, bass + 12, 4, 1.7, 64)
        for start, duration, pitch in melody[bar]:
            note(0, CHOIR if waltz else HORN, pitch - (12 if waltz else 0),
                 start, duration - .12, 92 if start == 0 else 80)
            note(1, MARCATO if waltz else BRASS, pitch, start, duration - .22,
                 83 if start == 0 else 72)
        for step in (0, 3, 5) if waltz else (0, 3, 4, 6, 7):
            note(1, TIMPANI, bass + (7 if step % 3 else 0), step, .76,
                 98 if step == 0 else 76)
        for step, pitch in enumerate(harmony):
            note(1, MARCATO, pitch, step + 1, .75, 69 + step * 5)
        for pitch in harmony[1:]:
            note(1, HORN if waltz else CHOIR, pitch, 0, eighths - .28, 61)

    return events, length


def render(bank, library, events, length):
    synth = library.open_bank(str(bank).encode())
    if not synth:
        raise ValueError(f"Could not load sound bank {bank}")
    try:
        # Start one cycle early so instrument releases carry over the seam.
        repeated = [(start + cycle * length, channel, note, velocity)
                    for cycle in range(2) for start, channel, note, velocity in events]
        audio = np.zeros((length * 2, 2), dtype=np.float32)
        cursor = 0
        for sample, channel, pitch, velocity in sorted(repeated):
            if sample > cursor:
                library.tsf_render_float(
                    synth, audio[cursor:].ctypes.data_as(ct.POINTER(ct.c_float)),
                    sample - cursor, 0)
                cursor = sample
            if velocity:
                library.tsf_channel_note_on(synth, channel, pitch, velocity / 127)
            else:
                library.tsf_channel_note_off(synth, channel, pitch)
        library.tsf_render_float(synth, audio[cursor:].ctypes.data_as(ct.POINTER(ct.c_float)),
                                 len(audio) - cursor, 0)
    finally:
        library.tsf_close(synth)

    dry = audio[length:]
    # Early reflections and a diffuse stereo tail, wrapped at the loop seam.
    wet = dry * .94
    for tap in range(1, 33):
        delay = .026 * tap + .005 * math.sin(tap * 7.3)
        reflection = np.roll(dry, round(delay * RATE), axis=0)
        if tap % 2:
            reflection = reflection[:, ::-1]
        wet += reflection * (.075 * math.exp(-tap / 10))
    return wet


def main():
    args = argparse.ArgumentParser()
    args.add_argument("bank", type=Path)
    args.add_argument("renderer", type=Path)
    args.add_argument("--ffmpeg", default="ffmpeg")
    options = args.parse_args()
    library = ct.CDLL(str(options.renderer.resolve()))
    synth = ct.c_void_p
    library.open_bank.argtypes = [ct.c_char_p]
    library.open_bank.restype = synth
    library.tsf_channel_note_on.argtypes = [synth, ct.c_int, ct.c_int, ct.c_float]
    library.tsf_channel_note_off.argtypes = [synth, ct.c_int, ct.c_int]
    library.tsf_render_float.argtypes = [synth, ct.POINTER(ct.c_float), ct.c_int, ct.c_int]
    library.tsf_close.argtypes = [synth]
    output = Path("dist/music")
    output.mkdir(parents=True, exist_ok=True)
    themes = [
        ("eclipse", arrange(MARCH, MARCH_MELODY, 8, 116, False)),
        ("winter", arrange(CHOIR_WALTZ, WALTZ_MELODY, 6, 100, True)),
    ]
    with tempfile.TemporaryDirectory() as directory:
        wav = Path(directory) / "score.wav"
        for theme, (layers, length) in themes:
            for suffix, events in zip(("", "-wrath"), layers):
                track = render(options.bank, library, events, length)
                rms = np.sqrt(np.mean(track ** 2))
                gain = min(.125 / rms, .78 / np.max(np.abs(track)))
                with wave.open(str(wav), "wb") as file:
                    file.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
                    file.writeframes((track * gain * 32767).astype("<i2").tobytes())
                result = output / f"{theme}{suffix}.mp3"
                subprocess.run([options.ffmpeg, "-v", "error", "-y", "-i", str(wav),
                                "-c:a", "libmp3lame", "-b:a", "112k", str(result)], check=True)
                print(f"{result}  {length / RATE:.2f}s")


if __name__ == "__main__":
    main()
