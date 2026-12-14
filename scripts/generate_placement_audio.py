"""
Generate Authentic Native Placement Listening Audio (42 CEFR items)
Replaces the legacy robotic Windows SAPI PowerShell script with Endoora's
unified Kokoro-82M Studio Pipeline (native_audio_engine.py).
"""

import json
import re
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
    export_wav,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
CORE_ITEMS_PATH = ROOT_DIR / "data" / "placement" / "core-items.json"
AUDIO_DIR = ROOT_DIR / "apps" / "web" / "public" / "audio" / "placement"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

SPEAKER_SPLIT_RE = re.compile(r"(?:^|\n)\s*([A-Z][a-zA-Z0-9.'\s()-]{0,24}):\s+")


def parse_turns(item_id: str, transcript: str) -> list[DialogueTurn]:
    """Detect multi-speaker scripts (e.g., 'Woman: ... Man: ...') or treat as monologue."""
    # Check inline speaker markers like "Speaker A: ... Speaker B: ..."
    matches = list(re.finditer(r"(?:^|\s)([A-Z][a-zA-Z]{1,18}):\s+", transcript))
    if len(matches) >= 2:
        turns: list[DialogueTurn] = []
        for idx, m in enumerate(matches):
            speaker = m.group(1).strip()
            start = m.end()
            end = matches[idx + 1].start() if idx + 1 < len(matches) else len(transcript)
            text = transcript[start:end].strip()
            if text:
                turns.append(DialogueTurn(id=f"{item_id}-{idx+1}", speaker=speaker, text=text))
        if turns:
            return turns
    return [DialogueTurn(id=f"{item_id}-1", speaker="Narrator", text=transcript.strip())]


def main() -> None:
    if not CORE_ITEMS_PATH.exists():
        raise FileNotFoundError(f"core-items.json not found at {CORE_ITEMS_PATH}")

    items = json.loads(CORE_ITEMS_PATH.read_text(encoding="utf-8"))
    listening_items = [it for it in items if it.get("section") == "listening"]
    print(f"Found {len(listening_items)} placement listening items.")

    engine = NativeAudioEngine()
    accents = ["American", "British", "American", "British", "Canadian", "Australian"]

    for idx, item in enumerate(listening_items, start=1):
        item_id = item["id"]
        cefr = item.get("cefr_level", "B1")
        transcript = item.get("transcript", "").strip()
        if not transcript:
            print(f"  [SKIP] {item_id}: empty transcript")
            continue

        accent = accents[(idx - 1) % len(accents)]
        turns = parse_turns(item_id, transcript)
        samples, _timings, voices = engine.synthesize_dialogue(
            turns=turns,
            accent=accent,
            cefr_level=cefr,
            seed_key=item_id,
            add_room_tone=True,
        )
        wav_path = AUDIO_DIR / f"{item_id}.wav"
        export_wav(samples, wav_path, sample_rate=SAMPLE_RATE)
        dur = len(samples) / SAMPLE_RATE
        size_kb = wav_path.stat().st_size / 1024
        print(f"  [{idx:02d}/{len(listening_items)}] {item_id} ({cefr} | {accent} | {voices}) -> {dur:.1f}s ({size_kb:.0f} KB)", flush=True)

    print(f"\nSUCCESS: Regenerated all {len(listening_items)} placement audio files with Kokoro-82M!")


if __name__ == "__main__":
    main()
