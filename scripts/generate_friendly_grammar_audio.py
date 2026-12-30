"""
Generate Studio-Grade Native American English Audio for all 115 Friendly Grammar Topics (A1–C2)
using the unified Endoora Kokoro-82M Studio Pipeline (native_audio_engine.py).

Generates 3 studio-mastered 128kbps MP3 clips per topic (345 MP3 files total):
  1. example - From `simpleExample.en`
  2. sample  - From `speaking.sampleAnswerEn`
  3. starter - From `speaking.starterEn` cleaned for natural speech

Outputs:
  apps/web/public/audio/friendly-grammar/{id}.example.mp3
  apps/web/public/audio/friendly-grammar/{id}.sample.mp3
  apps/web/public/audio/friendly-grammar/{id}.starter.mp3
  apps/web/public/audio/friendly-grammar/manifest.json

Usage:
  .\.venv\Scripts\python.exe scripts\generate_friendly_grammar_audio.py
  .\.venv\Scripts\python.exe scripts\generate_friendly_grammar_audio.py --only a1-01
  .\.venv\Scripts\python.exe scripts\generate_friendly_grammar_audio.py --force
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

if sys.platform == "win32":
    import io

    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8")

from native_audio_engine import (
    CEFR_SPEEDS,
    SAMPLE_RATE,
    NativeAudioEngine,
    export_mp3,
    master_studio_audio,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT_DIR / "apps" / "web"
OUTPUT_DIR = WEB_DIR / "public" / "audio" / "friendly-grammar"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
MANIFEST_PATH = OUTPUT_DIR / "manifest.json"

# Warm, friendly American English (en-us) Kokoro-82M voices
FRIENDLY_US_VOICES: list[str] = [
    "af_heart",
    "am_michael",
    "af_bella",
    "af_aoede",
    "am_puck",
    "af_kore",
]

MIN_VALID_MP3_BYTES = 1024


def load_friendly_grammar_topics_from_ts() -> list[dict]:
    """Load all 115 Friendly Grammar topics directly from TypeScript source files."""
    node_code = r"""
import { FRIENDLY_A1_TOPICS, FRIENDLY_A2_TOPICS } from './apps/web/data/friendly-grammar/a1-a2.ts';
import { FRIENDLY_B1_TOPICS, FRIENDLY_B2_TOPICS } from './apps/web/data/friendly-grammar/b1-b2.ts';
import { FRIENDLY_C1_TOPICS, FRIENDLY_C2_TOPICS } from './apps/web/data/friendly-grammar/c1-c2.ts';

const all = [
  ...FRIENDLY_A1_TOPICS,
  ...FRIENDLY_A2_TOPICS,
  ...FRIENDLY_B1_TOPICS,
  ...FRIENDLY_B2_TOPICS,
  ...FRIENDLY_C1_TOPICS,
  ...FRIENDLY_C2_TOPICS,
];

const minimal = all.map((t) => ({
  id: t.id,
  level: t.level,
  order: t.order,
  titleEn: t.titleEn,
  exampleEn: t.simpleExample.en,
  sampleAnswerEn: t.speaking.sampleAnswerEn,
  starterEn: t.speaking.starterEn,
}));

process.stdout.write(JSON.stringify(minimal));
"""
    res = subprocess.run(
        ["node", "--experimental-strip-types", "--input-type=module", "-e", node_code],
        cwd=str(ROOT_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def clean_starter_for_speech(starter_en: str, fallback_text: str) -> str:
    """Clean a sentence starter template so Kokoro speaks it naturally without reading blanks."""
    text = (starter_en or "").strip()

    # Convert slash alternatives (e.g. "on/at", "My phone / My printer") into natural "or"
    text = re.sub(r"\s*/\s*", " or ", text)

    # Remove leading placeholders (e.g. "... is warmer than ...")
    text = re.sub(r"^(?:(?:\.{2,}|…|_{2,})\s*[,;:\-–—]?\s*)+", "", text)

    # Remove trailing placeholders and dangling punctuation before them
    text = re.sub(r"(?:[,;:\-–—]?\s*(?:\.{2,}|…|_{2,}))+\s*$", "", text)

    # Replace remaining mid-sentence placeholders with a natural comma pause
    text = re.sub(r"\s*(?:\.{2,}|…|_{2,})\s*", ", ", text)

    # Clean up repeated or awkward punctuation left by placeholder removal
    text = re.sub(r"\s+([,;:.!?])", r"\1", text)
    text = re.sub(r"([,;:])(?:\s*[,;:])+", r"\1", text)
    text = re.sub(r"[,;:\-–—]+\s*$", "", text)
    text = re.sub(r"^[,;:\-–—]+\s*", "", text)
    text = re.sub(r"\s+", " ", text).strip()

    # Fall back cleanly if nothing speakable remains
    if not text or not re.search(r"[A-Za-z0-9]", text):
        text = (fallback_text or "Let's practice this together.").strip()

    return text


def sha256_short(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


def pick_topic_voice(engine: NativeAudioEngine, topic_id: str) -> str:
    """Deterministically pick a warm American English voice per topic."""
    pool = [v for v in FRIENDLY_US_VOICES if v in engine.available_voices] or ["af_heart"]
    digest = hashlib.md5(f"friendly-grammar-{topic_id}".encode("utf-8")).hexdigest()
    idx = int(digest[:8], 16) % len(pool)
    return pool[idx]


def synthesize_clip(
    engine: NativeAudioEngine,
    text: str,
    voice: str,
    speed: float,
    seed_key: str,
) -> np.ndarray:
    """Synthesize a single clip with Kokoro-82M + Endoora studio mastering."""
    lead = np.zeros(int(0.10 * SAMPLE_RATE), dtype=np.float32)
    seg = engine.synthesize_line(text, voice=voice, lang="en-us", speed=speed)
    trail = np.zeros(int(0.20 * SAMPLE_RATE), dtype=np.float32)
    raw = np.concatenate([lead, seg, trail])
    seed = int(hashlib.md5(seed_key.encode("utf-8")).hexdigest()[:8], 16)
    return master_studio_audio(raw, seed=seed, add_room_tone=True)


def is_valid_mp3(path: Path) -> bool:
    return path.exists() and path.stat().st_size > MIN_VALID_MP3_BYTES


def load_existing_manifest() -> dict:
    if MANIFEST_PATH.exists():
        try:
            data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
            if isinstance(data, dict) and isinstance(data.get("topics"), dict):
                return data
        except Exception:
            pass
    return {
        "engine": "kokoro-82m",
        "accent": "en-US",
        "sampleRate": SAMPLE_RATE,
        "bitrateKbps": 128,
        "topicCount": 0,
        "clipCount": 0,
        "topics": {},
    }


def save_manifest(manifest: dict) -> None:
    topics_map = manifest.get("topics", {})
    manifest["topicCount"] = len(topics_map)
    manifest["clipCount"] = sum(
        len(entry.get("clips", {})) for entry in topics_map.values() if isinstance(entry, dict)
    )
    MANIFEST_PATH.write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate Kokoro-82M studio audio (345 MP3s) for all 115 Friendly Grammar topics."
    )
    parser.add_argument(
        "--only",
        type=str,
        default="",
        help="Generate audio only for a single topic ID (e.g. a1-01).",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regenerate audio even if valid non-empty MP3 files already exist.",
    )
    args = parser.parse_args()

    topics = load_friendly_grammar_topics_from_ts()
    print(f"Loaded {len(topics)} Friendly Grammar topics from TypeScript data.", flush=True)

    if args.only:
        matched = [t for t in topics if t["id"] == args.only]
        if not matched:
            print(f"Error: topic ID '{args.only}' not found.", file=sys.stderr)
            sys.exit(1)
        target_topics = matched
    else:
        target_topics = topics

    manifest = load_existing_manifest()
    topics_manifest: dict[str, dict] = manifest["topics"]

    engine: NativeAudioEngine | None = None
    t0 = time.time()
    generated_clips = 0
    skipped_clips = 0

    for idx, topic in enumerate(target_topics, start=1):
        tid = topic["id"]
        level = topic["level"]
        speed = CEFR_SPEEDS.get(level, 0.98)

        example_raw = topic["exampleEn"]
        sample_raw = topic["sampleAnswerEn"]
        starter_raw = topic["starterEn"]
        starter_spoken = clean_starter_for_speech(starter_raw, fallback_text=example_raw)

        clip_specs: list[tuple[str, str, str]] = [
            ("example", example_raw, example_raw.strip()),
            ("sample", sample_raw, sample_raw.strip()),
            ("starter", starter_raw, starter_spoken),
        ]

        existing_entry = topics_manifest.get(tid) or {}
        existing_clips = existing_entry.get("clips") or {}

        # Determine which clips actually need synthesis
        pending_clips: list[tuple[str, str, str, str, Path]] = []
        for clip_key, raw_text, spoken_text in clip_specs:
            out_path = OUTPUT_DIR / f"{tid}.{clip_key}.mp3"
            text_hash = sha256_short(f"{spoken_text}|speed={speed:.2f}")
            existing_clip = existing_clips.get(clip_key) or {}
            if (
                not args.force
                and is_valid_mp3(out_path)
                and existing_clip.get("textHash") == text_hash
                and existing_entry.get("engine") == "kokoro-82m"
            ):
                skipped_clips += 1
                continue
            pending_clips.append((clip_key, raw_text, spoken_text, text_hash, out_path))

        if not pending_clips:
            print(f"[{idx:03d}/{len(target_topics):03d}] {tid} ({level}) already up-to-date, skipping.", flush=True)
            continue

        if engine is None:
            engine = NativeAudioEngine()

        voice = pick_topic_voice(engine, tid)
        entry = {
            "topicId": tid,
            "level": level,
            "engine": "kokoro-82m",
            "accent": "en-US",
            "voice": voice,
            "speed": speed,
            "clips": dict(existing_clips),
        }

        clip_summaries: list[str] = []
        for clip_key, raw_text, spoken_text, text_hash, out_path in pending_clips:
            samples = synthesize_clip(
                engine=engine,
                text=spoken_text,
                voice=voice,
                speed=speed,
                seed_key=f"friendly-grammar-{tid}-{clip_key}",
            )
            export_mp3(samples, out_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
            duration_sec = round(len(samples) / SAMPLE_RATE, 2)
            size_bytes = out_path.stat().st_size

            if size_bytes <= MIN_VALID_MP3_BYTES:
                raise RuntimeError(
                    f"Generated MP3 too small ({size_bytes} bytes) for {tid}.{clip_key} (spoken: {spoken_text!r})"
                )

            entry["clips"][clip_key] = {
                "url": f"/audio/friendly-grammar/{out_path.name}",
                "text": raw_text,
                "spokenText": spoken_text,
                "textHash": text_hash,
                "voice": voice,
                "durationSeconds": duration_sec,
                "sizeBytes": size_bytes,
            }
            generated_clips += 1
            clip_summaries.append(f"{clip_key}={duration_sec}s")

        topics_manifest[tid] = entry
        save_manifest(manifest)
        print(
            f"[{idx:03d}/{len(target_topics):03d}] {tid} ({level}, {voice}, {speed:.2f}x) -> {', '.join(clip_summaries)}",
            flush=True,
        )

    save_manifest(manifest)
    elapsed = round(time.time() - t0, 1)
    print(
        f"\nDone! Generated {generated_clips} clips, skipped {skipped_clips} clips in {elapsed}s -> {MANIFEST_PATH}",
        flush=True,
    )


if __name__ == "__main__":
    main()
