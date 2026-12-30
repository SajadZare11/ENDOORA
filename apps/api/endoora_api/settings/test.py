import os

from .base import *  # noqa: F403

DEBUG = False
TESTING = True
ZARINPAL_SANDBOX = True
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
ENDOORA_OTP_PROVIDER = "mock"

if os.getenv("ENDOORA_TEST_DATABASE", "sqlite") == "sqlite":
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": ":memory:",
        }
    }

if not env_bool("ENDOORA_USE_REDIS", default=False):
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "endoora-test-cache",
        }
    }

REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_THROTTLE_CLASSES": [],
    "DEFAULT_THROTTLE_RATES": {
        "waitlist": "20/hour",
        "auth_login": "10/minute",
        "otp_request": "5/minute",
        "otp_verify": "10/minute",
        "role_based": "60/minute",
        "burst_protection": "10/second",
        "sensitive_endpoint": "5/minute",
    },
}

# Disable security middleware in tests to avoid interfering with existing test assertions
MIDDLEWARE = [
    m for m in MIDDLEWARE  # noqa: F405
    if m not in (
        "security.middleware.SecurityHeadersMiddleware",
        "security.middleware.IPRateLimitMiddleware",
        "security.middleware.InputSanitizationMiddleware",
    )
]
ENDOORA_POW_REQUIRED = False
ENDOORA_STRICT_UPLOAD_MAGIC_BYTES = False
ENDOORA_CLAMAV_ENABLED = False
CELERY_TASK_ALWAYS_EAGER = True

# Legacy operations fixtures deliberately exercise synthetic telemetry.
ENDOORA_DEMO_OPERATIONS = True
# Legacy exam/teacher test suites create >2 exams or >5 students without Teacher Pro;
# Phase 5 tests explicitly override this to True to test strict SaaS enforcement.
ENDOORA_ENFORCE_TEACHER_SAAS_LIMITS = False
