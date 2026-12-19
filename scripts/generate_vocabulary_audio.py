"""
Generate Studio-Grade Native English Audio (US & UK) for all 36 Vocabulary Topics (A1–C2)
using the unified Endoora Kokoro-82M Studio Pipeline (native_audio_engine.py).

Generates 3 mastered MP3 tracks per topic per accent (en-US and en-GB):
  1. listening - Natural multi-speaker dialogue / monologue with studio room tone & timings
  2. shadowing - Clean shadowing sentences with 0.55s isolation gaps & exact timings
  3. words     - Crisp target vocabulary & collocation pronunciations with 0.55s gaps & exact timings

Outputs:
  apps/web/public/audio/skills/vocabulary/{topicId}.{us|uk}.{section}.mp3
  apps/web/public/audio/skills/vocabulary/manifest.json

Usage:
  .\.venv\Scripts\python.exe scripts\generate_vocabulary_audio.py
  .\.venv\Scripts\python.exe scripts\generate_vocabulary_audio.py --only a1-1-personal-information
  .\.venv\Scripts\python.exe scripts\generate_vocabulary_audio.py --force
"""

from __future__ import annotations

import argparse
import hashlib
import json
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
    DialogueTurn,
    NativeAudioEngine,
    export_mp3,
    master_studio_audio,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT_DIR / "apps" / "web"
OUTPUT_DIR = WEB_DIR / "public" / "audio" / "skills" / "vocabulary"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
MANIFEST_PATH = OUTPUT_DIR / "manifest.json"

ACCENT_SPECS: list[tuple[str, str, str]] = [
    ("en-US", "us", "American"),
    ("en-GB", "uk", "British"),
]


def load_vocab_topics_from_ts() -> list[dict]:
    node_code = r"""
import { VOCAB_A1_TOPICS } from './apps/web/data/vocabulary/levels-a1.ts';
import { VOCAB_A2_TOPICS } from './apps/web/data/vocabulary/levels-a2.ts';
import { VOCAB_B1_TOPICS } from './apps/web/data/vocabulary/levels-b1.ts';
import { VOCAB_B2_TOPICS } from './apps/web/data/vocabulary/levels-b2.ts';
import { VOCAB_C1_TOPICS } from './apps/web/data/vocabulary/levels-c1.ts';
import { VOCAB_C2_TOPICS } from './apps/web/data/vocabulary/levels-c2.ts';

const all = [
  ...VOCAB_A1_TOPICS,
  ...VOCAB_A2_TOPICS,
  ...VOCAB_B1_TOPICS,
  ...VOCAB_B2_TOPICS,
  ...VOCAB_C1_TOPICS,
  ...VOCAB_C2_TOPICS,
];
const minimal = all.map((t) => ({
  id: t.id,
  level: t.level,
  topicNumber: t.topicNumber,
  titleEn: t.titleEn,
  listening: t.listening.script.map((line, idx) => ({
    id: `l-${idx}`,
    speaker: line.speaker || 'Speaker',
    textEn: line.textEn,
  })),
  shadowing: t.listening.shadowingSentences,
  words: t.words.map((w) => w.word),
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


def synthesize_isolated_track(
    engine: NativeAudioEngine,
    texts: list[str],
    voice: str,
    lang: str,
    speed: float,
    seed_key: str,
    gap_seconds: float = 0.55,
) -> tuple[np.ndarray, list[dict]]:
    seed = int(hashlib.md5(seed_key.encode("utf-8")).hexdigest()[:8], 16)
    lead_samples = int(0.16 * SAMPLE_RATE)
    gap_samples = int(gap_seconds * SAMPLE_RATE)
    trail_samples = int(0.30 * SAMPLE_RATE)

    chunks: list[np.ndarray] = [np.zeros(lead_samples, dtype=np.float32)]
    cursor = lead_samples
    segments: list[dict] = []

    for idx, text in enumerate(texts):
        if idx > 0:
            chunks.append(np.zeros(gap_samples, dtype=np.float32))
            cursor += gap_samples

        start_sec = round(cursor / SAMPLE_RATE, 3)
        seg = engine.synthesize_line(text, voice=voice, lang=lang, speed=speed)
        chunks.append(seg)
        cursor += len(seg)
        end_sec = round(cursor / SAMPLE_RATE, 3)

        segments.append(
            {
                "index": idx,
                "startSeconds": start_sec,
                "endSeconds": end_sec,
                "voice": voice,
            }
        )

    chunks.append(np.zeros(trail_samples, dtype=np.float32))
    raw = np.concatenate(chunks)
    mastered = master_studio_audio(raw, seed=seed, add_room_tone=True)
    return mastered, segments


def track_files_exist(topic_id: str, short_code: str) -> bool:
    for section in ("listening", "shadowing", "words"):
        p = OUTPUT_DIR / f"{topic_id}.{short_code}.{section}.mp3"
        if not p.exists() or p.stat().st_size < 2048:
            return False
    return True


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate native Kokoro-82M studio audio (US & UK) for all 36 Vocabulary topics."
    )
    parser.add_argument("--force", action="store_true", help="Regenerate all audio even if already present.")
    parser.add_argument("--only", type=str, default="", help="Generate only a single topic ID.")
    parser.add_argument(
        "--accent",
        type=str,
        choices=["all", "en-US", "en-GB"],
        default="all",
        help="Optionally limit generation to one accent.",
    )
    args = parser.parse_args()

    topics = load_vocab_topics_from_ts()
    print(f"Loaded {len(topics)} vocabulary topics from TypeScript data.", flush=True)

    manifest: dict[str, dict] = {}
    if MANIFEST_PATH.exists():
        try:
            manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            manifest = {}

    engine = NativeAudioEngine()
    t0 = time.time()
    generated_tracks = 0

    selected_accents = [
        spec for spec in ACCENT_SPECS if args.accent == "all" or spec[0] == args.accent
    ]

    for t_idx, topic in enumerate(topics, start=1):
        tid = topic["id"]
        level = topic["level"]
        if args.only and tid != args.only:
            continue

        entry = manifest.get(tid) or {"topicId": tid, "level": level, "accents": {}}
        entry["topicId"] = tid
        entry["level"] = level
        entry.setdefault("accents", {})

        for accent_code, short_code, engine_accent in selected_accents:
            existing_accent = entry["accents"].get(accent_code)
            if (
                not args.force
                and existing_accent
                and existing_accent.get("engine") == "kokoro-82m"
                and track_files_exist(tid, short_code)
            ):
                print(f"[{t_idx:02d}/{len(topics)}] {tid} ({accent_code}) already generated, skipping.", flush=True)
                continue

            print(f"\n[{t_idx:02d}/{len(topics)}] {tid} | {level} | {accent_code}", flush=True)
            base_speed = CEFR_SPEEDS.get(level, 0.98)
            seed_base = f"vocabulary-{tid}-{short_code}"

            # 1. Listening dialogue / monologue
            turns = [
                DialogueTurn(id=line["id"], speaker=line["speaker"], text=line["textEn"])
                for line in topic["listening"]
            ]
            listen_samples, listen_timings, voice_map = engine.synthesize_dialogue(
                turns=turns,
                accent=engine_accent,
                cefr_level=level,
                seed_key=f"{seed_base}-listening",
                add_room_tone=True,
            )
            listen_path = OUTPUT_DIR / f"{tid}.{short_code}.listening.mp3"
            export_mp3(listen_samples, listen_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
            listen_dur = round(len(listen_samples) / SAMPLE_RATE, 2)

            first_speaker = topic["listening"][0]["speaker"]
            anchor_voice = voice_map[first_speaker]
            anchor_lang = "en-gb" if anchor_voice.startswith("b") else "en-us"

            # 2. Shadowing sentences
            shadow_speed = float(np.clip(base_speed * 0.96, 0.86, 1.02))
            shadow_samples, shadow_segments = synthesize_isolated_track(
                engine=engine,
                texts=topic["shadowing"],
                voice=anchor_voice,
                lang=anchor_lang,
                speed=shadow_speed,
                seed_key=f"{seed_base}-shadowing",
                gap_seconds=0.55,
            )
            shadow_path = OUTPUT_DIR / f"{tid}.{short_code}.shadowing.mp3"
            export_mp3(shadow_samples, shadow_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
            shadow_dur = round(len(shadow_samples) / SAMPLE_RATE, 2)

            # 3. Target vocabulary words
            word_speed = float(np.clip(min(base_speed, 0.94), 0.86, 0.94))
            word_samples, word_segments = synthesize_isolated_track(
                engine=engine,
                texts=topic["words"],
                voice=anchor_voice,
                lang=anchor_lang,
                speed=word_speed,
                seed_key=f"{seed_base}-words",
                gap_seconds=0.55,
            )
            word_path = OUTPUT_DIR / f"{tid}.{short_code}.words.mp3"
            export_mp3(word_samples, word_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
            word_dur = round(len(word_samples) / SAMPLE_RATE, 2)

            entry["accents"][accent_code] = {
                "accent": accent_code,
                "engine": "kokoro-82m",
                "listening": {
                    "url": f"/audio/skills/vocabulary/{listen_path.name}",
                    "durationSeconds": listen_dur,
                    "voices": voice_map,
                    "segments": [
                        {
                            "index": i,
                            "startSeconds": t.start_seconds,
                            "endSeconds": t.end_seconds,
                            "voice": t.voice,
                        }
                        for i, t in enumerate(listen_timings)
                    ],
                },
                "shadowing": {
                    "url": f"/audio/skills/vocabulary/{shadow_path.name}",
                    "durationSeconds": shadow_dur,
                    "segments": shadow_segments,
                },
                "words": {
                    "url": f"/audio/skills/vocabulary/{word_path.name}",
                    "durationSeconds": word_dur,
                    "segments": word_segments,
                },
            }

            manifest[tid] = entry
            MANIFEST_PATH.write_text(
                json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8"
            )
            generated_tracks += 3
            print(
                f"  Saved {listen_path.name} ({listen_dur}s), {shadow_path.name} ({shadow_dur}s), {word_path.name} ({word_dur}s)",
                flush=True,
            )

    elapsed = round(time.time() - t0, 1)
    print(f"\nDone! Generated {generated_tracks} tracks in {elapsed}s -> {MANIFEST_PATH}", flush=True)


if __name__ == "__main__":
    main()
