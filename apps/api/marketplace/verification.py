from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Iterable, Optional

from django.conf import settings
from django.core.exceptions import PermissionDenied, ValidationError as DjangoValidationError
from django.core.files.storage import FileSystemStorage
from rest_framework.exceptions import ValidationError as DRFValidationError

VALID_CEFR_LEVELS: tuple[str, ...] = ("A1", "A2", "B1", "B2", "C1", "C2")
VALID_AGE_GROUPS: tuple[str, ...] = ("kids", "teens", "adults")

AGE_GROUP_ALIASES: dict[str, str] = {
    "kids": "kids",
    "kid": "kids",
    "child": "kids",
    "children": "kids",
    "yl": "kids",
    "young_learners": "kids",
    "young-learners": "kids",
    "کودکان": "kids",
    "teens": "teens",
    "teen": "teens",
    "adolescent": "teens",
    "نوجوانان": "teens",
    "adults": "adults",
    "adult": "adults",
    "بزرگسالان": "adults",
}

AGE_GROUP_LABELS_FA: dict[str, str] = {
    "kids": "کودکان",
    "teens": "نوجوانان",
    "adults": "بزرگسالان",
}

MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024  # 50 MB
MAX_ID_CARD_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB

ALLOWED_VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov", ".m4v"}
ALLOWED_VIDEO_MIME_PREFIXES = ("video/mp4", "video/webm", "video/quicktime", "video/x-m4v")

ALLOWED_ID_CARD_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf"}
ALLOWED_ID_CARD_MIMES = {"image/jpeg", "image/png", "image/webp", "application/pdf"}


def get_private_verification_storage() -> FileSystemStorage:
    """Returns a dedicated FileSystemStorage outside public MEDIA_ROOT for sensitive verification files."""
    base_dir = Path(getattr(settings, "BASE_DIR", Path(__file__).resolve().parents[1]))
    custom_root = getattr(settings, "ENDOORA_PRIVATE_VERIFICATION_ROOT", None)
    location = Path(custom_root) if custom_root else (base_dir / "private_storage" / "teacher_verifications")
    location.mkdir(parents=True, exist_ok=True)
    return FileSystemStorage(location=str(location))


def verification_video_upload_path(instance, filename: str) -> str:
    ext = os.path.splitext(filename or "")[1].lower()
    if ext not in ALLOWED_VIDEO_EXTENSIONS:
        ext = ".mp4"
    return f"videos/{instance.teacher_id}/{instance.id}{ext}"


def verification_id_card_upload_path(instance, filename: str) -> str:
    ext = os.path.splitext(filename or "")[1].lower()
    if ext not in ALLOWED_ID_CARD_EXTENSIONS:
        ext = ".jpg"
    return f"id_cards/{instance.teacher_id}/{instance.id}{ext}"


def normalize_cefr_level(value: str) -> str:
    raw = str(value or "").strip().upper()
    if raw in VALID_CEFR_LEVELS:
        return raw
    match = re.search(r"\b(A1|A2|B1|B2|C1|C2)\b", raw)
    if match:
        return match.group(1)
    return raw


def normalize_age_group(value: str) -> str:
    raw = str(value or "").strip().lower()
    return AGE_GROUP_ALIASES.get(raw, raw)


def validate_approved_levels(levels: Iterable[str], *, require_non_empty: bool = True) -> list[str]:
    cleaned: list[str] = []
    for item in levels or []:
        norm = normalize_cefr_level(item)
        if norm not in VALID_CEFR_LEVELS:
            raise DRFValidationError(f"سطح زبانی نامعتبر است: {item}. سطوح مجاز: {', '.join(VALID_CEFR_LEVELS)}")
        if norm not in cleaned:
            cleaned.append(norm)
    # Preserve CEFR order
    ordered = [lvl for lvl in VALID_CEFR_LEVELS if lvl in cleaned]
    if require_non_empty and not ordered:
        raise DRFValidationError("انتخاب حداقل یک سطح زبانی (A1 تا C2) الزامی است.")
    return ordered


def validate_approved_age_groups(age_groups: Iterable[str], *, require_non_empty: bool = True) -> list[str]:
    cleaned: list[str] = []
    for item in age_groups or []:
        norm = normalize_age_group(item)
        if norm not in VALID_AGE_GROUPS:
            raise DRFValidationError("رده سنی نامعتبر است. مقادیر مجاز: کودکان (kids)، نوجوانان (teens)، بزرگسالان (adults).")
        if norm not in cleaned:
            cleaned.append(norm)
    ordered = [ag for ag in VALID_AGE_GROUPS if ag in cleaned]
    if require_non_empty and not ordered:
        raise DRFValidationError("انتخاب حداقل یک رده سنی (کودکان، نوجوانان یا بزرگسالان) الزامی است.")
    return ordered


def validate_iranian_national_id(code: str) -> str:
    normalized = re.sub(r"\s+", "", str(code or ""))
    # Convert Persian/Arabic numerals to ASCII
    trans = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")
    normalized = normalized.translate(trans)
    if not re.fullmatch(r"\d{10}", normalized):
        raise DRFValidationError("کد ملی باید دقیقاً ۱۰ رقم عددی باشد.")
    return normalized


def validate_video_upload(uploaded_file) -> None:
    if uploaded_file is None:
        return
    if uploaded_file.size > MAX_VIDEO_UPLOAD_BYTES:
        raise DRFValidationError("حجم فایل ویدیو نباید بیشتر از ۵۰ مگابایت باشد.")
    ext = os.path.splitext(uploaded_file.name or "")[1].lower()
    if ext not in ALLOWED_VIDEO_EXTENSIONS:
        raise DRFValidationError("فرمت ویدیو مجاز نیست. فرمت‌های مجاز: MP4، WebM، MOV.")
    content_type = (getattr(uploaded_file, "content_type", "") or "").lower()
    if content_type and content_type != "application/octet-stream":
        if not any(content_type.startswith(p) for p in ALLOWED_VIDEO_MIME_PREFIXES):
            raise DRFValidationError("نوع فایل ارسالی به عنوان ویدیو معتبر نیست.")
    if getattr(settings, "ENDOORA_STRICT_UPLOAD_MAGIC_BYTES", False):
        pos = uploaded_file.tell() if hasattr(uploaded_file, "tell") else None
        header = uploaded_file.read(16)
        if pos is not None and hasattr(uploaded_file, "seek"):
            uploaded_file.seek(pos)
        is_mp4_mov = len(header) >= 8 and header[4:8] == b"ftyp"
        is_webm = header.startswith(b"\x1a\x45\xdf\xa3")
        if not (is_mp4_mov or is_webm):
            raise DRFValidationError("ساختار فایل ویدیو معتبر نیست. لطفاً فایل MP4، WebM یا MOV استاندارد ارسال کنید.")


def validate_id_card_upload(uploaded_file) -> None:
    if uploaded_file is None:
        return
    if uploaded_file.size > MAX_ID_CARD_UPLOAD_BYTES:
        raise DRFValidationError("حجم تصویر کارت ملی نباید بیشتر از ۱۰ مگابایت باشد.")
    ext = os.path.splitext(uploaded_file.name or "")[1].lower()
    if ext not in ALLOWED_ID_CARD_EXTENSIONS:
        raise DRFValidationError("فرمت فایل کارت ملی مجاز نیست. فرمت‌های مجاز: JPG، PNG، WebP یا PDF.")
    content_type = (getattr(uploaded_file, "content_type", "") or "").lower()
    if content_type and content_type != "application/octet-stream":
        if content_type not in ALLOWED_ID_CARD_MIMES:
            raise DRFValidationError("نوع فایل ارسالی برای کارت ملی معتبر نیست.")
    if getattr(settings, "ENDOORA_STRICT_UPLOAD_MAGIC_BYTES", False):
        pos = uploaded_file.tell() if hasattr(uploaded_file, "tell") else None
        header = uploaded_file.read(12)
        if pos is not None and hasattr(uploaded_file, "seek"):
            uploaded_file.seek(pos)
        is_jpeg = header.startswith(b"\xff\xd8\xff")
        is_png = header.startswith(b"\x89PNG\r\n\x1a\n")
        is_webp = len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP"
        is_pdf = header.startswith(b"%PDF-")
        if not (is_jpeg or is_png or is_webp or is_pdf):
            raise DRFValidationError("فایل کارت ملی معتبر نیست. لطفاً تصویر واقعی JPG/PNG/WebP یا PDF آپلود کنید.")


def is_teacher_three_stage_verified(user) -> bool:
    """Returns True if user is a verified teacher (3-stage approved)."""
    if not user or not getattr(user, "is_authenticated", False):
        return False
    if getattr(user, "role", None) != "teacher":
        return False
    return bool(getattr(user, "is_teacher_verified", False))


def can_access_learning(user) -> bool:
    """Learners and 3-stage verified teachers may access the Learning workspace."""
    if not user or not getattr(user, "is_authenticated", False):
        return False
    role = getattr(user, "role", None)
    if role == "learner":
        return True
    if role == "teacher" and bool(getattr(user, "is_teacher_verified", False)):
        return True
    return False


def get_teacher_approved_scope(user, *, application=None, application_loaded: bool = False) -> dict:
    """Returns verification state plus explicitly approved CEFR levels & age groups for a teacher."""
    verified = is_teacher_three_stage_verified(user)
    approved_levels: list[str] = []
    approved_age_groups: list[str] = []
    current_stage = 1

    if not application_loaded and application is None and user and getattr(user, "is_authenticated", False):
        try:
            application = user.onboarding_application
        except Exception:
            application = None

    if application is not None:
        current_stage = int(getattr(application, "current_stage", 1) or 1)
        raw_levels = getattr(application, "approved_levels", None) or []
        raw_ages = getattr(application, "approved_age_groups", None) or []
        approved_levels = [normalize_cefr_level(l) for l in raw_levels if normalize_cefr_level(l) in VALID_CEFR_LEVELS]
        approved_age_groups = [normalize_age_group(a) for a in raw_ages if normalize_age_group(a) in VALID_AGE_GROUPS]

    has_explicit_scope = bool(
        application is not None
        and (
            getattr(application, "stage_3_status", "") == "approved"
            or approved_levels
            or approved_age_groups
        )
    )

    return {
        "is_verified": verified,
        "current_stage": 4 if verified and not application else current_stage,
        "approved_levels": approved_levels if has_explicit_scope else (list(VALID_CEFR_LEVELS) if verified else []),
        "approved_age_groups": approved_age_groups if has_explicit_scope else (list(VALID_AGE_GROUPS) if verified else []),
        "has_explicit_scope": has_explicit_scope,
    }


def validate_teacher_class_scope(teacher, level: Optional[str] = None, age_group: Optional[str] = None) -> None:
    """
    Enforces that only 3-stage verified teachers can create/update classes, and that
    the class level and age_group fall within their admin-approved teaching scope.
    """
    if getattr(teacher, "role", "") != "teacher" or not getattr(teacher, "is_teacher_verified", False):
        raise PermissionDenied("فقط معلم‌های دارای تأیید ۳ مرحله‌ای مجاز به ایجاد یا مدیریت کلاس هستند.")

    scope = get_teacher_approved_scope(teacher)
    if not scope["has_explicit_scope"]:
        return

    if level is not None:
        norm_level = normalize_cefr_level(level)
        if scope["approved_levels"] and norm_level not in scope["approved_levels"]:
            allowed_str = "، ".join(scope["approved_levels"])
            raise DRFValidationError(
                {
                    "level": f"شما فقط برای تدریس سطوح ({allowed_str}) تأیید شده‌اید. برای تدریس سطح {norm_level} درخواست ارتقای مجوز ثبت کنید."
                }
            )

    if age_group is not None:
        norm_age = normalize_age_group(age_group)
        if scope["approved_age_groups"] and norm_age not in scope["approved_age_groups"]:
            allowed_fa = "، ".join(AGE_GROUP_LABELS_FA.get(a, a) for a in scope["approved_age_groups"])
            requested_fa = AGE_GROUP_LABELS_FA.get(norm_age, age_group)
            raise DRFValidationError(
                {
                    "age_group": f"شما فقط برای رده سنی ({allowed_fa}) تأیید شده‌اید و امکان ایجاد کلاس برای «{requested_fa}» را ندارید."
                }
            )
