"""Render reviewed Writing & Speaking pages from the same PDF editions as Reading.
Usage: python scripts/prepare_ielts_productive.py SOURCE_DIRECTORY
Requires PyMuPDF and Pillow. Never include the adjacent samples or answers.
"""
import argparse
import hashlib
import json
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "apps/web/public/ielts-papers/tasks"
BANK = ROOT / "apps/web/data/ielts/productive-papers.json"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def locations(code, start, cuts):
    if code == "20A1":
        return [[(23, 0, 1), (24, 0, .54)], [(24, .54, 1)],
                [(31, 0, .427)], [(31, .427, .79)], [(31, .79, 1), (32, 0, .288)]]
    a, b = cuts
    if not .25 < a < .52 < b < .78:
        raise ValueError(f"Check speaking sections for {code}")
    return [[(start, 0, 1)], [(start + 1, 0, 1)], [(start + 2, 0, a)],
            [(start + 2, a, b)], [(start + 2, b, 1)]]


def render(folder):
    editions = json.loads((ROOT / "scripts/ielts-reading-sources.json").read_text(encoding="utf-8"))
    bank = json.loads(BANK.read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True, parents=True)
    for book, edition in editions.items():
        path = folder / edition["file"]
        if sha(path) != edition["sha256"]:
            raise ValueError(f"Unexpected edition: {path}")
        with pymupdf.open(path) as pdf:
            for i, test in enumerate(edition["tests"], 1):
                code = book + str(i)
                entry = bank[code]
                pages = locations(code, test["boundaries"][3], entry["cuts"])
                hashes = []
                for part, spans in enumerate(pages, 1):
                    images = []
                    for n, top, bottom in spans:
                        page = pdf[n - 1]
                        w, h = page.rect.width, page.rect.height
                        scale = 1440 / w
                        pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale),
                                              clip=pymupdf.Rect(0, top*h, w, bottom*h),
                                              colorspace=pymupdf.csRGB)
                        images.append(Image.frombytes("RGB", (pix.width, pix.height), pix.samples))
                    combined = Image.new("RGB", (max(im.width for im in images), sum(im.height for im in images)), "white")
                    offset = 0
                    for image in images:
                        combined.paste(image, (0, offset))
                        offset += image.height
                    out = OUT / f"{code}-{part}.webp"
                    combined.save(out, quality=91, method=2)
                    hashes.append(sha(out))
                entry.update(hashes=hashes, pages=[[n for n, _, _ in span] for span in pages])
                print(code, flush=True)
    BANK.write_text(json.dumps(bank, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    render(parser.parse_args().source)
