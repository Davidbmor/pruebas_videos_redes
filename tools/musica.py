"""Render the original instrumental backing track as mono PCM."""
from array import array
from math import exp, pi, sin, sqrt
from pathlib import Path
from random import Random
import wave

RATE = 22050
DURATION = 59
BEAT = 60 / 104
OUTPUT = Path(__file__).resolve().parents[1] / "public/audio/fondo-reel.wav"
PROGRESSION = [
    (45, 57, 60, 64, 67), (41, 57, 60, 64, 65),
    (48, 55, 60, 64, 67), (43, 55, 59, 62, 67),
]


def main():
    track = array("f", [0]) * (RATE * DURATION)
    rng = Random(23)

    def pluck(start, note, volume, decay):
        begin = round(start * RATE)
        frequency = 2 * pi * 440 * 2 ** ((note - 69) / 12) / RATE
        count = min(round(2.2 * RATE), len(track) - begin)
        for i in range(count):
            t = i / RATE
            amplitude = volume * (1 - exp(-t * 155)) * exp(-t * decay)
            track[begin + i] += amplitude * (
                sin(i * frequency) + .22 * sin(2 * i * frequency) * exp(-t * 5)
                + .10 * sin(3 * i * frequency) * exp(-t * 12)
            )

    def brush(start, volume):
        begin = round(start * RATE)
        smooth = 0
        for i in range(min(round(.12 * RATE), len(track) - begin)):
            t = i / RATE
            noise = rng.uniform(-1, 1)
            smooth += .13 * (noise - smooth)
            track[begin + i] += volume * smooth * (1 - exp(-t * 210)) * exp(-t * 36)

    for bar in range(25):
        root, *notes = PROGRESSION[bar % len(PROGRESSION)]
        at = bar * 4 * BEAT
        pluck(at, root, .19, 3.2)
        pluck(at + 2.5 * BEAT, root + 12, .095, 3.9)
        for beat, index in ((.5, 0), (1.25, 2), (2, 1), (3, 3), (3.5, 2)):
            pluck(at + beat * BEAT, notes[index], .102 if beat == 1.25 else .078, 4.1)
        if bar >= 2:
            brush(at + BEAT, .14)
            brush(at + 3 * BEAT, .19)
    for start, note in ((.05, 76), (.30, 79), (1.6, 81), (52.9, 76), (53.5, 81)):
        pluck(start, note, .078, 2.7)
    rms = sqrt(sum(value * value for value in track) / len(track))
    peak = max(map(abs, track))
    gain = min(.126 / rms, .82 / peak)
    samples = array("h", (round(value * gain * 32767) for value in track))
    with wave.open(str(OUTPUT), "wb") as file:
        file.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        file.writeframes(samples.tobytes())


if __name__ == "__main__":
    main()
