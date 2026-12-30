"""Build the local Cambridge Listening library from the corresponding books and tracks.

Use Python with pymupdf, Pillow and av. Input filenames are <volume>.pdf and
<volume>-<paper>-<part>.mp3. Local paper ids 1..4 correspond to Tests 5..8 in volume 12.
Use python scripts/prepare_ielts_papers.py <source-directory> then npm run test:ielts.
Input checksums pin the reviewed edition. A different edition requires a new review.
The installed directory apps/web/public/ielts-papers is separate from Git and Docker
images. For a licensed container deployment add infra/docker-compose.ielts.yml to
the compose files and set ENDOORA_IELTS_PAPERS_DIR to the installed directory.

MP3 audio is preserved. Mislabeled AAC tracks are converted to MP3 for browser playback. Keys are never included in the question sheet images.
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil

import av
import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "apps/web/public/ielts-papers"
INDEX = ROOT / "apps/web/data/ielts/papers.json"
SOURCES = ROOT / "scripts/ielts-listening-sources.json"
KEYS = ROOT / "scripts/ielts-listening-keys.txt"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def questions(start, counts, volume, part):
    if volume == 20:
        # The supplied edition places adjacent parts and the answer key on the same pages.
        return [
            [(2, 0, .435)], [(2, .435, 1), (3, 0, .624)],
            [(3, .624, 1), (4, 0, .79)], [(5, 0, .51)],
        ][part-1]
    first = start + sum(counts[:part-1])
    return [(page, 0, 1) for page in range(first, first + counts[part-1])]


def prepare_track(source, track):
    with av.open(str(source)) as clip:
        if clip.format.name == "mp3":
            if not track.exists() or sha(track) != sha(source):
                shutil.copyfile(source, track)
            return
        if clip.streams.audio[0].codec.name != "aac":
            raise ValueError(f"Unknown track format: {source}")
        # In this edition, Test 3 starts at 517s inside Test 2 Part 4.
        # Its preceding test finishes at 512s. Cut in the silence after it.
        stop = 514 if source.stem == "14-2-4" and clip.duration > 900_000_000 else None
        temp = track.with_suffix(".tmp.mp3")
        with av.open(str(temp), "w") as out:
            stream = out.add_stream("libmp3lame", rate=44100)
            stream.bit_rate = 96000
            stream.layout = "stereo"
            for frame in clip.decode(audio=0):
                if stop and frame.time >= stop:
                    break
                out.mux(stream.encode(frame))
            out.mux(stream.encode(None))
        temp.replace(track)


def check_sources(source, only):
    # The PDF page ranges and keys are edition-specific. Check all inputs before
    # overwriting even one file, including the specially trimmed AAC recording.
    expected = json.loads(SOURCES.read_text(encoding="utf-8"))
    for name, digest in expected.items():
        volume = int(Path(name).stem.split("-")[0])
        if only and volume not in only:
            continue
        if sha(source / name) != digest:
            raise ValueError(f"{name} does not match the reviewed edition")


def prepare(source, only):
    check_sources(source, only)
    OUT.mkdir(exist_ok=True, parents=True)
    index = json.loads(INDEX.read_text(encoding="utf-8")) if INDEX.exists() else {}
    for line in KEYS.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        edition, first, widths, *rest = line.split()
        volume, paper = map(int, edition.split("."))
        if only and volume not in only:
            continue
        keys = " ".join(rest).split(" | ")
        assert len(keys) == len(widths) == 4
        parts = []
        with pymupdf.open(source / f"{volume}.pdf") as doc:
            for part, key in enumerate(keys, 1):
                prefix = f"{volume}-{paper}-{part}"
                path = source / f"{prefix}.mp3"
                track = OUT / path.name
                prepare_track(path, track)
                with av.open(str(track)) as clip:
                    rate = clip.streams.audio[0].rate
                    duration = round(sum(frame.samples for frame in clip.decode(audio=0)) / rate, 2)
                    assert 300 <= duration <= 600, (track, duration)
                pages = []
                for i, (num, top, bottom) in enumerate(questions(int(first), list(map(int, widths)), volume, part)):
                    page = doc[num - 1]
                    w, h = page.rect.width, page.rect.height
                    if volume == 20 and num == 3 and part == 2:
                        # The scan erroneously repeats the heading for Q19–20 above Q17–18.
                        page.draw_rect((20, 132, 142, 143), color=None, fill=(1, 1, 1))
                        page.insert_text((27, 141), "Questions 17 and 18", fontsize=9)
                    rect = pymupdf.Rect(0, top*h, w, bottom*h)
                    pix = page.get_pixmap(matrix=pymupdf.Matrix(1280/w,1280/w), clip=rect, colorspace=pymupdf.csRGB)
                    image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                    dest = OUT / f"{prefix}-{i+1}.webp"
                    image.save(dest, format="WEBP", quality=89, method=3)
                    pages.append(sha(dest))
                assert sum(len(s.split("&")) for s in key.split()) == 10, (edition, part, key)
                parts.append(dict(key=key, seconds=duration, audio=sha(track), pages=pages))
        index[edition] = parts
        print(edition, [part["seconds"] for part in parts], flush=True)
    INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--books", type=int, nargs="+")
    args = parser.parse_args()
    prepare(args.source, args.books)

