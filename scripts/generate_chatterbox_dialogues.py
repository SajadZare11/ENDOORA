"""
Standalone GPU-Ready Flagship Dialogue Generator using Chatterbox TTS
=====================================================================

Optional premium upgrade script for generating ultra-expressive, emotionally nuanced
flagship English dialogues (for Speaking or Listening) when a CUDA GPU (>= 6 GB VRAM,
e.g. domestic GPU server or Google Colab) is available.

This script is intentionally standalone so local CPU / 2 GB VRAM development machines
do NOT need to install PyTorch CUDA or `chatterbox-tts`.

Prerequisites on GPU machine:
  pip install chatterbox-tts torch torchaudio lameenc scipy soundfile numpy

Usage examples:
  # Generate flagship Speaking Listening tracks (A1-1 and B1-1) using Chatterbox TTS:
  python scripts/generate_chatterbox_dialogues.py --module speaking --only a1-1-introducing-yourself --accent en-US

  # Generate flagship Listening Workshop lessons with custom speaker reference WAVs:
  python scripts/generate_chatterbox_dialogues.py --module listening --only a1-daily-001 --ref-dir ./voice-refs/

  # Control expressiveness (exaggeration: 0.3=calm .. 0.7=expressive, cfg_weight: 0.3..0.6):
  python scripts/generate_chatterbox_dialogues.py --module speaking --only a1-1-introducing-yourself --exaggeration 0.55 --cfg-weight 0.5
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

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "scripts"))

from native_audio_engine import (
    FEMALE_HINTS,
    MALE_HINTS,
    SAMPLE_RATE,
    clean_spoken_text,
    export_mp3,
    master_studio_audio,
    _apply_edge_fades,
)


def _resample_if_needed(samples: np.ndarray, orig_sr: int, target_sr: int = SAMPLE_RATE) -> np.ndarray:
    if orig_sr == target_sr or len(samples) == 0:
        return samples.astype(np.float32)
    from scipy.signal import resample_poly
    from math import gcd

    g = gcd(orig_sr, target_sr)
    up = target_sr // g
    down = orig_sr // g
    return resample_poly(samples.astype(np.float32), up, down).astype(np.float32)


def _load_speaking_sessions() -> list[dict]:
    node_code = r"""
import { A1_A2_SESSIONS } from './apps/web/data/speaking/levels-a1-a2.ts';
import { B1_B2_SESSIONS } from './apps/web/data/speaking/levels-b1-b2.ts';
import { C1_C2_SESSIONS } from './apps/web/data/speaking/levels-c1-c2.ts';
const all = [...A1_A2_SESSIONS, ...B1_B2_SESSIONS, ...C1_C2_SESSIONS];
process.stdout.write(JSON.stringify(all.map(s => ({
  id: s.id,
  level: s.level,
  turns: s.listening.script.map((l, i) => ({ id: `l-${i}`, speaker: l.speaker || 'Speaker', text: l.textEn })),
}))));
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


def _load_listening_lessons() -> list[dict]:
    node_code = r"""
import { A1_LESSONS } from './apps/web/data/listening/a1-lessons.ts';
import { A2_LESSONS } from './apps/web/data/listening/a2-lessons.ts';
import { B1_LESSONS } from './apps/web/data/listening/b1-lessons.ts';
import { B2_LESSONS } from './apps/web/data/listening/b2-lessons.ts';
import { C1_LESSONS } from './apps/web/data/listening/c1-lessons.ts';
import { C2_LESSONS } from './apps/web/data/listening/c2-lessons.ts';
const all = [...A1_LESSONS, ...A2_LESSONS, ...B1_LESSONS, ...B2_LESSONS, ...C1_LESSONS, ...C2_LESSONS];
process.stdout.write(JSON.stringify(all.map(l => ({
  id: l.id,
  level: l.level,
  turns: l.transcript.map(s => ({ id: s.id, speaker: s.speaker || 'Narrator', text: s.textEn })),
}))));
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


def _assign_reference_clips(speakers: list[str], ref_dir: Path | None) -> dict[str, Path | None]:
    """
    Map each speaker to a distinct reference WAV/MP3 prompt if `--ref-dir` is supplied.
    Expected naming convention inside `ref_dir`:
      female_*.wav / male_*.wav (or any *.wav files rotated deterministically).
    """
    unique: list[str] = []
    for sp in speakers:
        if sp not in unique:
            unique.append(sp)

    if not ref_dir or not ref_dir.exists():
        return {sp: None for sp in unique}

    all_refs = sorted(list(ref_dir.glob("*.wav")) + list(ref_dir.glob("*.mp3")))
    female_refs = [p for p in all_refs if p.stem.lower().startswith(("female", "f_", "woman"))] or all_refs
    male_refs = [p for p in all_refs if p.stem.lower().startswith(("male", "m_", "man"))] or all_refs

    used: set[Path] = set()
    mapping: dict[str, Path | None] = {}

    def _pick(pool: list[Path], backup: list[Path]) -> Path | None:
        for p in pool:
            if p not in used:
                used.add(p)
                return p
        for p in backup:
            if p not in used:
                used.add(p)
                return p
        return pool[0] if pool else None

    for idx, sp in enumerate(unique):
        low = sp.lower()
        is_f = any(h in low for h in FEMALE_HINTS)
        is_m = any(h in low for h in MALE_HINTS)
        if is_f and not is_m:
            mapping[sp] = _pick(female_refs, male_refs)
        elif is_m and not is_f:
            mapping[sp] = _pick(male_refs, female_refs)
        else:
            mapping[sp] = _pick(female_refs, male_refs) if idx % 2 == 0 else _pick(male_refs, female_refs)
    return mapping


def main() -> None:
    parser = argparse.ArgumentParser(
        description="GPU-ready Chatterbox TTS flagship dialogue generator for Endoora."
    )
    parser.add_argument("--module", choices=["speaking", "listening"], default="speaking")
    parser.add_argument("--only", type=str, required=True, help="Session/lesson ID to render.")
    parser.add_argument("--accent", choices=["en-US", "en-GB"], default="en-US")
    parser.add_argument("--ref-dir", type=str, default="", help="Optional folder with speaker voice reference clips.")
    parser.add_argument("--exaggeration", type=float, default=0.5, help="Chatterbox emotion expressiveness (0.25-0.8).")
    parser.add_argument("--cfg-weight", type=float, default=0.5, help="Chatterbox pacing/guidance weight (0.2-0.7).")
    parser.add_argument("--device", choices=["auto", "cuda", "cpu"], default="auto")
    args = parser.parse_args()

    try:
        import torch
        from chatterbox.tts import ChatterboxTTS
    except ImportError:
        print(
            "[ERROR] `chatterbox-tts` is not installed in this environment.\n"
            "Run this script on a CUDA GPU machine (>= 6 GB VRAM) after installing:\n"
            "  pip install chatterbox-tts torch torchaudio lameenc scipy soundfile numpy",
            file=sys.stderr,
        )
        sys.exit(1)

    if args.device == "auto":
        device = "cuda" if torch.cuda.is_available() else "cpu"
    else:
        device = args.device

    if device == "cpu":
        print("[WARN] Running Chatterbox on CPU will be slow. A CUDA GPU (>= 6 GB VRAM) is strongly recommended.")

    items = _load_speaking_sessions() if args.module == "speaking" else _load_listening_lessons()
    target = next((item for item in items if item["id"] == args.only), None)
    if target is None:
        print(f"[ERROR] Could not find {args.module} item '{args.only}'.", file=sys.stderr)
        sys.exit(1)

    t0 = time.time()
    print(f"[Chatterbox] Loading ChatterboxTTS on device={device}...", flush=True)
    model = ChatterboxTTS.from_pretrained(device=device)
    model_sr = int(getattr(model, "sr", 24000))

    ref_dir = Path(args.ref_dir) if args.ref_dir else None
    ref_map = _assign_reference_clips([t["speaker"] for t in target["turns"]], ref_dir)

    seed = int(hashlib.md5(f"chatterbox-{target['id']}-{args.accent}".encode("utf-8")).hexdigest()[:8], 16)
    rng = np.random.default_rng(seed)

    lead_samples = int(0.14 * SAMPLE_RATE)
    chunks: list[np.ndarray] = [np.zeros(lead_samples, dtype=np.float32)]
    cursor = lead_samples
    timings: list[dict] = []
    prev_speaker: str | None = None

    for idx, turn in enumerate(target["turns"]):
        if idx > 0:
            pause_sec = float(rng.uniform(0.30, 0.44) if turn["speaker"] != prev_speaker else rng.uniform(0.18, 0.28))
            pause_samples = int(pause_sec * SAMPLE_RATE)
            chunks.append(np.zeros(pause_samples, dtype=np.float32))
            cursor += pause_samples

        spoken = clean_spoken_text(turn["text"])
        ref_path = ref_map.get(turn["speaker"])
        gen_kwargs = {
            "exaggeration": args.exaggeration,
            "cfg_weight": args.cfg_weight,
        }
        if ref_path is not None:
            gen_kwargs["audio_prompt_path"] = str(ref_path)

        wav_tensor = model.generate(spoken, **gen_kwargs)
        wav_np = wav_tensor.squeeze().detach().cpu().numpy().astype(np.float32)
        wav_24k = _resample_if_needed(wav_np, orig_sr=model_sr, target_sr=SAMPLE_RATE)
        wav_24k = _apply_edge_fades(wav_24k, SAMPLE_RATE, fade_ms=12.0)

        start_sec = round(cursor / SAMPLE_RATE, 2)
        chunks.append(wav_24k)
        cursor += len(wav_24k)
        end_sec = round(cursor / SAMPLE_RATE, 2)

        timings.append(
            {
                "index": idx,
                "id": turn["id"],
                "startSeconds": start_sec,
                "endSeconds": end_sec,
                "voice": ref_path.stem if ref_path else "chatterbox-default",
            }
        )
        prev_speaker = turn["speaker"]
        print(f"  [{idx + 1}/{len(target['turns'])}] {turn['speaker']}: {end_sec - start_sec:.2f}s", flush=True)

    chunks.append(np.zeros(int(0.28 * SAMPLE_RATE), dtype=np.float32))
    mastered = master_studio_audio(np.concatenate(chunks), seed=seed, add_room_tone=True)

    if args.module == "speaking":
        short_code = "uk" if args.accent == "en-GB" else "us"
        out_dir = ROOT_DIR / "apps" / "web" / "public" / "audio" / "skills" / "speaking"
        out_mp3 = out_dir / f"{target['id']}.{short_code}.listening.mp3"
        export_mp3(mastered, out_mp3, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
        manifest_path = out_dir / "manifest.json"
        if manifest_path.exists():
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            if target["id"] in manifest and args.accent in manifest[target["id"]].get("accents", {}):
                manifest[target["id"]]["accents"][args.accent]["listening"] = {
                    "url": f"/audio/skills/speaking/{out_mp3.name}",
                    "durationSeconds": round(len(mastered) / SAMPLE_RATE, 2),
                    "voices": {sp: (p.stem if p else "chatterbox") for sp, p in ref_map.items()},
                    "segments": [
                        {
                            "index": t["index"],
                            "startSeconds": t["startSeconds"],
                            "endSeconds": t["endSeconds"],
                            "voice": t["voice"],
                        }
                        for t in timings
                    ],
                }
                manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    else:
        out_dir = ROOT_DIR / "apps" / "web" / "public" / "audio" / "skills" / "listening"
        out_mp3 = out_dir / f"{target['id']}.mp3"
        export_mp3(mastered, out_mp3, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
        manifest_path = out_dir / "manifest.json"
        if manifest_path.exists():
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            manifest[target["id"]] = {
                "id": target["id"],
                "engine": "chatterbox-tts",
                "primaryAudioUrl": f"/audio/skills/listening/{out_mp3.name}",
                "durationSeconds": round(len(mastered) / SAMPLE_RATE),
                "voices": {sp: (p.stem if p else "chatterbox") for sp, p in ref_map.items()},
                "sentences": [
                    {
                        "id": t["id"],
                        "startSeconds": t["startSeconds"],
                        "endSeconds": t["endSeconds"],
                    }
                    for t in timings
                ],
            }
            manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"\n[OK] Wrote flagship Chatterbox dialogue: {out_mp3} in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
