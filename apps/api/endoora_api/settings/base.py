from __future__ import annotations

import os
from decimal import Decimal
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from dotenv import load_dotenv

API_DIR = Path(__file__).resolve().parents[2]
BASE_DIR = API_DIR
REPO_ROOT = API_DIR.parents[1]

load_dotenv(REPO_ROOT / ".env")

# Checkout return addresses are constructed from deployment configuration.
ENDOORA_PUBLIC_ORIGIN = os.environ.get("ENDOORA_PUBLIC_ORIGIN", "https://endoora.ir").rstrip("/")


def env_bool(name: str, default: bool = False) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def env_list(name: str, default: str = "") -> list[str]:
    return [item.strip() for item in os.getenv(name, default).split(",") if item.strip()]


def env_int(name: str, default: int = 0) -> int:
    value = os.getenv(name)
    if value is None:
        return default
    try:
        return int(value.strip())
    except ValueError:
        return default


def validated_timezone() -> str:
    value = os.getenv("ENDOORA_TIMEZONE", "Asia/Tehran")
    try:
        ZoneInfo(value)
    except ZoneInfoNotFoundError as exc:
        raise RuntimeError(f"Invalid ENDOORA_TIMEZONE: {value}") from exc
    return value


SECRET_KEY = os.getenv("ENDOORA_DJANGO_SECRET_KEY", "unsafe-local-development-key")
DEBUG = env_bool("ENDOORA_DEBUG", default=False)

ALLOWED_HOSTS = env_list("ENDOORA_ALLOWED_HOSTS", "localhost,127.0.0.1")
INSTALLED_APPS = [
    "reading_path",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "missions",
    "writing_mentor",
    "roleplay",
    "voice_lab",
    "pronunciation",
    "gamification",
    "srs",
    "ai_gateway",
    "mistake_genome",
    "rest_framework",
    "accounts",
    "placement",
    "learner_twin",
    "assessment",
    "permissions",
    "profiles",
    "dashboard",
    "teachers",
    "core",
    "audit.apps.AuditConfig",
    "taxonomy",
    "questions",
    "waitlist",
    "content",
    "courses",
    "community",
    "moderation",
    "search",
    "support",
    "marketplace",
    "ledger",
    "ielts",
    "admin_dashboard.apps.AdminDashboardConfig",
    "security.apps.SecurityConfig",
    "data_protection.apps.DataProtectionConfig",
    "disaster_recovery.apps.DisasterRecoveryConfig",
    "observability.apps.ObservabilityConfig",
    "notifications.apps.NotificationsConfig",
    "analytics.apps.AnalyticsConfig",
    "offline_sync.apps.OfflineSyncConfig",
    "incident_response.apps.IncidentResponseConfig",
    "production_launch.apps.ProductionLaunchConfig",
    "live_classes.apps.LiveClassesConfig",
    "online_exams.apps.OnlineExamsConfig",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "observability.middleware.CorrelationTraceMiddleware",
    "security.middleware.SecurityHeadersMiddleware",
    "security.middleware.InputSanitizationMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "audit.middleware.AuditContextMiddleware",
    "core.maintenance.MaintenanceMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "endoora_api.urls"
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]
WSGI_APPLICATION = "endoora_api.wsgi.application"
ASGI_APPLICATION = "endoora_api.asgi.application"
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.getenv("ENDOORA_DB_NAME", "endoora"),
        "USER": os.getenv("ENDOORA_DB_USER", "endoora"),
        "PASSWORD": os.getenv("ENDOORA_DB_PASSWORD", "endoora_local_dev"),
        "HOST": os.getenv("ENDOORA_DB_HOST", "127.0.0.1"),
        "PORT": os.getenv("ENDOORA_DB_PORT", "5432"),
        "CONN_MAX_AGE": 60,
    }
}

AUTH_USER_MODEL = "accounts.User"
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True
ENDOORA_DISPLAY_TIMEZONE = validated_timezone()
STATIC_URL = "/static/"
STATIC_ROOT = Path(os.getenv("ENDOORA_STATIC_ROOT", str(API_DIR / "staticfiles")))
MEDIA_URL = "/media/"
MEDIA_ROOT = Path(os.getenv("ENDOORA_MEDIA_ROOT", str(API_DIR / "media")))
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

ENDOORA_ENV = os.getenv("ENDOORA_ENV", "development")
ENDOORA_REDIS_URL = os.getenv("ENDOORA_REDIS_URL", "redis://127.0.0.1:6379/0")
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": ENDOORA_REDIS_URL,
    }
}
ENDOORA_MEDIA_CDN_URL = os.getenv("ENDOORA_MEDIA_CDN_URL", "").rstrip("/")
ENDOORA_ADMIN_MASTER_PIN = os.getenv("ENDOORA_ADMIN_MASTER_PIN", "")
ENDOORA_SEARCH_MODEL_DIR = os.getenv("ENDOORA_SEARCH_MODEL_DIR", "")
ENDOORA_SMS_API_KEY = os.getenv("ENDOORA_SMS_API_KEY", "")
ENDOORA_SMS_TEMPLATE = os.getenv("ENDOORA_SMS_TEMPLATE", "")
ENDOORA_OTP_PROVIDER = os.getenv("ENDOORA_OTP_PROVIDER", "mock")
ENDOORA_OTP_TTL_SECONDS = int(os.getenv("ENDOORA_OTP_TTL_SECONDS", "300"))
ENDOORA_KAVENEGAR_API_KEY = os.getenv("ENDOORA_KAVENEGAR_API_KEY", os.getenv("ENDOORA_SMS_API_KEY", ""))
ENDOORA_KAVENEGAR_SENDER = os.getenv("ENDOORA_KAVENEGAR_SENDER", "")
ENDOORA_KAVENEGAR_TIMEOUT_SECONDS = env_int("ENDOORA_KAVENEGAR_TIMEOUT_SECONDS", default=10)

EMAIL_BACKEND = os.getenv(
    "DJANGO_EMAIL_BACKEND",
    "django.core.mail.backends.console.EmailBackend"
    if DEBUG
    else "django.core.mail.backends.smtp.EmailBackend",
)
EMAIL_HOST = os.getenv("ENDOORA_EMAIL_HOST", "localhost")
EMAIL_PORT = env_int("ENDOORA_EMAIL_PORT", default=587)
EMAIL_HOST_USER = os.getenv("ENDOORA_EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = os.getenv("ENDOORA_EMAIL_HOST_PASSWORD", "")
EMAIL_USE_TLS = env_bool("ENDOORA_EMAIL_USE_TLS", default=True)
DEFAULT_FROM_EMAIL = os.getenv("ENDOORA_DEFAULT_FROM_EMAIL", "no-reply@endoora.ir")
ENDOORA_ACCOUNT_DELETE_DELAY_DAYS = int(
    os.getenv("ENDOORA_ACCOUNT_DELETE_DELAY_DAYS", "7")
)
ENDOORA_TERMS_VERSION = os.getenv("ENDOORA_TERMS_VERSION", "2026-11-27-v1")
ENDOORA_PRIVACY_VERSION = os.getenv("ENDOORA_PRIVACY_VERSION", "2026-11-27-v1")
CORS_ALLOWED_ORIGINS = env_list(
    "ENDOORA_CORS_ALLOWED_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000",
)
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = env_list(
    "ENDOORA_CSRF_TRUSTED_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000",
)
CSRF_COOKIE_NAME = "endoora_csrftoken"
CSRF_COOKIE_HTTPONLY = True
CSRF_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_NAME = "endoora_sessionid"
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_AGE = 60 * 60 * 24 * 14
REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_THROTTLE_CLASSES": [
        "security.throttles.RoleBasedThrottle",
    ],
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

# Community & Safety Feature Flags (Day 31)
COMMUNITY_COMMENTS_ENABLED = env_bool("ENDOORA_COMMUNITY_COMMENTS_ENABLED", default=True)
COMMUNITY_FILE_MAX_SIZE_MB = env_int("ENDOORA_COMMUNITY_FILE_MAX_SIZE_MB", default=15)
COMMUNITY_ALLOWED_EXTENSIONS = env_list("ENDOORA_COMMUNITY_ALLOWED_EXTENSIONS", default="pdf,docx,epub,zip,mp3")

# Search & AI Support Triage Flags (Day 32)
SUPPORT_AUTO_ESCALATE_CATEGORIES = env_list("ENDOORA_SUPPORT_AUTO_ESCALATE_CATEGORIES", default="payments,account,security")
SEARCH_DEFAULT_PAGE_SIZE = env_int("ENDOORA_SEARCH_DEFAULT_PAGE_SIZE", default=20)

# Teacher Management & Teaching Hours Flags (Day 33)
TEACHER_MAX_CLASSES_DEFAULT = env_int("ENDOORA_TEACHER_MAX_CLASSES_DEFAULT", default=20)
TEACHER_DEFAULT_SESSION_DURATION_MINUTES = env_int("ENDOORA_TEACHER_DEFAULT_SESSION_DURATION_MINUTES", default=60)

# Payment Gateway & Marketplace Financials (Day 42)
ZARINPAL_MERCHANT_ID = (
    os.getenv("ZARINPAL_MERCHANT_ID")
    or os.getenv("ENDOORA_ZARINPAL_MERCHANT_ID")
    or "00000000-0000-0000-0000-000000000000"
)
ZARINPAL_SANDBOX = env_bool("ZARINPAL_SANDBOX", default=False)
TESTING = False
MARKETPLACE_COMMISSION_RATE = Decimal(os.getenv("MARKETPLACE_COMMISSION_RATE", "0.15"))

# Security Hardening (Day 51)
ENDOORA_IP_RATE_LIMIT_PER_MINUTE = env_int("ENDOORA_IP_RATE_LIMIT_PER_MINUTE", default=120)
ENDOORA_CSP_REPORT_ONLY = env_bool("ENDOORA_CSP_REPORT_ONLY", default=True)
ENDOORA_HSTS_MAX_AGE = env_int("ENDOORA_HSTS_MAX_AGE", default=31536000)
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"

# Disaster Recovery & High Availability (Day 54 / OPS-004)
ENDOORA_DR_CLUSTER_NAME = os.getenv("ENDOORA_DR_CLUSTER_NAME", "pg16-ha-tehran")
ENDOORA_BACKUP_STORAGE_PATH = os.getenv("ENDOORA_BACKUP_STORAGE_PATH", "vault/backups")
ENDOORA_DR_RPO_TARGET_SECONDS = env_int("ENDOORA_DR_RPO_TARGET_SECONDS", default=300)
ENDOORA_DR_RTO_TARGET_SECONDS = env_int("ENDOORA_DR_RTO_TARGET_SECONDS", default=900)

# Public service information must be supplied by the duty owner.
ENDOORA_REGISTRATION_MODE = os.getenv("ENDOORA_REGISTRATION_MODE", "public").strip().lower()
ENDOORA_PILOT_ID = os.getenv("ENDOORA_PILOT_ID", "").strip()
ENDOORA_PILOT_LIMIT = env_int("ENDOORA_PILOT_LIMIT", 0)
ENDOORA_SUPPORT_HOURS = os.getenv("ENDOORA_SUPPORT_HOURS", "")
ENDOORA_SUPPORT_ESCALATION_EMAIL = os.getenv("ENDOORA_SUPPORT_ESCALATION_EMAIL", "")
ENDOORA_RELEASE_EVIDENCE_DIR = os.getenv("ENDOORA_RELEASE_EVIDENCE_DIR", "/app/release-evidence")
ENDOORA_RELEASE_INDEX_SHA256 = os.getenv("ENDOORA_RELEASE_INDEX_SHA256", "")
ENDOORA_CANDIDATE = {
    key: os.getenv("ENDOORA_" + key.upper(), "")
    for key in ("git_sha", "api_digest", "web_digest", "config_sha256", "assets_sha256")
}
