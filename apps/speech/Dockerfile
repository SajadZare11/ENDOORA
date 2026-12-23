FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    ENDOORA_KOKORO_CACHE_DIR=/data/kokoro \
    ENDOORA_WHISPER_CACHE_DIR=/data/whisper \
    ENDOORA_TTS_CACHE_DIR=/data/tts-cache \
    ENDOORA_WAV2VEC2_CACHE_DIR=/data/wav2vec2-phoneme \
    ENDOORA_WHISPER_MODEL=small.en \
    ENDOORA_WHISPER_DEVICE=auto \
    ENDOORA_WHISPER_COMPUTE_TYPE=int8

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

COPY apps/speech/requirements.txt /app/apps/speech/requirements.txt
RUN pip install --no-cache-dir -r /app/apps/speech/requirements.txt

COPY apps/speech /app/apps/speech

RUN useradd --create-home --uid 1001 endoora && \
    mkdir -p /data/kokoro /data/whisper /data/tts-cache /data/wav2vec2-phoneme && \
    chown -R endoora:endoora /app /data

USER endoora

EXPOSE 8001

HEALTHCHECK --interval=20s --timeout=5s --start-period=45s --retries=5 \
    CMD python -c "import urllib.request; r = urllib.request.urlopen('http://127.0.0.1:8001/health', timeout=4); raise SystemExit(0 if r.status == 200 else 1)"

CMD ["uvicorn", "apps.speech.main:app", "--host", "0.0.0.0", "--port", "8001", "--workers", "1"]
