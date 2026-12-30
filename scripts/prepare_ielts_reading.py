"""Install the reviewed Reading booklets into the same local-only media mount as Listening.

Run python scripts/prepare_ielts_reading.py <source-directory> with PyMuPDF and Pillow.
Use the exact source PDFs pinned in ielts-reading-sources.json. Page numbers are
one-based PDF indices. The fourth boundary starts Writing and is never rendered.
"""
import argparse
import hashlib
import json
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "apps/web/public/ielts-papers/reading"
INDEX = ROOT / "apps/web/data/ielts/reading-papers.json"
REVIEW = ROOT / "scripts/ielts-reading-sources.json"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def ranges(code, bounds, part):
    if code == "20A1":
        # Page 16 starts with Q24–26. The answers start below Q40 on page 21.
        if part == 2:
            return [(p, 0, 1) for p in range(11, 16)] + [(16, 0, .385)]
        if part == 3:
            return [(16, .385, 1)] + [(p, 0, 1) for p in range(17, 21)] + [(21, 0, .415)]
    return [(p, 0, 1) for p in range(bounds[part - 1], bounds[part])]


def prepare(source, only):
    sources = json.loads(REVIEW.read_text(encoding="utf-8"))
    index = json.loads(INDEX.read_text(encoding="utf-8")) if only and INDEX.exists() else {}
    selected = {k: v for k, v in sources.items() if not only or k in only}
    if only and set(only) != selected.keys():
        raise ValueError("Unrecognised edition")
    for book in selected.values():
        path = source / book["file"]
        if digest(path) != book["sha256"]:
            raise ValueError(f"Different edition or damaged source: {path}")
    OUT.mkdir(exist_ok=True, parents=True)
    for book_id, book in selected.items():
        with pymupdf.open(source / book["file"]) as doc:
            for number, test in enumerate(book["tests"], 1):
                code = book_id + str(number)
                bounds = test["boundaries"]
                if len(bounds) != 4 or sorted(set(bounds)) != bounds:
                    raise ValueError(f"Check section boundaries for {code}")
                parts = []
                for i, key in enumerate(test["keys"], 1):
                    pages = []
                    for j, (n, top, bottom) in enumerate(ranges(code, bounds, i), 1):
                        page = doc[n-1]
                        w, h = page.rect.width, page.rect.height
                        scale = 1440 / w
                        pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale),
                                              clip=pymupdf.Rect(0, top*h, w, bottom*h),
                                              colorspace=pymupdf.csRGB)
                        image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                        dest = OUT / f"{code}-{i}-{j}.webp"
                        image.save(dest, format="WEBP", quality=89, method=2)
                        pages.append(digest(dest))
                    parts.append(dict(key=key, pages=pages))
                if len(parts) != 3 or sum(len(k["key"].replace("&", " ").split()) for k in parts) != 40:
                    raise ValueError(f"Invalid key for {code}")
                index[code] = parts
                print(code, [len(p["pages"]) for p in parts], flush=True)
    INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--books", nargs="+")
    args = parser.parse_args()
    prepare(args.source, args.books)
