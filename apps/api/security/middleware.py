from __future__ import annotations
import json
import re
import threading
import time
from django.conf import settings
from django.core.cache import cache
from django.http import JsonResponse

class SecurityHeadersMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        response["X-Content-Type-Options"] = "nosniff"
        response["X-Frame-Options"] = "DENY"
        response["X-XSS-Protection"] = "1; mode=block"
        response["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response["Permissions-Policy"] = "camera=(self), microphone=(self), geolocation=()"
        
        csp_report_only = getattr(settings, "ENDOORA_CSP_REPORT_ONLY", True)
        if csp_report_only:
            response["Content-Security-Policy-Report-Only"] = "default-src 'self'"
        else:
            response["Content-Security-Policy"] = "default-src 'self'"

        if getattr(settings, "ENDOORA_ENV", "development") != "development":
            max_age = getattr(settings, "ENDOORA_HSTS_MAX_AGE", 31536000)
            response["Strict-Transport-Security"] = f"max-age={max_age}; includeSubDomains; preload"

        return response


class InputSanitizationMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        self.dangerous_patterns = [
            re.compile(r"<script", re.IGNORECASE),
            re.compile(r"javascript:", re.IGNORECASE),
            re.compile(r"on[a-z]+\s*=", re.IGNORECASE),
            re.compile(r"UNION\s+SELECT", re.IGNORECASE),
            re.compile(r"DROP\s+TABLE", re.IGNORECASE),
            re.compile(r"INSERT\s+INTO.*VALUES", re.IGNORECASE),
            re.compile(r"DELETE\s+FROM.*WHERE\s+1=1", re.IGNORECASE),
            re.compile(r"OR\s+1=1", re.IGNORECASE),
            re.compile(r"';\s*--", re.IGNORECASE),
        ]

    def __call__(self, request):
        if request.path.startswith("/admin/") or request.path.startswith("/api/drafts/"):
            return self.get_response(request)

        if request.method in ["POST", "PUT", "PATCH"]:
            content_type = request.META.get("CONTENT_TYPE", "")
            if any(ctype in content_type for ctype in ["json", "form-urlencoded", "multipart"]):
                try:
                    if request.content_type == "multipart/form-data" and (
                        request.path.startswith("/api/public/forms/")
                        or re.fullmatch(r"/api/ielts/(?:speaking/draft|mocks)/[0-9a-f-]{36}/audio/[123]/", request.path)
                    ):
                        # Inspect the form fields. Uploaded audio and documents are
                        # opaque bytes and can be larger than Django's in-memory body limit.
                        body = "\n".join(value for _, values in request.POST.lists() for value in values)
                    else:
                        body = request.body.decode("utf-8", errors="ignore")
                    for pattern in self.dangerous_patterns:
                        if pattern.search(body):
                            return JsonResponse(
                                {"detail": "درخواست شامل محتوای غیرمجاز است.", "code": "DANGEROUS_INPUT_DETECTED"},
                                status=400
                            )
                except Exception:
                    pass

        return self.get_response(request)


class IPRateLimitMiddleware:
    # Only validated Django sessions may use a personal budget on the game page.
    # Do not use the cookie value, a supplied owner or a forwarding header as identity.
    game_paths = frozenset({
        "/api/gamification/skills/save/", "/api/gamification/skills/board/",
        "/api/gamification/skills/practice/",
    })
    shell_paths = frozenset({
        "/api/auth/me/", "/api/auth/csrf/", "/api/admin-ops/cms/public/",
        "/api/public/site-builder/popups", "/api/public/site-builder/popups/",
    })
    _lock = threading.Lock()
    _records = {}
    _cleanup_counter = 0

    def __init__(self, get_response):
        self.get_response = get_response
        self.limit = getattr(settings, "ENDOORA_IP_RATE_LIMIT_PER_MINUTE", 120)
        self.window = 60

    def __call__(self, request):
        if request.path in ("/api/health/", "/api/security/health/"):
            return self.get_response(request)

        ip = self.get_client_ip(request) or "unknown"
        is_game = request.path_info in self.game_paths
        if is_game or (request.method == "GET" and request.path_info in self.shell_paths):
            user = getattr(request, "user", None)
            if user is not None and user.is_authenticated:
                ip = f"account:{user.pk}:{'game' if is_game else 'page'}"
        now = time.time()
        bucket = int(now // self.window)
        cache_key = f"ip_rl:{bucket}:{ip}"
        count = None
        retry_after = max(1, int((bucket + 1) * self.window - now))

        try:
            if cache.add(cache_key, 1, timeout=self.window + 5):
                count = 1
            else:
                try:
                    count = cache.incr(cache_key)
                except ValueError:
                    cache.set(cache_key, 1, timeout=self.window + 5)
                    count = 1
        except Exception:
            count = None

        if count is None:
            with self._lock:
                self.__class__._cleanup_counter += 1
                if self.__class__._cleanup_counter > 100:
                    self.cleanup(now)
                    self.__class__._cleanup_counter = 0

                record = self.__class__._records.get(ip, {"count": 0, "start": now})
                if now - record["start"] > self.window:
                    record = {"count": 1, "start": now}
                else:
                    record["count"] += 1

                self.__class__._records[ip] = record
                count = record["count"]
                retry_after = max(1, int(self.window - (now - record["start"])))

        if count > self.limit:
            try:
                from observability.metrics import record_rate_limit_block
                record_rate_limit_block()
            except Exception:
                pass
            response = JsonResponse(
                {"detail": "تعداد درخواستها بیش از حد مجاز است. لطفاً کمی صبر کنید.", "code": "IP_RATE_LIMIT_EXCEEDED", "retry_after": retry_after},
                status=429
            )
            response["Retry-After"] = str(retry_after)
            return response

        return self.get_response(request)

    def get_client_ip(self, request):
        # Never blindly trust client-spoofable X-Forwarded-For[0].
        # In production behind Nginx (with ngx_http_realip_module), Nginx overwrites
        # X-Real-IP with the verified visitor IP ($remote_addr).
        if getattr(settings, "ENDOORA_TRUST_X_REAL_IP", False):
            real_ip = (request.META.get("HTTP_X_REAL_IP") or "").strip()
            if real_ip:
                return real_ip
        return request.META.get("REMOTE_ADDR")

    def cleanup(self, now):
        expired = [ip for ip, record in self.__class__._records.items() if now - record["start"] > self.window]
        for ip in expired:
            del self.__class__._records[ip]
