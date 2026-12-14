"""
Generate Authentic Native Reference Audio for Spectrogram Neural GOP Lab
Uses Endoora's unified Kokoro-82M Studio Pipeline (native_audio_engine.py)
and saves studio-mastered MP3s to apps/web/public/audio/reference/
"""

import sys
from pathlib import Path

if sys.platform == "win32":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8")

from native_audio_engine import SAMPLE_RATE, NativeAudioEngine, export_mp3

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUT_DIR = BASE_DIR / "apps" / "web" / "public" / "audio" / "reference"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# (filename, text, accent, voice_override)
REFERENCE_ITEMS = [
    # AEF Utterances (American)
    ("aef_hotel_checkin.mp3", "Good evening. I have a reservation for a single room with a bath.", "American", "af_heart"),
    ("aef_cafe_order.mp3", "Can I have a double espresso and a bottle of mineral water, please?", "American", "af_bella"),
    ("aef_street_directions.mp3", "Excuse me, could you tell me where the nearest subway station is?", "American", "am_michael"),

    # Speakout Utterances (British)
    ("speakout_city_life.mp3", "Living in a bustling capital gives you endless cultural opportunities and events.", "British", "bf_emma"),
    ("speakout_technology_interview.mp3", "I think modern technology will reshape how future generations work and communicate.", "British", "bm_george"),

    # IELTS Speaking Utterances
    ("ielts_part1_hometown.mp3", "My hometown is famous for its warm weather and friendly hospitable people.", "British", "bf_emma"),
    ("ielts_part2_challenge.mp3", "That experience taught me how to stay calm and solve unexpected problems under pressure.", "American", "am_michael"),
    ("ielts_part3_environment.mp3", "Governments should invest heavily in renewable energy to protect our vulnerable planet.", "British", "bm_george"),

    # Persian L1 Contrasts
    ("p_th_voiceless.mp3", "Think carefully about the three thin paths through the forest.", "American", "af_heart"),
    ("p_dh_voiced.mp3", "This smooth leather is better than that other coat over there.", "American", "af_heart"),
    ("p_wv_contrast.mp3", "Be very wary of cold winter winds when visiting the west valley.", "American", "am_michael"),
    ("p_clusters_sp_st.mp3", "Students start to speak Spanish and study special sport skills.", "American", "af_bella"),
    ("p_ng_nasal.mp3", "The young singer is singing a charming English song this morning.", "British", "bf_emma"),

    # Minimal Pairs
    ("min_sheep_ship.mp3", "The ship carries twenty white sheep.", "American", "af_heart"),
    ("min_thick_sick.mp3", "I think that thick cloth makes me feel sick.", "American", "af_heart"),
    ("min_think_sink.mp3", "Think before you sink in deep water.", "American", "am_michael"),
]


def main() -> None:
    print(f"Target Directory: {OUTPUT_DIR}")
    print(f"Engine: Kokoro-82M Studio Pipeline | Total items: {len(REFERENCE_ITEMS)}")
    engine = NativeAudioEngine()

    for filename, text, accent, voice in REFERENCE_ITEMS:
        target_path = OUTPUT_DIR / filename
        samples = engine.synthesize_monologue(
            text=text,
            accent=accent,
            cefr_level="B1",
            voice_override=voice,
            seed_key=filename,
            add_room_tone=True,
        )
        export_mp3(samples, target_path, sample_rate=SAMPLE_RATE, bitrate_kbps=128)
        size_kb = target_path.stat().st_size / 1024
        print(f"  [OK] {filename} ({voice}, {size_kb:.1f} KB)", flush=True)

    print("\nReference audio dataset generation complete!")


if __name__ == "__main__":
    main()
