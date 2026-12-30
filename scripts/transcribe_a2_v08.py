# -*- coding: utf-8 -*-
import json
import os
from faster_whisper import WhisperModel

video_dir = r'E:\0\Work\Website\The General Website\Speakout and AEF Videos\AEF\A2 level'
for f in os.listdir(video_dir):
    if 'Ep3' in f:
        print("Ep3 file:", f)

video_path = os.path.join(video_dir, 'AEF3e_SB2_PE_Ep3_Rob_has_a_problem.mp4')
model_path = r'E:\0\Work\Website\The General Website\Endoora\scripts\whisper-tiny.en'

print(f"Loading model from {model_path}...")
model = WhisperModel(model_path, device="cpu", compute_type="int8")

print(f"Transcribing {video_path}...")
segments, info = model.transcribe(
    video_path,
    word_timestamps=True,
    language="en",
    beam_size=5,
    vad_filter=True,
    vad_parameters=dict(min_silence_duration_ms=300)
)

results = {
    "duration": info.duration,
    "segments": []
}

for segment in segments:
    words = []
    if segment.words:
        for w in segment.words:
            words.append({
                "word": w.word,
                "start": round(w.start, 2),
                "end": round(w.end, 2),
                "probability": round(w.probability, 2)
            })
    results["segments"].append({
        "id": segment.id,
        "start": round(segment.start, 2),
        "end": round(segment.end, 2),
        "text": segment.text.strip(),
        "words": words
    })

out_json = r'E:\0\Work\Website\The General Website\Endoora\scripts\a2-v08-whisper.json'
with open(out_json, "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"Transcription complete! Duration: {info.duration:.2f}s, Segments: {len(results['segments'])}")
