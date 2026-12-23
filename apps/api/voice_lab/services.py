import json
import logging
import math
import os
import pathlib
import tempfile
import urllib.error
import urllib.request
import uuid
from datetime import timedelta
from typing import Any, Dict, Optional

from django.conf import settings
from django.utils import timezone
from django.db import transaction

from .models import VoicePreference, VoiceRecording

logger = logging.getLogger(__name__)
_WHISPER_MODEL = None


def _get_local_whisper_model():
    global _WHISPER_MODEL
    if _WHISPER_MODEL is not None:
        return _WHISPER_MODEL

    repo_root = pathlib.Path(settings.BASE_DIR).parent.parent
    whisper_model_name = getattr(settings, "ENDOORA_WHISPER_MODEL", "small.en") or "small.en"
    whisper_cache_dir = repo_root / ".cache" / "whisper"

    try:
        from faster_whisper import WhisperModel  # type: ignore

        if whisper_cache_dir.exists():
            _WHISPER_MODEL = WhisperModel(
                whisper_model_name,
                device="cpu",
                compute_type="int8",
                download_root=str(whisper_cache_dir),
                local_files_only=True,
            )
            return _WHISPER_MODEL
    except Exception as exc:
        logger.info("Local faster-whisper (%s) unavailable (%s); relying on speech microservice.", whisper_model_name, exc)

    return None


def _transcribe_via_speech_service(audio_bytes: bytes, filename: str, content_type: str = "audio/webm") -> str:
    base_url = (
        getattr(settings, "ENDOORA_STT_SERVICE_URL", "")
        or getattr(settings, "ENDOORA_TTS_SERVICE_URL", "")
    ).strip().rstrip("/")
    if not base_url or not audio_bytes:
        return ""

    boundary = f"----EndooraSpeechBoundary{uuid.uuid4().hex}"
    safe_name = (filename or "recording.webm").replace('"', "")
    safe_ct = (content_type or "audio/webm").split(";", 1)[0].strip()

    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{safe_name}"\r\n'
        f"Content-Type: {safe_ct}\r\n\r\n"
    ).encode("utf-8") + audio_bytes + (
        f"\r\n--{boundary}\r\n"
        f'Content-Disposition: form-data; name="language"\r\n\r\nen'
        f"\r\n--{boundary}--\r\n"
    ).encode("utf-8")

    req = urllib.request.Request(
        f"{base_url}/transcribe",
        data=body,
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=35) as resp:
            if resp.status == 200:
                payload = json.loads(resp.read().decode("utf-8"))
                return str(payload.get("text") or "").strip()
    except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
        logger.warning("Domestic Speech Microservice transcription failed: %s", exc)
    return ""


class VoicePipelineService:
    """
    Core speech, audio processing, STT transcription, and retention service
    for the Endoora Voice Lab and Voice Roleplay Beta.
    """

    MAX_AUDIO_DURATION_SEC = 90.0
    MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB limit
    ALLOWED_MIME_TYPES = [
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
        "audio/wav",
        "audio/mpeg",
        "audio/x-m4a",
        "audio/aac",
    ]

    def get_or_create_preference(self, learner) -> VoicePreference:
        """Retrieves or initializes learner voice preferences."""
        pref, _ = VoicePreference.objects.get_or_create(
            learner=learner,
            defaults={
                "preferred_accent": "US",
                "playback_speed": 1.0,
                "default_retention": "immediate",
                "auto_play_tts": True,
            },
        )
        return pref

    def create_upload_ticket(
        self,
        learner,
        filename: str,
        content_type: str = "audio/webm",
        file_size: int = 0,
        session_id: str = "",
        scenario_id: str = "",
        retention_policy: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Creates an upload ticket with hard size caps before accepting binary payloads.
        Never proxies large audio blindly through frontend server workers.
        """
        if file_size < 0 or content_type.split(";", 1)[0].lower() not in self.ALLOWED_MIME_TYPES:
            raise ValueError("Unsupported audio upload.")
        if file_size > self.MAX_FILE_SIZE_BYTES:
            raise ValueError(
                f"Audio file size ({file_size} bytes) exceeds the hard limit of 10 MB."
            )

        pref = self.get_or_create_preference(learner)
        policy = retention_policy or pref.default_retention

        if policy not in dict(VoiceRecording.RETENTION_CHOICES):
            raise ValueError("Unknown retention policy.")
        # Calculate retention expiry
        now = timezone.now()
        if policy == "immediate":
            expires_at = now + timedelta(minutes=15)
        elif policy == "7_days":
            expires_at = now + timedelta(days=7)
        elif policy == "30_days":
            expires_at = now + timedelta(days=30)
        else:
            expires_at = None

        recording = VoiceRecording.objects.create(
            learner=learner,
            session_id=session_id,
            scenario_id=scenario_id,
            file_size_bytes=file_size,
            mime_type=content_type or "audio/webm",
            retention_policy=policy,
            expires_at=expires_at,
            status="pending",
        )

        return {
            "ticket_id": f"tkt_{recording.id}",
            "recording_id": recording.id,
            "upload_url": f"/api/voice/recordings/{recording.id}/upload/",
            "max_file_size_bytes": self.MAX_FILE_SIZE_BYTES,
            "max_duration_seconds": self.MAX_AUDIO_DURATION_SEC,
            "retention_policy": policy,
            "expires_at": expires_at.isoformat() if expires_at else None,
        }

    @transaction.atomic
    def process_audio_upload(
        self,
        learner,
        recording_id: int,
        audio_file=None,
        duration_seconds: float = 0.0,
        stt_hint: str = "",
    ) -> VoiceRecording:
        """
        Stores recorded audio, checks duration limit, and transcribes spoken speech.
        """
        recording = VoiceRecording.objects.select_for_update().get(id=recording_id, learner=learner)
        if recording.is_deleted or (recording.expires_at and recording.expires_at <= timezone.now()):
            raise ValueError("Recording ticket expired.")
        if recording.audio_file or recording.status == "transcribed":
            return recording
        if not math.isfinite(duration_seconds) or duration_seconds < 0:
            raise ValueError("Invalid recording duration.")
        if duration_seconds > self.MAX_AUDIO_DURATION_SEC:
            recording.status = "failed"
            recording.save(update_fields=["status"])
            raise ValueError(
                f"Audio duration ({duration_seconds:.1f}s) exceeds maximum allowed {self.MAX_AUDIO_DURATION_SEC}s."
            )

        uploaded_bytes: bytes = b""
        uploaded_name: str = "recording.webm"
        uploaded_ct: str = "audio/webm"

        if audio_file:
            if audio_file.size > self.MAX_FILE_SIZE_BYTES:
                recording.status = "failed"
                recording.save(update_fields=["status"])
                raise ValueError("Uploaded file exceeds 10 MB limit.")
            if audio_file.content_type.split(";", 1)[0].lower() not in self.ALLOWED_MIME_TYPES:
                raise ValueError("Unsupported audio type.")
            uploaded_name = getattr(audio_file, "name", "recording.webm") or "recording.webm"
            uploaded_ct = getattr(audio_file, "content_type", "audio/webm") or "audio/webm"
            try:
                audio_file.seek(0)
                uploaded_bytes = audio_file.read()
                audio_file.seek(0)
            except Exception:
                uploaded_bytes = b""
            if recording.retention_policy != "immediate":
                recording.audio_file = audio_file
            recording.file_size_bytes = audio_file.size

        recording.duration_seconds = max(0.0, duration_seconds)

        # Transcribe speech (also works for retention_policy == "immediate" before discarding binary)
        transcript = self.transcribe_audio(
            recording,
            stt_hint=stt_hint,
            audio_bytes=uploaded_bytes,
            filename=uploaded_name,
            content_type=uploaded_ct,
        )
        recording.stt_transcript = transcript
        recording.status = "transcribed" if transcript else "pending"

        recording.save(update_fields=[
            "audio_file",
            "file_size_bytes",
            "duration_seconds",
            "stt_transcript",
            "status",
            "updated_at",
        ])

        return recording

    def transcribe_audio(
        self,
        recording: VoiceRecording,
        stt_hint: str = "",
        audio_bytes: bytes = b"",
        filename: str = "recording.webm",
        content_type: str = "audio/webm",
    ) -> str:
        """
        Generates Speech-to-Text transcript via:
        1. Explicit stt_hint when supplied by client
        2. Domestic Speech Microservice (ENDOORA_STT_SERVICE_URL / faster-whisper small.en or large-v3-turbo)
        3. In-process local faster-whisper fallback (small.en cache -> legacy whisper-tiny.en)
        """
        clean_hint = stt_hint.strip()
        if clean_hint:
            return clean_hint

        raw_bytes = audio_bytes
        if not raw_bytes and recording.audio_file:
            try:
                with recording.audio_file.open("rb") as f:
                    raw_bytes = f.read()
                filename = recording.audio_file.name or filename
            except Exception:
                raw_bytes = b""

        # Primary: unified domestic faster-whisper microservice
        if raw_bytes:
            remote_transcript = _transcribe_via_speech_service(
                raw_bytes, filename=filename, content_type=content_type
            )
            if remote_transcript:
                return remote_transcript

        # Secondary: in-process local faster-whisper fallback
        model = _get_local_whisper_model()
        if model is not None:
            tmp_path: Optional[str] = None
            try:
                target_path: Optional[str] = None
                if recording.audio_file and os.path.exists(recording.audio_file.path):
                    target_path = recording.audio_file.path
                elif raw_bytes:
                    suffix = pathlib.Path(filename or "recording.webm").suffix or ".webm"
                    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
                        tmp.write(raw_bytes)
                        tmp_path = tmp.name
                    target_path = tmp_path

                if target_path:
                    segments, _ = model.transcribe(
                        target_path,
                        language="en",
                        beam_size=3,
                        vad_filter=True,
                        condition_on_previous_text=False,
                    )
                    transcript = " ".join(seg.text.strip() for seg in segments if seg.text).strip()
                    if transcript:
                        return transcript
            except Exception as exc:
                logger.warning("Local Whisper transcription failed for recording %s: %s", recording.pk, exc)
            finally:
                if tmp_path:
                    try:
                        os.unlink(tmp_path)
                    except OSError:
                        pass

        return ""

    def score_recording_pronunciation(
        self,
        recording: VoiceRecording,
        target_text: str,
        accent: str = "en-US",
    ) -> Optional[Dict[str, Any]]:
        """
        Bridges an uploaded VoiceRecording into Endoora's local wav2vec2 phoneme
        forced-aligner & GOP scorer ($0 API cost).
        """
        if not recording.audio_file or not target_text.strip():
            return None
        try:
            with recording.audio_file.open("rb") as fh:
                audio_bytes = fh.read()
        except OSError as exc:
            logger.warning("Unable to read recording %s for pronunciation scoring: %s", recording.pk, exc)
            return None

        from pronunciation.services import PronunciationService

        return PronunciationService().score_audio_pronunciation(
            audio_bytes=audio_bytes,
            filename=os.path.basename(recording.audio_file.name or "recording.webm"),
            target_text=target_text,
            accent=accent,
            content_type=recording.mime_type or "audio/webm",
        )

    def update_corrected_transcript(
        self,
        learner,
        recording_id: int,
        corrected_text: str,
    ) -> VoiceRecording:
        """
        Allows learner to review and manually correct speech recognition transcript
        prior to sending into roleplay dialogue.
        """
        recording = VoiceRecording.objects.get(id=recording_id, learner=learner)
        clean_text = corrected_text.strip()
        recording.corrected_transcript = clean_text
        recording.save(update_fields=["corrected_transcript", "updated_at"])
        return recording

    def generate_tts_reply(
        self,
        text: str,
        voice_accent: str = "US",
        speed: float = 1.0,
    ) -> Dict[str, Any]:
        """
        Produces TTS synthesis metadata. Only advertises server audio URLs when
        an explicit domestic TTS backend (ENDOORA_TTS_SERVICE_URL) is configured;
        otherwise directs the client to browser SpeechSynthesis cleanly.
        """
        clamped_speed = max(0.5, min(2.0, speed))
        accent = voice_accent if voice_accent in ["US", "UK", "AU"] else "US"
        tts_service_url = getattr(settings, "ENDOORA_TTS_SERVICE_URL", "").strip()

        return {
            "text": text,
            "accent": accent,
            "speed": clamped_speed,
            "format": "audio/mp3" if tts_service_url else "client/web-speech",
            "speech_synthesis_supported": bool(tts_service_url),
            "client_speech_fallback": not bool(tts_service_url),
            "sample_rate_hz": 24000,
        }

    def delete_expired_audio(self) -> int:
        """
        Automated scheduled cleanup: deletes raw audio binaries whose retention
        period has passed, while preserving metadata and transcripts for learning records.
        """
        now = timezone.now()
        expired_recordings = VoiceRecording.objects.filter(
            is_deleted=False,
            expires_at__isnull=False,
            expires_at__lte=now,
        )

        count = 0
        for record in expired_recordings.iterator():
            try:
                self.delete_recording(record.learner, record.pk)
            except OSError:
                logger.exception("Audio storage deletion failed for recording %s", record.pk)
                continue
            count += 1
        return count

    @transaction.atomic
    def delete_recording(self, learner, recording_id: int) -> VoiceRecording:
        """Keep a retryable reference until the storage backend confirms deletion."""
        recording = VoiceRecording.objects.select_for_update().get(id=recording_id, learner=learner)
        if recording.audio_file:
            recording.audio_file.delete(save=False)
        recording.audio_file = None
        recording.is_deleted = True
        recording.status = "deleted"
        recording.save(update_fields=["audio_file", "is_deleted", "status", "updated_at"])
        return recording
