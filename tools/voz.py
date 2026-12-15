"""Generate the Spanish scratch voice and word-accurate captions on Windows."""
import array
import json
import math
import re
import subprocess
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RATE = 22050


def synthesize(row, directory):
    inp, wav, marks = (directory / name for name in ("line.txt", "line.wav", "line.csv"))
    text = row["texto"]
    inp.write_text(text, encoding="utf-16")
    for speed in (0, 1, 2, 3, 4):
        subprocess.run(["powershell.exe", "-NoProfile", "-File", str(ROOT / "tools/sintetizar.ps1"),
                        str(inp), str(wav), str(marks), str(speed)], check=True)
        with wave.open(str(wav), "rb") as audio:
            assert (audio.getframerate(), audio.getsampwidth(), audio.getnchannels()) == (RATE, 2, 1)
            samples = array.array("h", audio.readframes(audio.getnframes()))
        spoken = [i for i, sample in enumerate(samples) if abs(sample) > 160]
        if not spoken:
            raise RuntimeError("The synthesizer returned a silent file.")
        duration = min(len(samples), spoken[-1] + round(.10 * RATE)) / RATE
        if duration <= row["hasta"] - row["desde"]:
            break
    else:
        raise RuntimeError(f"The sentence is too long: {text}")

    events = [tuple(map(int, line.split(","))) for line in marks.read_text().splitlines()]
    # SAPI reports byte offsets in the PCM stream and character offsets in the script.
    words = list(re.finditer(r"\S+", text))
    if len(events) != len(words):
        raise RuntimeError(f"Expected {len(words)} word markers, received {len(events)}: {text}")
    # Helena reports the progress clock at its 16 kHz synthesis rate, before
    # System.Speech converts the PCM file to 22.05 kHz.
    times = [(offset / (2 * RATE)) * (16000 / RATE) for offset, _, _ in events]
    times += [duration]
    if any(b <= a for a, b in zip(times, times[1:])):
        raise RuntimeError(f"Invalid word timestamps {times}")
    base = row["desde"]
    groups = []
    current = []
    for i, word in enumerate(words):
        if not (word.start() <= events[i][1] < word.end()):
            raise RuntimeError(f"The marker did not align with {word.group()}.")
        # Up to about 26 characters, with short natural pauses taking precedence.
        if current and (sum(len(c["text"]) for c in current) + len(word.group()) > 27
                        or (len(current) >= 3 and current[-1]["text"].endswith((",", ".")))):
            groups.append(current)
            current = []
        current.append(dict(text=("" if not current else " ") + word.group(),
                            startMs=round(1000 * (base + times[i])),
                            endMs=round(1000 * (base + times[i + 1])),
                            timestampMs=None, confidence=None))
    groups.append(current)
    print(f'{base:5.2f}–{base + duration:5.2f}  rate {speed:+}  {len(words)} words')
    return samples[:round(duration * RATE)], groups


def main():
    script = json.loads((ROOT / "tools/guion.json").read_text(encoding="utf-8"))
    track = array.array("h", [0]) * (59 * RATE)
    captions = []
    with tempfile.TemporaryDirectory() as work:
        for row in script:
            samples, pages = synthesize(row, Path(work))
            offset = round(row["desde"] * RATE)
            track[offset:offset + len(samples)] = samples
            captions.extend(pages)
    peak = max(map(abs, track))
    target = round(32767 * math.pow(10, -2 / 20))
    track = array.array("h", (round(value * target / peak) for value in track))
    with wave.open(str(ROOT / "public/audio/voz-reel.wav"), "wb") as audio:
        audio.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        audio.writeframes(track.tobytes())
    (ROOT / "src/subtitulos.json").write_text(json.dumps(captions, ensure_ascii=False, indent=2) + "\n",
                                              encoding="utf-8")


if __name__ == "__main__":
    main()
