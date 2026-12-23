from __future__ import annotations

import os
import uuid
from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.db import models
from django.utils import timezone


class CustomForm(models.Model):
    id = models.CharField(primary_key=True, max_length=80)
    slug = models.SlugField(max_length=150, unique=True, allow_unicode=True)
    status = models.CharField(max_length=12)
    definition = models.JSONField(default=dict)
    automations = models.JSONField(default=dict)
    max_submissions = models.PositiveIntegerField(null=True)
    deadline = models.DateTimeField(null=True)
    view_count = models.PositiveIntegerField(default=0)
    created_by = models.CharField(max_length=254)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class CustomFormSubmission(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    form = models.ForeignKey(CustomForm, related_name="submissions", on_delete=models.CASCADE)
    answers = models.JSONField(default=dict)
    request_id = models.UUIDField(null=True)
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    email = models.CharField(max_length=254, blank=True)
    phone = models.CharField(max_length=64, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["form", "request_id"], name="unique_custom_form_request")
        ]


class CustomFormAttachment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    submission = models.ForeignKey(CustomFormSubmission, related_name="attachments", on_delete=models.CASCADE)
    field_id = models.CharField(max_length=80)
    filename = models.CharField(max_length=255)
    content = models.BinaryField()


class AdminSecurityConfig(models.Model):
    """
    Singleton security configuration for Master Admin PIN and God-Mode safeguards.
    """
    pin_hash = models.CharField(max_length=255, default="")
    failed_attempts = models.PositiveIntegerField(default=0)
    locked_until = models.DateTimeField(null=True, blank=True)
    last_verified_at = models.DateTimeField(null=True, blank=True)
    last_updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Admin Security Configuration"
        verbose_name_plural = "Admin Security Configurations"

    @classmethod
    def get_instance(cls) -> "AdminSecurityConfig":
        obj, _ = cls.objects.get_or_create(id=1)
        if not obj.pin_hash:
            env_pin = (
                getattr(settings, "ENDOORA_ADMIN_MASTER_PIN", "")
                or os.getenv("ENDOORA_ADMIN_MASTER_PIN", "")
            ).strip()
            if len(env_pin) >= 6:
                obj.pin_hash = make_password(env_pin)
                obj.save(update_fields=["pin_hash"])
        return obj

    @property
    def is_pin_configured(self) -> bool:
        return bool(self.pin_hash)

    def is_locked(self) -> bool:
        if self.locked_until and self.locked_until > timezone.now():
            return True
        return False

    def verify_pin(self, raw_pin: str) -> bool:
        if not self.pin_hash or self.is_locked():
            return False

        if check_password(str(raw_pin).strip(), self.pin_hash):
            self.failed_attempts = 0
            self.locked_until = None
            self.last_verified_at = timezone.now()
            self.save(update_fields=["failed_attempts", "locked_until", "last_verified_at"])
            return True
        else:
            self.failed_attempts += 1
            if self.failed_attempts >= 5:
                # Lock for 15 minutes after 5 consecutive failed attempts
                self.locked_until = timezone.now() + timezone.timedelta(minutes=15)
            self.save(update_fields=["failed_attempts", "locked_until"])
            return False

    def set_pin(self, new_pin: str) -> None:
        clean_pin = str(new_pin).strip()
        self.pin_hash = make_password(clean_pin)
        self.failed_attempts = 0
        self.locked_until = None
        self.save(update_fields=["pin_hash", "failed_attempts", "locked_until", "last_updated_at"])


class SiteCmsSnapshot(models.Model):
    """
    Authoritative snapshot of the published site content, menus, banners, and layout.
    """
    version = models.PositiveIntegerField(unique=True, db_index=True)
    content_json = models.JSONField(default=dict)
    is_live = models.BooleanField(default=False, db_index=True)
    summary = models.CharField(max_length=255, default="انتشار محتوای سایت")
    published_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="published_cms_versions",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-version"]
        verbose_name = "Site CMS Snapshot"
        verbose_name_plural = "Site CMS Snapshots"

    def __str__(self) -> str:
        return f"CMS v{self.version} ({'Live' if self.is_live else 'Archived'}) - {self.summary}"


class SiteCmsDraft(models.Model):
    """
    Working draft for the site content before being officially published.
    """
    content_json = models.JSONField(default=dict)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="updated_cms_drafts",
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site CMS Draft"
        verbose_name_plural = "Site CMS Drafts"


class SiteMediaAsset(models.Model):
    """
    Media files uploaded directly through the Admin Media Asset Manager.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    file = models.FileField(upload_to="admin_media/%Y/%m/")
    file_url = models.CharField(max_length=500, blank=True)
    file_type = models.CharField(max_length=64, default="image/png")
    file_size_bytes = models.BigIntegerField(default=0)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="uploaded_admin_media",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Site Media Asset"
        verbose_name_plural = "Site Media Assets"

    def __str__(self) -> str:
        return f"{self.title} ({self.file_type})"


class MediaDrmPolicy(models.Model):
    """
    Singleton Anti-Piracy DRM & Dynamic Learner Watermark policy enforced across
    VideoLessonPlayer, BookReader, ExamWatermark, and /api/videos/stream.
    """
    class WatermarkMode(models.TextChoices):
        FLOATING_JUMP = "floating_jump", "Floating Jump (شناور متغیر)"
        DIAGONAL_TILED = "diagonal_tiled", "Diagonal Tiled (مورب تمام‌صفحه)"
        HYBRID = "hybrid", "Hybrid (ترکیبی مورب + شناور)"

    drm_kill_switch = models.BooleanField(default=False)
    watermark_enabled = models.BooleanField(default=True)
    watermark_mode = models.CharField(
        max_length=24,
        choices=WatermarkMode.choices,
        default=WatermarkMode.HYBRID,
    )
    watermark_fields = models.JSONField(default=list)
    watermark_opacity = models.FloatField(default=0.18)
    watermark_jump_interval_sec = models.PositiveIntegerField(default=12)
    block_context_menu = models.BooleanField(default=True)
    block_download_controls = models.BooleanField(default=True)
    block_pip = models.BooleanField(default=True)
    signed_urls_required = models.BooleanField(default=False)
    signed_url_ttl_seconds = models.PositiveIntegerField(default=900)
    allowed_referers = models.JSONField(default=list)
    apply_to_video_player = models.BooleanField(default=True)
    apply_to_book_reader = models.BooleanField(default=True)
    apply_to_exams = models.BooleanField(default=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="updated_media_drm_policies",
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Media DRM & Watermark Policy"
        verbose_name_plural = "Media DRM & Watermark Policies"

    @classmethod
    def get_instance(cls) -> "MediaDrmPolicy":
        obj, created = cls.objects.get_or_create(
            id=1,
            defaults={
                "watermark_fields": ["name", "phone", "user_id", "timestamp"],
                "allowed_referers": ["endoora.ir", "localhost", "127.0.0.1"],
            },
        )
        if not obj.watermark_fields:
            obj.watermark_fields = ["name", "phone", "user_id", "timestamp"]
            obj.save(update_fields=["watermark_fields"])
        if not obj.allowed_referers:
            obj.allowed_referers = ["endoora.ir", "localhost", "127.0.0.1"]
            obj.save(update_fields=["allowed_referers"])
        return obj


class MediaSyncJob(models.Model):
    """
    Audited execution record for domestic S3 / Object Storage media sync runs
    (wrapping scripts/sync-media-to-s3.mjs & SigV4 uploads).
    """
    class JobStatus(models.TextChoices):
        QUEUED = "queued", "Queued"
        RUNNING = "running", "Running"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    preset = models.CharField(max_length=64, db_index=True)
    source_path = models.CharField(max_length=500)
    s3_prefix = models.CharField(max_length=255, blank=True, default="")
    acl = models.CharField(max_length=64, default="public-read")
    dry_run = models.BooleanField(default=True)
    status = models.CharField(max_length=24, choices=JobStatus.choices, default=JobStatus.QUEUED, db_index=True)
    total_files = models.PositiveIntegerField(default=0)
    processed_files = models.PositiveIntegerField(default=0)
    failed_files = models.PositiveIntegerField(default=0)
    total_bytes = models.BigIntegerField(default=0)
    endpoint_host = models.CharField(max_length=255, blank=True, default="")
    bucket_name = models.CharField(max_length=128, blank=True, default="")
    log_lines = models.JSONField(default=list)
    error_message = models.TextField(blank=True, default="")
    triggered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="triggered_media_sync_jobs",
    )
    started_at = models.DateTimeField(auto_now_add=True, db_index=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-started_at"]
        verbose_name = "Media S3 Sync Job"
        verbose_name_plural = "Media S3 Sync Jobs"

    def __str__(self) -> str:
        mode = "DRY" if self.dry_run else "LIVE"
        return f"Sync[{mode}] {self.preset} ({self.status})"
