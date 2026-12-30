"""
Cache the free local `Xenova/multilingual-e5-small` quantized INT8 ONNX model (112.8 MB)
for Endoora's Persian↔English Hybrid Search Engine (`apps/api/search/`).

Uses parallel HTTP Range requests for fast, resilient downloads inside Iran.
"""

from __future__ import annotations

import concurrent.futures
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = Path(
    os.getenv(
        "ENDOORA_SEARCH_MODEL_DIR",
        str(REPO_ROOT / ".cache" / "search-models" / "multilingual-e5-small"),
    )
)
REPO_ID = "Xenova/multilingual-e5-small"
BASE_URL = f"https://huggingface.co/{REPO_ID}/resolve/main"
SMALL_FILES = [
    ("config.json", "config.json"),
    ("tokenizer_config.json", "tokenizer_config.json"),
]
LARGE_FILES = [
    ("tokenizer.json", "tokenizer.json"),
    ("onnx/model_quantized.onnx", "onnx/model_quantized.onnx"),
]
CHUNK_SIZE = 2 * 1024 * 1024
WORKERS = 12


def _resolve(url: str) -> tuple[str, int]:
    req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "Endoora/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.geturl(), int(resp.headers.get("Content-Length") or 0)


def _fetch_chunk(url: str, start: int, end: int, part: Path) -> int:
    expected = end - start + 1
    if part.exists() and part.stat().st_size == expected:
        return expected
    for attempt in range(5):
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Endoora/1.0", "Range": f"bytes={start}-{end}"},
            )
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = resp.read()
            if len(data) == expected:
                part.write_bytes(data)
                return len(data)
        except Exception as exc:
            if attempt == 4:
                raise RuntimeError(f"Chunk {start}-{end} failed: {exc}") from exc
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Chunk {start}-{end} incomplete")


def _download_parallel(remote_rel: str, local_rel: str) -> None:
    dst = CACHE_DIR / local_rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    final_url, total = _resolve(f"{BASE_URL}/{remote_rel}")
    if total <= 0:
        raise RuntimeError(f"Could not determine size for {remote_rel}")
    if dst.exists() and dst.stat().st_size == total:
        print(f"[OK] {local_rel} already cached ({total / 1048576:.1f} MB)", flush=True)
        return

    parts_dir = CACHE_DIR / "_parts" / local_rel.replace("/", "_")
    parts_dir.mkdir(parents=True, exist_ok=True)
    ranges: list[tuple[int, int, int, Path]] = []
    idx = 0
    for start in range(0, total, CHUNK_SIZE):
        end = min(total - 1, start + CHUNK_SIZE - 1)
        ranges.append((idx, start, end, parts_dir / f"part_{idx:04d}.bin"))
        idx += 1

    print(
        f"Downloading {local_rel} ({total / 1048576:.1f} MB) in {len(ranges)} chunks ({WORKERS} workers)...",
        flush=True,
    )
    t0 = time.time()
    done = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = [pool.submit(_fetch_chunk, final_url, s, e, p) for _i, s, e, p in ranges]
        for fut in concurrent.futures.as_completed(futs):
            n = fut.result()
            done += n
            elapsed = max(0.1, time.time() - t0)
            if done == total or (done // (16 * 1048576)) != ((done - n) // (16 * 1048576)):
                print(
                    f"  {local_rel}: {done / 1048576:.1f} / {total / 1048576:.1f} MB "
                    f"({done / elapsed / 1048576:.2f} MB/s)",
                    flush=True,
                )

    tmp = dst.with_suffix(dst.suffix + ".tmp")
    with open(tmp, "wb") as out:
        for _i, _s, _e, p in ranges:
            out.write(p.read_bytes())
    tmp.replace(dst)
    for _i, _s, _e, p in ranges:
        p.unlink(missing_ok=True)
    print(f"[OK] Cached {local_rel} ({total / 1048576:.1f} MB) in {time.time() - t0:.1f}s", flush=True)


def main() -> int:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    for remote_rel, local_rel in SMALL_FILES:
        dst = CACHE_DIR / local_rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if not dst.exists() or dst.stat().st_size == 0:
            req = urllib.request.Request(f"{BASE_URL}/{remote_rel}", headers={"User-Agent": "Endoora/1.0"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                dst.write_bytes(resp.read())

    for remote_rel, local_rel in LARGE_FILES:
        _download_parallel(remote_rel, local_rel)

    (CACHE_DIR / "search_meta.json").write_text(
        json.dumps(
            {
                "repo": REPO_ID,
                "query_prefix": "query: ",
                "passage_prefix": "passage: ",
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"[DONE] Multilingual search model ready at {CACHE_DIR}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
