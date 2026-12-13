"""
Generate Authentic Multi-Speaker Native Audio for all 18 CEFR Listening Lessons.

Uses edge-tts neural voices matched to each lesson's accent and speaker roles:
- Speaks ONLY the actual dialogue/monologue lines (never announces speaker names like "Barista:")
- Assigns distinct natural voices to each speaker in conversations/interviews/debates
- Inserts natural pauses between turns and computes exact MP3 frame timestamps
- Outputs MP3 files to apps/web/public/audio/skills/listening/{lesson_id}.mp3
- Writes exact sentence timing manifest to apps/web/public/audio/skills/listening/manifest.json
"""

import asyncio
import json
import re
import subprocess
import sys
from pathlib import Path

if sys.platform == "win32":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8")

import edge_tts

ROOT_DIR = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT_DIR / "apps" / "web"
OUTPUT_DIR = WEB_DIR / "public" / "audio" / "skills" / "listening"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Natural Neural Voice Pools per Accent: (female_voices, male_voices)
ACCENT_VOICES = {
    "American": (
        ["en-US-JennyNeural", "en-US-AriaNeural"],
        ["en-US-GuyNeural", "en-US-ChristopherNeural"],
    ),
    "British": (
        ["en-GB-SoniaNeural", "en-GB-LibbyNeural"],
        ["en-GB-RyanNeural", "en-GB-ThomasNeural"],
    ),
    "Australian": (
        ["en-AU-NatashaNeural"],
        ["en-GB-RyanNeural"],
    ),
    "Canadian": (
        ["en-CA-ClaraNeural"],
        ["en-CA-LiamNeural"],
    ),
    "Irish": (
        ["en-IE-EmilyNeural"],
        ["en-IE-ConnorNeural"],
    ),
    "International": (
        ["en-GB-SoniaNeural", "en-IE-EmilyNeural"],
        ["en-US-GuyNeural", "en-GB-RyanNeural"],
    ),
}

# CEFR-appropriate natural speech rate adjustments
LEVEL_RATES = {
    "A1": "-8%",
    "A2": "-5%",
    "B1": "-2%",
    "B2": "+0%",
    "C1": "+0%",
    "C2": "+0%",
}

FEMALE_HINTS = ("diana", "elena", "sarah", "emma", "anna", "lisa", "maria", "receptionist", "barista", "host")
MALE_HINTS = ("marcus", "thorne", "chen", "professor", "critic", "announcer")

# MPEG-2 Layer III, 24kHz, 48kbps, Mono silent frame (144 bytes, 24ms duration)
SILENT_FRAME_24K_48K = bytes([0xFF, 0xF3, 0x64, 0xC4]) + bytes(140)
FRAME_DURATION_SEC = 576.0 / 24000.0  # 0.024s per frame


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


def extract_mp3_frames_and_duration(raw: bytes) -> tuple[bytes, float]:
    """Parse raw MPEG frames from edge-tts output and return (clean_frames, duration_seconds)."""
    i = 0
    n = len(raw)

    # Skip ID3v2 header if present
    if n >= 10 and raw[:3] == b"ID3":
        size = (
            ((raw[6] & 0x7F) << 21)
            | ((raw[7] & 0x7F) << 14)
            | ((raw[8] & 0x7F) << 7)
            | (raw[9] & 0x7F)
        )
        i = 10 + size

    bitrate_table_mpeg2_l3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
    bitrate_table_mpeg1_l3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
    sr_table = {
        3: [44100, 48000, 32000, 0],  # MPEG 1
        2: [22050, 24000, 16000, 0],  # MPEG 2
        0: [11025, 12000, 8000, 0],   # MPEG 2.5
    }

    frames = bytearray()
    total_duration = 0.0

    while i + 4 <= n:
        b0, b1, b2 = raw[i], raw[i + 1], raw[i + 2]
        if b0 == 0xFF and (b1 & 0xE0) == 0xE0:
            version_id = (b1 >> 3) & 0x03
            layer_id = (b1 >> 1) & 0x03
            bitrate_idx = (b2 >> 4) & 0x0F
            sr_idx = (b2 >> 2) & 0x03
            padding = (b2 >> 1) & 0x01

            if version_id in sr_table and layer_id == 1 and 0 < bitrate_idx < 15 and sr_idx < 3:
                sr = sr_table[version_id][sr_idx]
                if version_id == 3:
                    br = bitrate_table_mpeg1_l3[bitrate_idx] * 1000
                    samples = 1152
                    frame_len = (144 * br) // sr + padding
                else:
                    br = bitrate_table_mpeg2_l3[bitrate_idx] * 1000
                    samples = 576
                    frame_len = (72 * br) // sr + padding

                if i + frame_len <= n and frame_len > 0:
                    frames.extend(raw[i : i + frame_len])
                    total_duration += samples / sr
                    i += frame_len
                    continue
        i += 1

    return bytes(frames), total_duration


def make_silence(duration_sec: float) -> tuple[bytes, float]:
    num_frames = max(1, round(duration_sec / FRAME_DURATION_SEC))
    return SILENT_FRAME_24K_48K * num_frames, num_frames * FRAME_DURATION_SEC


def clean_spoken_text(text: str) -> str:
    """Ensure no accidental speaker prefix is spoken aloud."""
    cleaned = text.strip()
    # Strip leading "Speaker:" if ever present inside textEn
    cleaned = re.sub(r"^[A-Z][a-zA-Z\s().]{1,28}:\s+", "", cleaned)
    return cleaned


def assign_voices(lesson: dict) -> dict[str, str]:
    accent = lesson["accent"]
    females, males = ACCENT_VOICES.get(accent, ACCENT_VOICES["American"])

    speakers: list[str] = []
    for s in lesson["transcript"]:
        sp = s["speaker"]
        if sp not in speakers:
            speakers.append(sp)

    voice_map: dict[str, str] = {}
    used_voices: set[str] = set()

    def pick_unused(primary: list[str], secondary: list[str]) -> str:
        for v in primary:
            if v not in used_voices:
                used_voices.add(v)
                return v
        for v in secondary:
            if v not in used_voices:
                used_voices.add(v)
                return v
        return primary[0]

    for idx, sp in enumerate(speakers):
        lower = sp.lower()
        prefer_female = any(h in lower for h in FEMALE_HINTS)
        prefer_male = any(h in lower for h in MALE_HINTS)

        if prefer_female and not prefer_male:
            voice_map[sp] = pick_unused(females, males)
        elif prefer_male and not prefer_female:
            voice_map[sp] = pick_unused(males, females)
        else:
            if idx % 2 == 0:
                voice_map[sp] = pick_unused(females, males)
            else:
                voice_map[sp] = pick_unused(males, females)

    return voice_map


async def synthesize_line(text: str, voice: str, rate: str, retries: int = 5) -> tuple[bytes, float]:
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            comm = edge_tts.Communicate(text, voice, rate=rate)
            buf = bytearray()
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    buf.extend(chunk["data"])
            frames, dur = extract_mp3_frames_and_duration(bytes(buf))
            if len(frames) > 0 and dur > 0.1:
                await asyncio.sleep(0.25)
                return frames, dur
            raise RuntimeError("Empty audio frames returned")
        except Exception as exc:
            last_err = exc
            wait_s = attempt * 1.5
            print(f"    [retry {attempt}/{retries}] {voice}: {exc} (waiting {wait_s:.1f}s)")
            await asyncio.sleep(wait_s)
    raise RuntimeError(f"Failed after {retries} retries for voice {voice}: {last_err}")


async def generate_lesson_audio(lesson: dict) -> dict:
    lesson_id = lesson["id"]
    rate = LEVEL_RATES.get(lesson["level"], "+0%")
    voice_map = assign_voices(lesson)
    print(f"\n[{lesson_id}] ({lesson['level']} | {lesson['accent']}) voices={voice_map} rate={rate}")

    combined = bytearray()
    # Small 120ms lead-in silence so playback start is never clipped
    lead_bytes, current_time = make_silence(0.12)
    combined.extend(lead_bytes)

    timings = []
    prev_speaker = None

    for idx, sent in enumerate(lesson["transcript"]):
        speaker = sent["speaker"]
        spoken = clean_spoken_text(sent["textEn"])
        voice = voice_map[speaker]

        if idx > 0:
            pause_sec = 0.45 if speaker != prev_speaker else 0.28
            pause_bytes, pause_dur = make_silence(pause_sec)
            combined.extend(pause_bytes)
            current_time += pause_dur

        start_sec = round(current_time, 2)
        frames, dur = await synthesize_line(spoken, voice, rate)
        combined.extend(frames)
        current_time += dur
        end_sec = round(current_time, 2)

        timings.append({
            "id": sent["id"],
            "startSeconds": start_sec,
            "endSeconds": end_sec,
        })
        prev_speaker = speaker
        print(f"  {idx+1:02d}. [{start_sec:5.2f}s - {end_sec:5.2f}s] ({voice}) {spoken[:55]}...")

    # Small trailing silence
    trail_bytes, trail_dur = make_silence(0.25)
    combined.extend(trail_bytes)
    total_duration = round(current_time + trail_dur)

    out_path = OUTPUT_DIR / f"{lesson_id}.mp3"
    out_path.write_bytes(bytes(combined))
    size_kb = len(combined) / 1024
    print(f"  [OK] Saved {out_path.name} ({size_kb:.1f} KB, {total_duration}s)")

    return {
        "id": lesson_id,
        "primaryAudioUrl": f"/audio/skills/listening/{lesson_id}.mp3",
        "durationSeconds": total_duration,
        "voices": voice_map,
        "sentences": timings,
    }


async def main():
    lessons = load_lessons_from_ts()
    print(f"Loaded {len(lessons)} listening lessons.")

    manifest_path = OUTPUT_DIR / "manifest.json"
    manifest = {}
    if manifest_path.exists():
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception:
            manifest = {}

    for lesson in lessons:
        lid = lesson["id"]
        out_path = OUTPUT_DIR / f"{lid}.mp3"
        if lid in manifest and out_path.exists() and out_path.stat().st_size > 4096:
            print(f"[{lid}] Already generated ({out_path.stat().st_size / 1024:.1f} KB), skipping.")
            continue
        entry = await generate_lesson_audio(lesson)
        manifest[lid] = entry
        manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"\nAll {len(manifest)} lessons synthesized successfully! Manifest: {manifest_path}")


if __name__ == "__main__":
    asyncio.run(main())
