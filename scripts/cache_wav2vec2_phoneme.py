"""
Cache the free local wav2vec2 XLS-R 300M ONNX phoneme model for Endoora's
acoustic pronunciation forced-aligner (`apps/speech/phoneme_aligner.py`).

Uses parallel HTTP Range requests so downloads remain fast & resilient on throttled links.
"""

from __future__ import annotations

import concurrent.futures
import os
import sys
import time
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = Path(
    os.getenv("ENDOORA_WAV2VEC2_CACHE_DIR", str(REPO_ROOT / ".cache" / "wav2vec2-phoneme"))
)
REPO_ID = "proclivitystudios/vitouphy-wav2vec2-xls-r-300m-timit-phoneme-ONNX"
BASE_URL = f"https://huggingface.co/{REPO_ID}/resolve/main"
META_FILES = [
    "config.json",
    "preprocessor_config.json",
    "vocab.json",
    "tokenizer_config.json",
    "special_tokens_map.json",
]
WEIGHT_REMOTE = "onnx/model_quantized.onnx"
WEIGHT_LOCAL = "model_quantized.onnx"
CHUNK_SIZE = 2 * 1024 * 1024  # 2 MB chunks
WORKERS = 12


def _resolve_final_url_and_size(url: str) -> tuple[str, int]:
    req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "Endoora/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.geturl(), int(resp.headers.get("Content-Length") or 0)


def _fetch_chunk(url: str, start: int, end: int, part_path: Path) -> int:
    expected = end - start + 1
    if part_path.exists() and part_path.stat().st_size == expected:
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
                part_path.write_bytes(data)
                return len(data)
        except Exception as exc:
            if attempt == 4:
                raise RuntimeError(f"Chunk {start}-{end} failed: {exc}") from exc
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Chunk {start}-{end} incomplete")


def main() -> int:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    for fname in META_FILES:
        dst = CACHE_DIR / fname
        if not dst.exists() or dst.stat().st_size == 0:
            print(f"Downloading {fname}...", flush=True)
            req = urllib.request.Request(f"{BASE_URL}/{fname}", headers={"User-Agent": "Endoora/1.0"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                dst.write_bytes(resp.read())

    weight_dst = CACHE_DIR / WEIGHT_LOCAL
    url = f"{BASE_URL}/{WEIGHT_REMOTE}"
    final_url, total_size = _resolve_final_url_and_size(url)
    if total_size <= 0:
        print("Failed to determine remote model size.", file=sys.stderr)
        return 1

    if weight_dst.exists() and weight_dst.stat().st_size == total_size:
        print(f"[OK] {weight_dst} already cached ({total_size / 1048576:.1f} MB).", flush=True)
        return 0

    parts_dir = CACHE_DIR / "_parts"
    parts_dir.mkdir(exist_ok=True)
    ranges: list[tuple[int, int, int, Path]] = []
    idx = 0
    for start in range(0, total_size, CHUNK_SIZE):
        end = min(total_size - 1, start + CHUNK_SIZE - 1)
        ranges.append((idx, start, end, parts_dir / f"part_{idx:04d}.bin"))
        idx += 1

    print(
        f"Downloading {WEIGHT_LOCAL} ({total_size / 1048576:.1f} MB) in {len(ranges)} chunks ({WORKERS} workers)...",
        flush=True,
    )
    t0 = time.time()
    done_bytes = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = {
            pool.submit(_fetch_chunk, final_url, s, e, p): (i, s, e)
            for i, s, e, p in ranges
        }
        for fut in concurrent.futures.as_completed(futs):
            n = fut.result()
            done_bytes += n
            elapsed = max(0.1, time.time() - t0)
            if done_bytes == total_size or (done_bytes // (16 * 1048576)) != ((done_bytes - n) // (16 * 1048576)):
                print(
                    f"  Progress: {done_bytes / 1048576:.1f} / {total_size / 1048576:.1f} MB "
                    f"({done_bytes / elapsed / 1048576:.2f} MB/s)",
                    flush=True,
                )

    tmp_dst = CACHE_DIR / f"{WEIGHT_LOCAL}.tmp"
    with open(tmp_dst, "wb") as out:
        for _i, _s, _e, p in ranges:
            out.write(p.read_bytes())
    tmp_dst.replace(weight_dst)
    for _i, _s, _e, p in ranges:
        p.unlink(missing_ok=True)
    try:
        parts_dir.rmdir()
    except OSError:
        pass

    print(
        f"[OK] Cached {weight_dst} ({weight_dst.stat().st_size / 1048576:.1f} MB) in {time.time() - t0:.1f}s",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
