from .base import *  # noqa: F403
import os
from django.core.exceptions import ImproperlyConfigured

DEBUG = False

# Trusted reverse proxy / HTTPS configuration (F11)
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
USE_X_FORWARDED_HOST = True
USE_X_FORWARDED_PORT = True

SECURE_SSL_REDIRECT = True
# Nginx overwrites this header and the API is internal to the Compose network.
ZARINPAL_SANDBOX = env_bool('ZARINPAL_SANDBOX', default=False)
ENDOORA_OTP_PROVIDER = os.getenv('ENDOORA_OTP_PROVIDER', 'kavenegar')
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": ENDOORA_REDIS_URL,
    }
}
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "same-origin"
SECURE_CROSS_ORIGIN_OPENER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"

if SECRET_KEY == "unsafe-local-development-key":
    raise ImproperlyConfigured("Supply ENDOORA_DJANGO_SECRET_KEY in production.")
if os.getenv("ENDOORA_OTP_PROVIDER", "kavenegar").strip().lower() == "mock" or ENDOORA_OTP_PROVIDER == "mock":
    raise ImproperlyConfigured("Select a real OTP provider in production.")

ENDOORA_SUBSCRIPTION_SALES_OPEN = env_bool("ENDOORA_SUBSCRIPTION_SALES_OPEN", default=False)
ENDOORA_BOOKING_SALES_OPEN = env_bool("ENDOORA_BOOKING_SALES_OPEN", default=False)
ENDOORA_WALLET_TOPUPS_OPEN = env_bool("ENDOORA_WALLET_TOPUPS_OPEN", default=False)

MIDDLEWARE = list(MIDDLEWARE)
MIDDLEWARE.insert(MIDDLEWARE.index("django.middleware.security.SecurityMiddleware") + 1, "whitenoise.middleware.WhiteNoiseMiddleware")

# Policy approval alone must never open signups.
ENDOORA_REGISTRATION_MODE = os.getenv("ENDOORA_REGISTRATION_MODE", "closed").strip().lower()
ENDOORA_REQUIRE_APPROVED_POLICIES = True
ENDOORA_APPROVED_POLICY_VERSIONS = os.getenv("ENDOORA_APPROVED_POLICY_VERSIONS", "")

# Missing, empty and unrecognized values keep publication paused.
ENDOORA_COMMUNITY_CLOSED = os.getenv("ENDOORA_COMMUNITY_CLOSED", "").strip().lower() not in {
    "0", "false", "no", "off",
}

from urllib.parse import urlsplit

_merchant_origin = urlsplit(ENDOORA_PUBLIC_ORIGIN)
if (_merchant_origin.scheme != "https" or not _merchant_origin.hostname
        or _merchant_origin.username is not None or _merchant_origin.password is not None
        or _merchant_origin.path or _merchant_origin.query or _merchant_origin.fragment):
    raise ImproperlyConfigured("ENDOORA_PUBLIC_ORIGIN must be a public HTTPS origin.")
