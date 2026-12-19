"""Only the deployment owner can pin evidence. Never accept evidence from a signoff request."""
import hashlib
import json
import re
from datetime import datetime
from pathlib import Path

from django.conf import settings
from django.utils import timezone

from accounts.pilot import registration_mode
from accounts.services import policy_versions_approved
from support.services import support_coverage
from ..evidence_fields import validate_details
from .golden_flow_runner import GROUPS


REQUIRED = (*GROUPS, "role_matrix", "privacy", "support", "catalogue", "accessibility",
            "devices", "capacity", "alert_delivery", "restore", "public_routes")
HASH = r"[0-9a-f]{64}"


def required_checks():
    # Evidence for opening public signup must include the earlier invitation cycle.
    return REQUIRED + (("pilot_cycle",) if registration_mode() == "public" else ())


def runtime_scope():
    return {
        "registration": registration_mode(),
        "pilot_id": settings.ENDOORA_PILOT_ID,
        "pilot_limit": settings.ENDOORA_PILOT_LIMIT,
        "terms": settings.ENDOORA_TERMS_VERSION,
        "privacy": settings.ENDOORA_PRIVACY_VERSION,
        "support": support_coverage(),
        "community_closed": getattr(settings, "ENDOORA_COMMUNITY_CLOSED", True),
        "sales": {key: getattr(settings, "ENDOORA_" + key + "_OPEN", False)
                  for key in ("BOOKING_SALES", "SUBSCRIPTION_SALES", "WALLET_TOPUPS")},
    }


def _date(value):
    stamp = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if timezone.is_naive(stamp):
        raise ValueError("Timestamp requires an offset")
    return stamp


def _read(root, name, limit):
    path = root / name
    if path.is_symlink() or not path.is_file():
        raise ValueError("Missing evidence")
    with path.open("rb") as stream:
        data = stream.read(limit + 1)
    if not data or len(data) > limit:
        raise ValueError("Invalid evidence size")
    return data


def _verify(candidate, pin, now):
    root = Path(settings.ENDOORA_RELEASE_EVIDENCE_DIR)
    raw = _read(root, "index.json", 128 * 1024)
    if hashlib.sha256(raw).hexdigest() != pin:
        return False
    index = json.loads(raw)
    if (index["candidate"] != candidate or index["scope"] != runtime_scope()
            or index["environment"] != "staging" or not index["reviewer"].strip()
            or index["blockers"] != []):
        return False
    built, reviewed = _date(index["built_at"]), _date(index["reviewed_at"])
    if not built <= reviewed <= now < _date(index["expires_at"]):
        return False
    reports = index["reports"]
    checks = required_checks()
    if set(reports) != set(checks):
        return False
    for name in checks:
        raw = _read(root, name + ".json", 1024 * 1024)
        if hashlib.sha256(raw).hexdigest() != reports[name]:
            return False
        report = json.loads(raw)
        validate_details(name, report)
        if (report["check"] != name or report["candidate"] != candidate or report["environment"] != "staging"
                or report["result"] != "PASS" or not report["observations"].strip()
                or not report["owner"].strip() or not built <= _date(report["tested_at"]) <= reviewed):
            return False
    return True


def evaluate_candidate(now):
    candidate = settings.ENDOORA_CANDIDATE
    pin = settings.ENDOORA_RELEASE_INDEX_SHA256
    blockers = []
    if registration_mode() == "closed":
        blockers.append("ثبت‌نام بسته است یا تنظیمات پذیرش معتبر نیست.")
    if not policy_versions_approved():
        blockers.append("نسخه‌های شرایط و حریم خصوصی هنوز تأیید نشده‌اند.")
    if not support_coverage():
        blockers.append("ساعت پاسخ‌گویی یا نشانی پیگیری پشتیبانی ثبت نشده است.")
    patterns = {"git_sha": r"[0-9a-f]{40}", "api_digest": "sha256:" + HASH,
                "web_digest": "sha256:" + HASH, "config_sha256": HASH, "assets_sha256": HASH}
    if not all(re.fullmatch(pattern, candidate.get(key, "")) for key, pattern in patterns.items()):
        blockers.append("شناسه نسخه، تصاویر سرویس‌ها، تنظیمات یا فهرست دارایی‌ها کامل نیست.")
    if not re.fullmatch(HASH, pin):
        blockers.append("فهرست شواهد محیط آزمایشی برای این نسخه تأیید نشده است.")
    if not blockers:
        try:
            valid = _verify(candidate, pin, now)
        except (OSError, ValueError, TypeError, AttributeError, KeyError, OverflowError, RecursionError):
            valid = False
        if not valid:
            blockers.append("شواهد ناقص، منقضی یا مربوط به نسخه دیگری است.")
    return blockers
