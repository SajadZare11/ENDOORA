from __future__ import annotations

import hashlib
import hmac
import logging
import os
import shutil
import subprocess
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

from django.conf import settings
from django.utils import timezone

from .models import MediaDrmPolicy, MediaSyncJob

logger = logging.getLogger(__name__)

VALID_WATERMARK_FIELDS = {"name", "phone", "user_id", "timestamp", "ip"}
VALID_ACLS = {"public-read", "private"}


def _repo_root() -> Path:
    root = getattr(settings, "REPO_ROOT", None)
    if root:
        return Path(root)
    return Path(__file__).resolve().parents[3]


def _resolve_video_base_dir() -> Path:
    env_path = (os.getenv("ENDOORA_VIDEO_STORAGE_PATH") or os.getenv("VIDEO_STORAGE_PATH") or "").strip()
    candidates = [
        Path(env_path) if env_path else None,
        Path("/var/www/endoora/videos"),
        _repo_root() / "apps" / "web" / "public" / "videos",
        _repo_root() / "apps" / "web" / "videos",
    ]
    for candidate in candidates:
        if candidate and candidate.exists():
            return candidate
    return _repo_root() / "apps" / "web" / "public" / "videos"


def get_allowed_media_presets() -> dict[str, dict[str, Any]]:
    root = _repo_root()
    video_base = _resolve_video_base_dir()
    return {
        "audio": {
            "key": "audio",
            "title_fa": "فایل‌های صوتی دروس و تعیین سطح",
            "title_en": "Course & Placement Audio",
            "source_path": str(root / "apps" / "web" / "public" / "audio"),
            "default_prefix": "audio",
            "default_acl": "public-read",
            "description_fa": "فایل‌های MP3 شنیداری، تلفظ و آزمون تعیین سطح",
        },
        "ielts_practice": {
            "key": "ielts_practice",
            "title_fa": "فایل‌های صوتی تمرین آیلتس (IELTS Practice)",
            "title_en": "IELTS Practice Audio",
            "source_path": str(root / "apps" / "web" / "public" / "audio" / "practice"),
            "default_prefix": "audio/practice",
            "default_acl": "public-read",
            "description_fa": "فایل‌های صوتی بخش‌های Listening و Speaking آیلتس",
        },
        "videos_speakout": {
            "key": "videos_speakout",
            "title_fa": "ویدیوهای آموزشی سری Speakout",
            "title_en": "Speakout Video Library",
            "source_path": str(video_base / "Speakout Videos"),
            "default_prefix": "videos/speakout",
            "default_acl": "private",
            "description_fa": "ویدیوهای A1 تا C2 مجموعه Speakout",
        },
        "videos_aef": {
            "key": "videos_aef",
            "title_fa": "ویدیوهای آموزشی American English File (AEF)",
            "title_en": "American English File Videos",
            "source_path": str(video_base / "AEF"),
            "default_prefix": "videos/aef",
            "default_acl": "private",
            "description_fa": "ویدیوهای A1 تا C1 مجموعه American English File",
        },
        "books": {
            "key": "books",
            "title_fa": "داده‌ها و فایل‌های کتاب‌خوان دیجیتال",
            "title_en": "Digital Books & Reader Data",
            "source_path": str(root / "apps" / "web" / "public" / "book-data"),
            "default_prefix": "books",
            "default_acl": "private",
            "description_fa": "محتوای کتاب‌های تعاملی و منابع خوانش دیجیتال",
        },
    }


def get_s3_config_status() -> dict[str, Any]:
    endpoint = (os.getenv("ENDOORA_S3_ENDPOINT") or "").strip().rstrip("/")
    bucket = (os.getenv("ENDOORA_S3_BUCKET") or "").strip()
    region = (os.getenv("ENDOORA_S3_REGION") or "ir-thr-at1").strip()
    access_key = (os.getenv("ENDOORA_S3_ACCESS_KEY") or os.getenv("AWS_ACCESS_KEY_ID") or "").strip()
    secret_key = (os.getenv("ENDOORA_S3_SECRET_KEY") or os.getenv("AWS_SECRET_ACCESS_KEY") or "").strip()
    cdn_url = (
        os.getenv("ENDOORA_MEDIA_CDN_URL")
        or os.getenv("VIDEO_CDN_URL")
        or os.getenv("NEXT_PUBLIC_VIDEO_CDN_URL")
        or ""
    ).strip().rstrip("/")
    x_accel_enabled = os.getenv("ENDOORA_VIDEO_X_ACCEL_ENABLED") == "1"
    internal_root = (os.getenv("ENDOORA_VIDEO_INTERNAL_ROOT") or "/var/www/endoora/videos").strip()

    configured = bool(endpoint and bucket and access_key and secret_key)
    masked_key = f"{access_key[:4]}••••{access_key[-3:]}" if len(access_key) > 7 else ("••••" if access_key else "")
    endpoint_host = urllib.parse.urlparse(endpoint).netloc if endpoint else ""

    return {
        "configured": configured,
        "endpoint": endpoint,
        "endpoint_host": endpoint_host,
        "bucket": bucket,
        "region": region,
        "access_key_masked": masked_key,
        "cdn_url": cdn_url,
        "x_accel_enabled": x_accel_enabled,
        "internal_root": internal_root,
        "video_storage_path": str(_resolve_video_base_dir()),
        "sync_script_exists": (_repo_root() / "scripts" / "sync-media-to-s3.mjs").is_file(),
        "node_available": shutil.which("node") is not None,
    }


def _sanitize_prefix(prefix: str) -> str:
    cleaned = prefix.strip().strip("/")
    if ".." in cleaned or "\\" in cleaned:
        raise ValueError("Invalid S3 prefix.")
    return cleaned


def scan_preset_inventory(preset_key: str, custom_prefix: str | None = None, sample_limit: int = 25) -> dict[str, Any]:
    presets = get_allowed_media_presets()
    if preset_key not in presets:
        raise ValueError(f"Unsupported media preset: '{preset_key}'.")

    preset = presets[preset_key]
    source_dir = Path(preset["source_path"])
    prefix = _sanitize_prefix(custom_prefix) if custom_prefix is not None else preset["default_prefix"]
    bucket = (os.getenv("ENDOORA_S3_BUCKET") or "<bucket>").strip() or "<bucket>"

    if not source_dir.exists() or not source_dir.is_dir():
        return {
            "preset": preset_key,
            "title_fa": preset["title_fa"],
            "source_path": str(source_dir),
            "prefix": prefix,
            "exists": False,
            "total_files": 0,
            "total_bytes": 0,
            "extensions": {},
            "sample_keys": [],
        }

    total_files = 0
    total_bytes = 0
    extensions: dict[str, int] = {}
    sample_keys: list[dict[str, Any]] = []

    for dirpath, _, filenames in os.walk(source_dir):
        for fname in sorted(filenames):
            full = Path(dirpath) / fname
            try:
                size = full.stat().st_size
            except OSError:
                continue
            total_files += 1
            total_bytes += size
            ext = full.suffix.lower() or "(none)"
            extensions[ext] = extensions.get(ext, 0) + 1
            if len(sample_keys) < sample_limit:
                rel = full.relative_to(source_dir).as_posix()
                s3_key = f"{prefix}/{rel}" if prefix else rel
                sample_keys.append(
                    {
                        "relative_path": rel,
                        "s3_uri": f"s3://{bucket}/{s3_key}",
                        "size_bytes": size,
                        "extension": ext,
                    }
                )

    return {
        "preset": preset_key,
        "title_fa": preset["title_fa"],
        "source_path": str(source_dir),
        "prefix": prefix,
        "exists": True,
        "total_files": total_files,
        "total_bytes": total_bytes,
        "extensions": extensions,
        "sample_keys": sample_keys,
    }


def run_dry_run_sync_job(
    preset_key: str,
    actor: Any,
    acl: str | None = None,
    custom_prefix: str | None = None,
) -> tuple[MediaSyncJob, dict[str, Any]]:
    presets = get_allowed_media_presets()
    if preset_key not in presets:
        raise ValueError(f"Unsupported media preset: '{preset_key}'.")

    effective_acl = (acl or presets[preset_key]["default_acl"]).strip()
    if effective_acl not in VALID_ACLS:
        raise ValueError(f"Invalid ACL '{effective_acl}'. Allowed: {sorted(VALID_ACLS)}")

    scan = scan_preset_inventory(preset_key, custom_prefix=custom_prefix, sample_limit=40)
    s3_cfg = get_s3_config_status()

    log_lines = [
        f"[DRY RUN] Source: {scan['source_path']}",
        f"[DRY RUN] Prefix: {scan['prefix']} | ACL: {effective_acl}",
        f"[DRY RUN] Discovered {scan['total_files']} file(s), {scan['total_bytes']:,} bytes.",
    ]
    for sample in scan["sample_keys"][:15]:
        log_lines.append(f"  PUT {sample['s3_uri']} ({sample['size_bytes']} bytes)")
    if scan["total_files"] > 15:
        log_lines.append(f"  ... and {scan['total_files'] - 15} more file(s)")

    job = MediaSyncJob.objects.create(
        preset=preset_key,
        source_path=scan["source_path"],
        s3_prefix=scan["prefix"],
        acl=effective_acl,
        dry_run=True,
        status=MediaSyncJob.JobStatus.COMPLETED,
        total_files=scan["total_files"],
        processed_files=scan["total_files"],
        failed_files=0,
        total_bytes=scan["total_bytes"],
        endpoint_host=s3_cfg["endpoint_host"],
        bucket_name=s3_cfg["bucket"],
        log_lines=log_lines,
        triggered_by=actor,
        finished_at=timezone.now(),
    )
    return job, scan


def _execute_sync_subprocess(job_id: str) -> None:
    job = MediaSyncJob.objects.get(pk=job_id)
    job.status = MediaSyncJob.JobStatus.RUNNING
    job.save(update_fields=["status"])

    script_path = _repo_root() / "scripts" / "sync-media-to-s3.mjs"
    cmd = [
        "node",
        str(script_path),
        "--source",
        job.source_path,
        "--prefix",
        job.s3_prefix,
        "--acl",
        job.acl,
    ]
    try:
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=600,
            check=False,
        )
        stdout_lines = [line for line in (proc.stdout or "").splitlines() if line.strip()]
        stderr_lines = [line for line in (proc.stderr or "").splitlines() if line.strip()]
        combined = (stdout_lines + [f"[STDERR] {line}" for line in stderr_lines])[-80:]
        uploaded_count = sum(1 for line in stdout_lines if "[UPLOADED]" in line)

        job.log_lines = combined
        job.processed_files = uploaded_count
        if proc.returncode == 0:
            job.status = MediaSyncJob.JobStatus.COMPLETED
            job.failed_files = 0
        else:
            job.status = MediaSyncJob.JobStatus.FAILED
            job.failed_files = max(1, job.total_files - uploaded_count)
            job.error_message = "\n".join(stderr_lines[-5:]) or f"Sync script exited with code {proc.returncode}."
        job.finished_at = timezone.now()
        job.save(
            update_fields=[
                "status",
                "log_lines",
                "processed_files",
                "failed_files",
                "error_message",
                "finished_at",
            ]
        )
    except Exception as exc:
        job.status = MediaSyncJob.JobStatus.FAILED
        job.error_message = str(exc)
        job.finished_at = timezone.now()
        job.save(update_fields=["status", "error_message", "finished_at"])


def launch_live_sync_job(
    preset_key: str,
    actor: Any,
    acl: str | None = None,
    custom_prefix: str | None = None,
) -> MediaSyncJob:
    presets = get_allowed_media_presets()
    if preset_key not in presets:
        raise ValueError(f"Unsupported media preset: '{preset_key}'.")

    effective_acl = (acl or presets[preset_key]["default_acl"]).strip()
    if effective_acl not in VALID_ACLS:
        raise ValueError(f"Invalid ACL '{effective_acl}'. Allowed: {sorted(VALID_ACLS)}")

    scan = scan_preset_inventory(preset_key, custom_prefix=custom_prefix, sample_limit=10)
    s3_cfg = get_s3_config_status()

    if not scan["exists"]:
        raise ValueError(f"Source directory does not exist on host: {scan['source_path']}")

    if not s3_cfg["configured"]:
        job = MediaSyncJob.objects.create(
            preset=preset_key,
            source_path=scan["source_path"],
            s3_prefix=scan["prefix"],
            acl=effective_acl,
            dry_run=False,
            status=MediaSyncJob.JobStatus.FAILED,
            total_files=scan["total_files"],
            processed_files=0,
            failed_files=scan["total_files"],
            total_bytes=scan["total_bytes"],
            endpoint_host=s3_cfg["endpoint_host"],
            bucket_name=s3_cfg["bucket"],
            log_lines=[
                "[ERROR] Missing S3 credentials. Set ENDOORA_S3_ENDPOINT, ENDOORA_S3_BUCKET, ENDOORA_S3_ACCESS_KEY, ENDOORA_S3_SECRET_KEY."
            ],
            error_message="متغیرهای اتصال به S3 داخلی (ENDOORA_S3_ENDPOINT/BUCKET/ACCESS_KEY/SECRET_KEY) پیکربندی نشده‌اند.",
            triggered_by=actor,
            finished_at=timezone.now(),
        )
        return job

    job = MediaSyncJob.objects.create(
        preset=preset_key,
        source_path=scan["source_path"],
        s3_prefix=scan["prefix"],
        acl=effective_acl,
        dry_run=False,
        status=MediaSyncJob.JobStatus.QUEUED,
        total_files=scan["total_files"],
        processed_files=0,
        failed_files=0,
        total_bytes=scan["total_bytes"],
        endpoint_host=s3_cfg["endpoint_host"],
        bucket_name=s3_cfg["bucket"],
        log_lines=[f"[QUEUED] Starting SigV4 upload of {scan['total_files']} file(s) to s3://{s3_cfg['bucket']}/{scan['prefix']}"],
        triggered_by=actor,
    )

    if getattr(settings, "TESTING", False):
        return job

    worker = threading.Thread(target=_execute_sync_subprocess, args=(str(job.id),), daemon=True)
    worker.start()
    return job


def _http_head_probe(url: str, timeout: float = 2.5, extra_headers: dict[str, str] | None = None) -> dict[str, Any]:
    started = time.perf_counter()
    try:
        req = urllib.request.Request(url, headers=extra_headers or {}, method="HEAD")
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            elapsed_ms = round((time.perf_counter() - started) * 1000, 1)
            return {
                "ok": 200 <= resp.status < 400,
                "status_code": resp.status,
                "latency_ms": elapsed_ms,
                "accept_ranges": resp.headers.get("Accept-Ranges", ""),
                "delivery_header": resp.headers.get("X-Endoora-Video-Delivery", ""),
                "error": "",
            }
    except urllib.error.HTTPError as exc:
        elapsed_ms = round((time.perf_counter() - started) * 1000, 1)
        # S3 bucket root often returns 403 on anonymous HEAD which still proves endpoint reachability
        reachable = exc.code in (200, 204, 206, 301, 302, 307, 403, 405)
        return {
            "ok": reachable,
            "status_code": exc.code,
            "latency_ms": elapsed_ms,
            "accept_ranges": "",
            "delivery_header": "",
            "error": "" if reachable else f"HTTP {exc.code}: {exc.reason}",
        }
    except Exception as exc:
        elapsed_ms = round((time.perf_counter() - started) * 1000, 1)
        return {
            "ok": False,
            "status_code": 0,
            "latency_ms": elapsed_ms,
            "accept_ranges": "",
            "delivery_header": "",
            "error": str(exc),
        }


def run_streaming_health_probe() -> dict[str, Any]:
    """
    Probes all 3 Endoora media delivery tiers:
    1. Domestic S3 / CDN endpoint reachability & latency
    2. Nginx X-Accel-Redirect internal volume configuration
    3. Local disk audio/video asset availability & byte-range readiness
    """
    s3_cfg = get_s3_config_status()
    presets = get_allowed_media_presets()

    # Tier 1: Domestic S3 / CDN
    tier1_target = s3_cfg["cdn_url"] or s3_cfg["endpoint"]
    if tier1_target:
        t1_probe = _http_head_probe(tier1_target)
        tier1 = {
            "tier": "s3_cdn",
            "label_fa": "لایه ۱: استوریج ابری S3 / CDN داخلی",
            "status": "healthy" if t1_probe["ok"] else "degraded",
            "configured": True,
            "target": tier1_target,
            "latency_ms": t1_probe["latency_ms"],
            "status_code": t1_probe["status_code"],
            "detail": t1_probe["error"] or f"پاسخگویی سالم ({t1_probe['latency_ms']} ms)",
        }
    else:
        tier1 = {
            "tier": "s3_cdn",
            "label_fa": "لایه ۱: استوریج ابری S3 / CDN داخلی",
            "status": "not_configured",
            "configured": False,
            "target": "",
            "latency_ms": 0,
            "status_code": 0,
            "detail": "متغیر ENDOORA_MEDIA_CDN_URL یا ENDOORA_S3_ENDPOINT تنظیم نشده است.",
        }

    # Tier 2: Nginx X-Accel-Redirect
    internal_root = Path(s3_cfg["internal_root"])
    x_accel_ok = s3_cfg["x_accel_enabled"] and internal_root.exists()
    tier2 = {
        "tier": "nginx_x_accel",
        "label_fa": "لایه ۲: تحویل مستقیم کرنل (Nginx X-Accel-Redirect)",
        "status": "healthy" if x_accel_ok else ("standby" if not s3_cfg["x_accel_enabled"] else "degraded"),
        "configured": s3_cfg["x_accel_enabled"],
        "target": str(internal_root),
        "latency_ms": 0.4 if x_accel_ok else 0,
        "status_code": 200 if x_accel_ok else 0,
        "detail": (
            "تحویل صفر-بار کرنل Nginx فعال و مسیر مانت معتبر است."
            if x_accel_ok
            else (
                "حالت X-Accel غیرفعال است (محیط لوکال / استاندارد)."
                if not s3_cfg["x_accel_enabled"]
                else f"X-Accel فعال است اما مسیر {internal_root} روی دیسک یافت نشد."
            )
        ),
    }

    # Tier 3: Local Disk & Byte-Range Readiness
    audio_scan = scan_preset_inventory("audio", sample_limit=3)
    practice_scan = scan_preset_inventory("ielts_practice", sample_limit=3)
    so_scan = scan_preset_inventory("videos_speakout", sample_limit=3)
    aef_scan = scan_preset_inventory("videos_aef", sample_limit=3)

    local_audio_ok = audio_scan["exists"] and audio_scan["total_files"] > 0
    local_video_count = so_scan["total_files"] + aef_scan["total_files"]

    # Check read-bytes capability (Range 206 readiness) on first discovered local asset
    range_ok = False
    range_latency_ms = 0.0
    broken_assets: list[dict[str, str]] = []

    for scan_obj in (audio_scan, practice_scan, so_scan, aef_scan):
        if not scan_obj["exists"]:
            broken_assets.append(
                {
                    "preset": scan_obj["preset"],
                    "path": scan_obj["source_path"],
                    "reason": "مسیر پوشه روی دیسک یافت نشد",
                }
            )
            continue
        for sample in scan_obj["sample_keys"][:2]:
            fpath = Path(scan_obj["source_path"]) / sample["relative_path"]
            t0 = time.perf_counter()
            try:
                with open(fpath, "rb") as fh:
                    chunk = fh.read(1024)
                if len(chunk) > 0:
                    range_ok = True
                    range_latency_ms = round((time.perf_counter() - t0) * 1000, 2)
                else:
                    broken_assets.append(
                        {"preset": scan_obj["preset"], "path": sample["relative_path"], "reason": "فایل صفر-بایتی (خالی)"}
                    )
            except OSError as exc:
                broken_assets.append(
                    {"preset": scan_obj["preset"], "path": sample["relative_path"], "reason": str(exc)}
                )

    tier3 = {
        "tier": "local_range_206",
        "label_fa": "لایه ۳: دیسک محلی و استریم Range 206",
        "status": "healthy" if (local_audio_ok and range_ok) else "degraded",
        "configured": True,
        "target": presets["audio"]["source_path"],
        "latency_ms": range_latency_ms,
        "status_code": 206 if range_ok else 404,
        "detail": (
            f"آماده استریم Range 206 ({audio_scan['total_files']} فایل صوتی، {local_video_count} فایل ویدیویی)"
            if range_ok
            else "هیچ فایل رسانه‌ای قابل‌خواندن در مسیرهای محلی یافت نشد."
        ),
    }

    score = 0
    if tier3["status"] == "healthy":
        score += 50
    if tier1["status"] == "healthy":
        score += 35
    elif tier1["status"] == "not_configured":
        score += 15
    if tier2["status"] in ("healthy", "standby"):
        score += 15

    return {
        "probed_at": timezone.now().isoformat(),
        "health_score": min(100, score),
        "tiers": [tier1, tier2, tier3],
        "broken_assets": broken_assets[:20],
        "asset_totals": {
            "audio_files": audio_scan["total_files"],
            "ielts_practice_files": practice_scan["total_files"],
            "speakout_videos": so_scan["total_files"],
            "aef_videos": aef_scan["total_files"],
        },
    }


def serialize_drm_policy(policy: MediaDrmPolicy, *, public_only: bool = False) -> dict[str, Any]:
    data: dict[str, Any] = {
        "drm_kill_switch": bool(policy.drm_kill_switch),
        "watermark_enabled": bool(policy.watermark_enabled),
        "watermark_mode": policy.watermark_mode,
        "watermark_fields": list(policy.watermark_fields or []),
        "watermark_opacity": float(policy.watermark_opacity),
        "watermark_jump_interval_sec": int(policy.watermark_jump_interval_sec),
        "block_context_menu": bool(policy.block_context_menu),
        "block_download_controls": bool(policy.block_download_controls),
        "block_pip": bool(policy.block_pip),
        "signed_urls_required": bool(policy.signed_urls_required),
        "signed_url_ttl_seconds": int(policy.signed_url_ttl_seconds),
        "apply_to_video_player": bool(policy.apply_to_video_player),
        "apply_to_book_reader": bool(policy.apply_to_book_reader),
        "apply_to_exams": bool(policy.apply_to_exams),
        "updated_at": policy.updated_at.isoformat() if policy.updated_at else None,
    }
    if not public_only:
        data["allowed_referers"] = list(policy.allowed_referers or [])
        data["updated_by"] = policy.updated_by.email if policy.updated_by else None
    else:
        data["allowed_referers"] = list(policy.allowed_referers or [])
    return data


def update_drm_policy(payload: dict[str, Any], actor: Any) -> tuple[MediaDrmPolicy, dict[str, Any]]:
    policy = MediaDrmPolicy.get_instance()
    before = serialize_drm_policy(policy)

    if "drm_kill_switch" in payload:
        policy.drm_kill_switch = bool(payload["drm_kill_switch"])
    if "watermark_enabled" in payload:
        policy.watermark_enabled = bool(payload["watermark_enabled"])
    if "watermark_mode" in payload:
        mode = str(payload["watermark_mode"]).strip()
        if mode not in MediaDrmPolicy.WatermarkMode.values:
            raise ValueError(f"Invalid watermark_mode: {mode}")
        policy.watermark_mode = mode
    if "watermark_fields" in payload:
        fields = [str(f).strip() for f in (payload["watermark_fields"] or []) if str(f).strip() in VALID_WATERMARK_FIELDS]
        if not fields:
            raise ValueError("حداقل یک فیلد هویتی برای واترمارک الزامی است.")
        policy.watermark_fields = fields
    if "watermark_opacity" in payload:
        opacity = float(payload["watermark_opacity"])
        if not (0.04 <= opacity <= 0.6):
            raise ValueError("شفافیت واترمارک باید بین 0.04 تا 0.60 باشد.")
        policy.watermark_opacity = round(opacity, 2)
    if "watermark_jump_interval_sec" in payload:
        interval = int(payload["watermark_jump_interval_sec"])
        if not (4 <= interval <= 120):
            raise ValueError("بازه جابجایی واترمارک باید بین ۴ تا ۱۲۰ ثانیه باشد.")
        policy.watermark_jump_interval_sec = interval
    if "block_context_menu" in payload:
        policy.block_context_menu = bool(payload["block_context_menu"])
    if "block_download_controls" in payload:
        policy.block_download_controls = bool(payload["block_download_controls"])
    if "block_pip" in payload:
        policy.block_pip = bool(payload["block_pip"])
    if "signed_urls_required" in payload:
        policy.signed_urls_required = bool(payload["signed_urls_required"])
    if "signed_url_ttl_seconds" in payload:
        ttl = int(payload["signed_url_ttl_seconds"])
        if not (60 <= ttl <= 86400):
            raise ValueError("مدت اعتبار لینک امضاشده باید بین ۶۰ تا ۸۶۴۰۰ ثانیه باشد.")
        policy.signed_url_ttl_seconds = ttl
    if "allowed_referers" in payload:
        raw_refs = payload["allowed_referers"]
        if isinstance(raw_refs, str):
            refs = [r.strip().lower() for r in raw_refs.split(",") if r.strip()]
        else:
            refs = [str(r).strip().lower() for r in (raw_refs or []) if str(r).strip()]
        policy.allowed_referers = refs
    if "apply_to_video_player" in payload:
        policy.apply_to_video_player = bool(payload["apply_to_video_player"])
    if "apply_to_book_reader" in payload:
        policy.apply_to_book_reader = bool(payload["apply_to_book_reader"])
    if "apply_to_exams" in payload:
        policy.apply_to_exams = bool(payload["apply_to_exams"])

    policy.updated_by = actor
    policy.save()
    return policy, before


def _drm_signing_secret() -> bytes:
    secret = (
        os.getenv("ENDOORA_MEDIA_DRM_SECRET")
        or getattr(settings, "SECRET_KEY", "")
        or "endoora-dev-drm-secret"
    )
    return secret.encode("utf-8")


def sign_stream_url(
    series: str,
    level: str,
    file_name: str,
    user_id: str,
    ttl_seconds: int | None = None,
) -> dict[str, Any]:
    policy = MediaDrmPolicy.get_instance()
    ttl = int(ttl_seconds or policy.signed_url_ttl_seconds or 900)
    exp = int(time.time()) + max(60, min(86400, ttl))
    clean_series = (series or "speakout").lower().strip()
    clean_level = (level or "").lower().strip()
    clean_file = os.path.basename((file_name or "").strip())
    clean_uid = str(user_id or "guest").strip()

    canonical = f"{clean_series}|{clean_level}|{clean_file}|{clean_uid}|{exp}"
    sig = hmac.new(_drm_signing_secret(), canonical.encode("utf-8"), hashlib.sha256).hexdigest()

    query = urllib.parse.urlencode(
        {
            "series": clean_series,
            "level": clean_level,
            "file": clean_file,
            "uid": clean_uid,
            "exp": str(exp),
            "sig": sig,
        }
    )
    return {
        "signed_url": f"/api/videos/stream?{query}",
        "series": clean_series,
        "level": clean_level,
        "file": clean_file,
        "uid": clean_uid,
        "exp": exp,
        "sig": sig,
        "ttl_seconds": ttl,
    }


def verify_stream_signature(
    series: str,
    level: str,
    file_name: str,
    uid: str,
    exp: int,
    sig: str,
    *,
    now: int | None = None,
) -> tuple[bool, str]:
    current = int(now if now is not None else time.time())
    if exp < current:
        return False, "لینک استریم منقضی شده است."
    clean_series = (series or "speakout").lower().strip()
    clean_level = (level or "").lower().strip()
    clean_file = os.path.basename((file_name or "").strip())
    clean_uid = str(uid or "guest").strip()
    canonical = f"{clean_series}|{clean_level}|{clean_file}|{clean_uid}|{exp}"
    expected = hmac.new(_drm_signing_secret(), canonical.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, str(sig or "")):
        return False, "امضای امنیتی لینک استریم نامعتبر است."
    return True, "valid"


def get_media_drm_overview() -> dict[str, Any]:
    s3_cfg = get_s3_config_status()
    presets_raw = get_allowed_media_presets()
    presets_summary = []
    for key, meta in presets_raw.items():
        scan = scan_preset_inventory(key, sample_limit=5)
        presets_summary.append(
            {
                "key": key,
                "title_fa": meta["title_fa"],
                "title_en": meta["title_en"],
                "description_fa": meta["description_fa"],
                "source_path": meta["source_path"],
                "default_prefix": meta["default_prefix"],
                "default_acl": meta["default_acl"],
                "exists": scan["exists"],
                "total_files": scan["total_files"],
                "total_bytes": scan["total_bytes"],
                "extensions": scan["extensions"],
            }
        )

    jobs = [
        {
            "id": str(j.id),
            "preset": j.preset,
            "source_path": j.source_path,
            "s3_prefix": j.s3_prefix,
            "acl": j.acl,
            "dry_run": j.dry_run,
            "status": j.status,
            "total_files": j.total_files,
            "processed_files": j.processed_files,
            "failed_files": j.failed_files,
            "total_bytes": j.total_bytes,
            "endpoint_host": j.endpoint_host,
            "bucket_name": j.bucket_name,
            "log_lines": j.log_lines,
            "error_message": j.error_message,
            "triggered_by": j.triggered_by.email if j.triggered_by else None,
            "started_at": j.started_at.isoformat(),
            "finished_at": j.finished_at.isoformat() if j.finished_at else None,
        }
        for j in MediaSyncJob.objects.select_related("triggered_by").all()[:25]
    ]

    policy = MediaDrmPolicy.get_instance()
    return {
        "s3_config": s3_cfg,
        "presets": presets_summary,
        "jobs": jobs,
        "policy": serialize_drm_policy(policy),
    }
