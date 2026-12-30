"""Short-lived coaching results. Recordings never enter the cache."""
import logging
import threading
import uuid

from django.core.cache import cache
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

logger = logging.getLogger(__name__)
_slots = threading.BoundedSemaphore(2)


def _key(owner, job):
    return f"ielts:feedback:{owner}:{job}"


def _run(key, operation):
    try:
        try:
            response = operation()
            payload = (response.status_code, response.data)
        except Exception as exc:
            logger.warning("IELTS analysis failed (%s)", type(exc).__name__)
            payload = (503, {"detail": "تحلیل در دسترس نیست. دوباره تلاش کنید."})
        cache.set(key, payload, timeout=120)
    finally:
        _slots.release()


def submit(owner, operation):
    if not _slots.acquire(blocking=False):
        return Response({"detail": "تحلیلگر مشغول است. کمی بعد دوباره تلاش کنید."}, status=429)
    job = uuid.uuid4()
    key = _key(owner, job)
    try:
        cache.set(key, (202, {"job": str(job)}), timeout=600)
        threading.Thread(target=_run, args=(key, operation), daemon=True).start()
    except Exception:
        _slots.release()
        raise
    return Response({"job": str(job)}, status=202)


@method_decorator(never_cache, name="dispatch")
class FeedbackResult(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, job):
        result = cache.get(_key(request.user.pk, job))
        if not result:
            return Response({"detail": "نتیجه پیدا نشد یا منقضی شده است."}, status=404)
        status, payload = result
        return Response(payload, status=status)
