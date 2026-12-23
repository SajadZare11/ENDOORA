from __future__ import annotations

import collections
import os
import threading
import time

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .engine import evaluate_speaking_hybrid, evaluate_writing_hybrid
from .grammar_semantic import get_layer2_status
from .llm_judge import _ollama_tcp_reachable

MAX_TEXT_CHARS = 6000


class _RateLimiter:
    def __init__(self, max_requests: int = 20, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, collections.deque[float]] = {}
        self._lock = threading.Lock()

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            dq = self._hits.setdefault(key, collections.deque())
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= self.max_requests:
                return False
            dq.append(now)
            return True


_eval_limiter = _RateLimiter(max_requests=20, window_seconds=60)


def _client_ip(request) -> str:
    fwd = request.META.get("HTTP_X_FORWARDED_FOR", "").strip()
    if fwd:
        return fwd.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "unknown")


class EvaluationHealthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, _request):
        ollama_url = os.getenv("ENDOORA_LOCAL_LLM_BASE_URL", "http://127.0.0.1:11434/v1").strip()
        return Response(
            {
                "status": "ok",
                "api_cost_usd": 0.0,
                "layer1": {"engine": "linguistic-l1-anti-gaming", "ready": True},
                "layer2": get_layer2_status(),
                "layer3": {
                    "engine": "local-llm-ollama",
                    "base_url": ollama_url,
                    "reachable": _ollama_tcp_reachable(ollama_url, timeout_sec=0.8),
                },
            }
        )


class PublicSpeakingEvaluationView(APIView):
    """
    Public rate-limited 3-Layer Hybrid Speaking Evaluator ($0 Forever).
    Powers 1-click built-in evaluation inside `/skills/speaking` as well as general speaking checks.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        if not _eval_limiter.allow(_client_ip(request)):
            return Response(
                {"error": "تعداد درخواست‌های ارزیابی بیش از حد مجاز است. چند لحظه صبر کنید."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        transcript = str(request.data.get("transcript") or "").strip()
        if not transcript:
            return Response(
                {"error": "متن گفتار (transcript) برای ارزیابی الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(transcript) > MAX_TEXT_CHARS:
            transcript = transcript[:MAX_TEXT_CHARS]

        topic_title = str(request.data.get("topic_title") or request.data.get("topic") or "").strip()[:300]
        target_cefr = str(request.data.get("target_cefr") or request.data.get("level") or "B1").strip()[:8]
        accent = str(request.data.get("accent") or "en-US").strip()[:16]
        try:
            duration_seconds = max(0.0, float(request.data.get("duration_seconds") or 0.0))
        except (TypeError, ValueError):
            duration_seconds = 0.0

        result = evaluate_speaking_hybrid(
            transcript,
            topic_title=topic_title,
            target_cefr=target_cefr,
            duration_seconds=duration_seconds,
            accent=accent,
            use_llm=True,
        )

        features = result["features"]
        return Response(
            {
                "sufficient": result["sufficient"],
                "word_count": features.word_count,
                "wpm": result["wpm"],
                "cefr_level": result["cefr_level"],
                "bands": result["bands"],
                "rubric_100": result["rubric_100"],
                "issues": [issue.to_ielts_annotation() for issue in result["issues"]],
                "phonology_flags": result["phonology_flags"],
                "rewritten_text": result["rewritten_text"],
                "summary_fa": result["summary_fa"],
                "advice_fa": result["advice_fa"],
                "semantic": result["semantic"],
                "evaluation_engine": result["evaluation_engine"],
            },
            status=status.HTTP_200_OK,
        )


class PublicWritingEvaluationView(APIView):
    """
    Public rate-limited 3-Layer Hybrid Writing Evaluator ($0 Forever).
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        if not _eval_limiter.allow(_client_ip(request)):
            return Response(
                {"error": "تعداد درخواست‌های ارزیابی بیش از حد مجاز است. چند لحظه صبر کنید."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        text = str(request.data.get("text") or "").strip()
        if not text:
            return Response(
                {"error": "متن نگارش‌شده برای ارزیابی الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(text) > MAX_TEXT_CHARS:
            text = text[:MAX_TEXT_CHARS]

        prompt_text = str(request.data.get("prompt_text") or request.data.get("prompt") or "").strip()[:800]
        task_type = str(request.data.get("task_type") or "task2").strip()[:24]
        accent = str(request.data.get("accent") or "en-US").strip()[:16]
        try:
            min_words = max(20, min(400, int(request.data.get("min_words") or 150)))
        except (TypeError, ValueError):
            min_words = 150

        result = evaluate_writing_hybrid(
            text,
            prompt_text=prompt_text,
            task_type=task_type,
            min_words=min_words,
            accent=accent,
            use_llm=True,
        )

        features = result["features"]
        return Response(
            {
                "sufficient": result["sufficient"],
                "word_count": features.word_count,
                "sentence_count": features.sentence_count,
                "paragraph_count": features.paragraph_count,
                "cefr_level": result["cefr_level"],
                "scores": result["scores"],
                "issues": [issue.to_ielts_annotation() for issue in result["issues"]],
                "rewritten_text": result["rewritten_text"],
                "summary_fa": result["summary_fa"],
                "advice_fa": result["advice_fa"],
                "semantic": result["semantic"],
                "anti_gaming": result.get("anti_gaming", {}),
                "evaluation_engine": result["evaluation_engine"],
            },
            status=status.HTTP_200_OK,
        )
