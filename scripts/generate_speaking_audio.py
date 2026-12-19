"""
Generate Studio-Grade Native English Audio (US & UK) for all 30 Speaking Sessions (A1–C2)
using the unified Endoora Kokoro-82M Studio Pipeline (native_audio_engine.py).

Generates 4 mastered MP3 tracks per session per accent (en-US and en-GB):
  1. listening  - Natural multi-speaker dialogue / monologue with studio room tone & timings
  2. shadowing  - Clean sentence-by-sentence track with 0.55s isolation gaps & exact timings
  3. vocabulary - Crisp phrase pronunciations with 0.55s isolation gaps & exact timings
  4. questions  - Natural spoken First Speaking prompt questions with 0.55s gaps & exact timings

Outputs:
  apps/web/public/audio/skills/speaking/{sessionId}.{us|uk}.{section}.mp3
  apps/web/public/audio/skills/speaking/manifest.json

Usage:
  .\.venv\Scripts\python.exe scripts\generate_speaking_audio.py
  .\.venv\Scripts\python.exe scripts\generate_speaking_audio.py --only a1-1-introducing-yourself
  .\.venv\Scripts\python.exe scripts\generate_speaking_audio.py --force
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
OUTPUT_DIR = WEB_DIR / "public" / "audio" / "skills" / "speaking"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
MANIFEST_PATH = OUTPUT_DIR / "manifest.json"

ACCENT_SPECS: list[tuple[str, str, str]] = [
    ("en-US", "us", "American"),
    ("en-GB", "uk", "British"),
]


def load_speaking_sessions_from_ts() -> list[dict]:
    node_code = r"""
import { A1_A2_SESSIONS } from './apps/web/data/speaking/levels-a1-a2.ts';
import { B1_B2_SESSIONS } from './apps/web/data/speaking/levels-b1-b2.ts';
import { C1_C2_SESSIONS } from './apps/web/data/speaking/levels-c1-c2.ts';

const all = [...A1_A2_SESSIONS, ...B1_B2_SESSIONS, ...C1_C2_SESSIONS];
const minimal = all.map((s) => ({
  id: s.id,
  level: s.level,
  topicNumber: s.topicNumber,
  titleEn: s.titleEn,
  listening: s.listening.script.map((line, idx) => ({
    id: `l-${idx}`,
    speaker: line.speaker || 'Speaker',
    textEn: line.textEn,
  })),
  shadowing: s.shadowing.sentences,
  vocabulary: s.vocabulary.items.map((v) => v.phrase),
  questions: s.firstSpeaking.questions,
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
    """
    Synthesize a list of standalone items (shadowing sentences, vocabulary phrases,
    or prompt questions) into one mastered MP3 sprite with generous silence gaps
    so seeking & stopping on any individual segment has zero audio bleed.
    """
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


def track_files_exist(session_id: str, short_code: str) -> bool:
    for section in ("listening", "shadowing", "vocabulary", "questions"):
        p = OUTPUT_DIR / f"{session_id}.{short_code}.{section}.mp3"
        if not p.exists() or p.stat().st_size < 2048:
            return False
    return True


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate native Kokoro-82M studio audio (US & UK) for all Speaking sessions."
    )
    parser.add_argument("--force", action="store_true", help="Regenerate all audio even if already present.")
    parser.add_argument("--only", type=str, default="", help="Generate only a single session ID.")
    parser.add_argument(
        "--accent",
        type=str,
        choices=["all", "en-US", "en-GB"],
        default="all",
        help="Optionally limit generation to one accent.",
    )
    args = parser.parse_args()

    sessions = load_speaking_sessions_from_ts()
    print(f"Loaded {len(sessions)} speaking sessions from TypeScript data.", flush=True)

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

    for s_idx, session in enumerate(sessions, start=1):
        sid = session["id"]
        level = session["level"]
        if args.only and sid != args.only:
            continue

        entry = manifest.get(sid) or {"sessionId": sid, "level": level, "accents": {}}
        entry["sessionId"] = sid
        entry["level"] = level
        entry.setdefault("accents", {})

        for accent_code, short_code, engine_accent in selected_accents:
            existing_accent = entry["accents"].get(accent_code)
            if (
                not args.force
                and existing_accent
                and existing_accent.get("engine") == "kokoro-82m"
                and track_files_exist(sid, short_code)
            ):
                print(f"[{s_idx:02d}/{len(sessions)}] {sid} ({accent_code}) already generated, skipping.", flush=True)
                continue

            print(f"\n[{s_idx:02d}/{len(sessions)}] {sid} | {level} | {accent_code}", flush=True)
            base_speed = CEFR_SPEEDS.get(level, 0.98)
            seed_base = f"speaking-{sid}-{short_code}"

            # 1. Listening dialogue / monologue
            turns = [
                DialogueTurn(id=line["id"], speaker=line["speaker"], text=line["textEn"])
                for line in session["listening"]
            ]
            listen_samples, listen_timings, voice_map = engine.synthesize_dialogue(
                turns=turns,
                accent=engine_accent,
                cefr_level=level,
                seed_key=f"{seed_base}-listening",
                add_room_tone=True,
            )
            listen_path = OUTPUT_DIR / f"{sid}.{short_code}.listening.mp3"
            export_mp3(listen_samples, listen_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
            listen_dur = round(len(listen_samples) / SAMPLE_RATE, 2)

            # Anchor voice for Shadowing / Vocabulary / Questions = first speaker's voice
            first_speaker = session["listening"][0]["speaker"]
            anchor_voice = voice_map[first_speaker]
            anchor_lang = "en-gb" if anchor_voice.startswith("b") else "en-us"

            # 2. Shadowing sentences
            shadow_speed = float(np.clip(base_speed * 0.97, 0.86, 1.02))
            shadow_samples, shadow_segments = synthesize_isolated_track(
                engine=engine,
                texts=session["shadowing"],
                voice=anchor_voice,
                lang=anchor_lang,
                speed=shadow_speed,
                seed_key=f"{seed_base}-shadowing",
                gap_seconds=0.55,
            )
            shadow_path = OUTPUT_DIR / f"{sid}.{short_code}.shadowing.mp3"
            export_mp3(shadow_samples, shadow_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
            shadow_dur = round(len(shadow_samples) / SAMPLE_RATE, 2)

            # 3. Vocabulary phrases (crisp, clear articulation)
            vocab_speed = float(np.clip(min(base_speed, 0.94), 0.86, 0.94))
            vocab_samples, vocab_segments = synthesize_isolated_track(
                engine=engine,
                texts=session["vocabulary"],
                voice=anchor_voice,
                lang=anchor_lang,
                speed=vocab_speed,
                seed_key=f"{seed_base}-vocabulary",
                gap_seconds=0.55,
            )
            vocab_path = OUTPUT_DIR / f"{sid}.{short_code}.vocabulary.mp3"
            export_mp3(vocab_samples, vocab_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
            vocab_dur = round(len(vocab_samples) / SAMPLE_RATE, 2)

            # 4. First Speaking questions
            # Use second speaker voice if dialogue has 2 speakers (feels like examiner/partner asking!), else anchor
            speaker_voices = list(voice_map.values())
            question_voice = speaker_voices[1] if len(speaker_voices) > 1 else anchor_voice
            question_lang = "en-gb" if question_voice.startswith("b") else "en-us"
            q_samples, q_segments = synthesize_isolated_track(
                engine=engine,
                texts=session["questions"],
                voice=question_voice,
                lang=question_lang,
                speed=base_speed,
                seed_key=f"{seed_base}-questions",
                gap_seconds=0.55,
            )
            q_path = OUTPUT_DIR / f"{sid}.{short_code}.questions.mp3"
            export_mp3(q_samples, q_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
            q_dur = round(len(q_samples) / SAMPLE_RATE, 2)

            entry["accents"][accent_code] = {
                "accent": accent_code,
                "engine": "kokoro-82m",
                "listening": {
                    "url": f"/audio/skills/speaking/{listen_path.name}",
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
                    "url": f"/audio/skills/speaking/{shadow_path.name}",
                    "durationSeconds": shadow_dur,
                    "voices": {"Coach": anchor_voice},
                    "segments": shadow_segments,
                },
                "vocabulary": {
                    "url": f"/audio/skills/speaking/{vocab_path.name}",
                    "durationSeconds": vocab_dur,
                    "voices": {"Coach": anchor_voice},
                    "segments": vocab_segments,
                },
                "questions": {
                    "url": f"/audio/skills/speaking/{q_path.name}",
                    "durationSeconds": q_dur,
                    "voices": {"Examiner": question_voice},
                    "segments": q_segments,
                },
            }

            manifest[sid] = entry
            MANIFEST_PATH.write_text(
                json.dumps(manifest, indent=2, ensure_ascii=False),
                encoding="utf-8",
            )
            generated_tracks += 4
            print(
                f"  voices={voice_map} | listen={listen_dur}s, shadow={shadow_dur}s, vocab={vocab_dur}s, q={q_dur}s",
                flush=True,
            )

    elapsed = time.time() - t0
    print(f"\nDone! Generated {generated_tracks} MP3 tracks in {elapsed:.1f}s.", flush=True)
    print(f"Manifest saved to: {MANIFEST_PATH}", flush=True)


if __name__ == "__main__":
    main()
