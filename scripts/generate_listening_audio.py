"""
Generate Authentic Native Multi-Speaker Audio for all CEFR Listening Lessons
using the unified Endoora Kokoro-82M Studio Pipeline (native_audio_engine.py).

Usage:
  python scripts/generate_listening_audio.py          # Generate only missing lessons
  python scripts/generate_listening_audio.py --force  # Regenerate all lessons
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path

if sys.platform == "win32":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8")

from native_audio_engine import (
    SAMPLE_RATE,
    DialogueTurn,
    NativeAudioEngine,
    export_mp3,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT_DIR / "apps" / "web"
OUTPUT_DIR = WEB_DIR / "public" / "audio" / "skills" / "listening"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def load_lessons_from_ts() -> list[dict]:
    node_code = r"""
import { A1_LESSONS } from './apps/web/data/listening/a1-lessons.ts';
import { A2_LESSONS } from './apps/web/data/listening/a2-lessons.ts';
import { B1_LESSONS } from './apps/web/data/listening/b1-lessons.ts';
import { B2_LESSONS } from './apps/web/data/listening/b2-lessons.ts';
import { C1_LESSONS } from './apps/web/data/listening/c1-lessons.ts';
import { C2_LESSONS } from './apps/web/data/listening/c2-lessons.ts';
const all = [...A1_LESSONS, ...A2_LESSONS, ...B1_LESSONS, ...B2_LESSONS, ...C1_LESSONS, ...C2_LESSONS];
const minimal = all.map(l => ({
  id: l.id,
  level: l.level,
  accent: l.accent,
  contentType: l.contentType,
  transcript: l.transcript.map(s => ({
    id: s.id,
    speaker: s.speaker || 'Narrator',
    textEn: s.textEn,
  })),
}));
process.stdout.write(JSON.stringify(minimal));
"""
    res = subprocess.run(
        ["node", "--experimental-strip-types", "-e", node_code],
        cwd=str(ROOT_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate native Kokoro-82M audio for CEFR listening lessons.")
    parser.add_argument("--force", action="store_true", help="Regenerate all lessons even if MP3 already exists.")
    parser.add_argument("--only", type=str, default="", help="Optional single lesson ID to regenerate.")
    args = parser.parse_args()

    lessons = load_lessons_from_ts()
    print(f"Loaded {len(lessons)} listening lessons.")

    manifest_path = OUTPUT_DIR / "manifest.json"
    manifest: dict = {}
    if manifest_path.exists():
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception:
            manifest = {}

    engine = NativeAudioEngine()
    generated = 0

    for lesson in lessons:
        lid = lesson["id"]
        if args.only and lid != args.only:
            continue

        out_path = OUTPUT_DIR / f"{lid}.mp3"
        is_kokoro = manifest.get(lid, {}).get("engine") == "kokoro-82m"
        if not args.force and is_kokoro and out_path.exists() and out_path.stat().st_size > 4096:
            print(f"[{lid}] Already generated with Kokoro-82M ({out_path.stat().st_size / 1024:.1f} KB), skipping.")
            continue

        turns = [
            DialogueTurn(id=s["id"], speaker=s["speaker"], text=s["textEn"])
            for s in lesson["transcript"]
        ]
        print(f"\n[{lid}] ({lesson['level']} | {lesson['accent']} | {len(turns)} turns)", flush=True)
        samples, timings, voices = engine.synthesize_dialogue(
            turns=turns,
            accent=lesson["accent"],
            cefr_level=lesson["level"],
            seed_key=lid,
            add_room_tone=True,
        )
        export_mp3(samples, out_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
        total_duration = round(len(samples) / SAMPLE_RATE)
        size_kb = out_path.stat().st_size / 1024
        print(f"  voices={voices} -> {out_path.name} ({size_kb:.1f} KB, {total_duration}s)", flush=True)

        manifest[lid] = {
            "id": lid,
            "engine": "kokoro-82m",
            "primaryAudioUrl": f"/audio/skills/listening/{lid}.mp3",
            "durationSeconds": total_duration,
            "voices": voices,
            "sentences": [
                {
                    "id": t.id,
                    "startSeconds": t.start_seconds,
                    "endSeconds": t.end_seconds,
                }
                for t in timings
            ],
        }
        manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
        generated += 1

    print(f"\nDone! Generated {generated} lessons with Kokoro-82M. Manifest: {manifest_path}")


if __name__ == "__main__":
    main()
