import uuid
from decimal import Decimal
from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.utils.translation import gettext_lazy as _


class RequestSkill(models.TextChoices):
    SPEAKING = "speaking", _("اسپیکینگ و مکالمه")
    WRITING = "writing", _("رایتینگ و تصحیح انشاء")
    GRAMMAR = "grammar", _("گرامر تحلیلی و کاربردی")
    VOCABULARY = "vocabulary", _("واژگان و اصطلاحات")
    IELTS_PREP = "ielts_prep", _("آمادگی مهارت‌های آیلتس")
    PRONUNCIATION = "pronunciation", _("تلفظ و لهجه")
    GENERAL_ENGLISH = "general_english", _("انگلیسی عمومی و روزمره")


class CEFRLevel(models.TextChoices):
    A1 = "A1", "A1 - Elementary"
    A2 = "A2", "A2 - Pre-Intermediate"
    B1 = "B1", "B1 - Intermediate"
    B2 = "B2", "B2 - Upper-Intermediate"
    C1 = "C1", "C1 - Advanced"
    C2 = "C2", "C2 - Proficiency"
    UNSPECIFIED = "unspecified", "نامشخص / تعیین‌نشده"


class SessionFormat(models.TextChoices):
    VIDEO = "video", _("تماس تصویری")
    AUDIO = "audio", _("تماس صوتی")
    ASYNC_REVIEW = "async_review", _("بررسی و تصحیح آفلاین")
    TEXT_CHAT = "text_chat", _("گفتگوی متنی متمرکز")


class PreferredTimeWindow(models.TextChoices):
    TODAY_AFTERNOON = "today_afternoon", _("امروز بعدازظهر (۱۴ تا ۱۸)")
    TODAY_EVENING = "today_evening", _("امروز عصر و شب (۱۸ تا ۲۲)")
    TOMORROW_MORNING = "tomorrow_morning", _("فردا صبح (۹ تا ۱۳)")
    TOMORROW_AFTERNOON = "tomorrow_afternoon", _("فردا بعدازظهر (۱۴ تا ۱۸)")
    TOMORROW_EVENING = "tomorrow_evening", _("فردا عصر و شب (۱۸ تا ۲۲)")
    FLEXIBLE = "flexible", _("منعطف / هماهنگی با مدرس")


class RequestStatus(models.TextChoices):
    OPEN = "open", _("در انتظار دریافت پیشنهاد")
    MATCHED = "matched", _("دارای پیشنهادهای تطبیق‌یافته")
    BOOKED = "booked", _("رزرو قطعی شد")
    EXPIRED = "expired", _("منقضی شده")
    CANCELLED = "cancelled", _("لغو شده")


class OfferStatus(models.TextChoices):
    PENDING = "pending", _("در انتظار تصمیم زبان‌آموز")
    ACCEPTED = "accepted", _("پذیرفته شده")
    DECLINED = "declined", _("رد شده")
    WITHDRAWN = "withdrawn", _("پس‌گرفته شده توسط مدرس")
    EXPIRED = "expired", _("منقضی شده")


class BookingStatus(models.TextChoices):
    PENDING_PAYMENT = "pending_payment", _("در انتظار پرداخت")
    CONFIRMED = "confirmed", _("رزرو شده و قطعی")
    RESCHEDULE_REQUESTED = "reschedule_requested", _("درخواست جابجایی زمان")
    IN_PROGRESS = "in_progress", _("در حال برگزاری")
    COMPLETED = "completed", _("پایان یافته")
    CANCELLED_BY_LEARNER = "cancelled_by_learner", _("لغو توسط زبان‌آموز")
    CANCELLED_BY_TEACHER = "cancelled_by_teacher", _("لغو توسط مدرس")
    NO_SHOW = "no_show", _("عدم حضور در جلسه")
    NO_SHOW_LEARNER = "no_show_learner", _("عدم حضور زبان‌آموز")
    NO_SHOW_TEACHER = "no_show_teacher", _("عدم حضور مدرس")
    DISPUTED = "disputed", _("مورد اختلاف")


class MarketplaceRequest(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    learner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="marketplace_requests",
    )
    preferred_teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="preferred_marketplace_requests",
    )
    target_skill = models.CharField(
        max_length=32,
        choices=RequestSkill.choices,
        default=RequestSkill.SPEAKING,
        db_index=True,
    )
    target_subskill = models.CharField(max_length=128, blank=True, default="")
    target_cefr_level = models.CharField(
        max_length=16,
        choices=CEFRLevel.choices,
        default=CEFRLevel.UNSPECIFIED,
        db_index=True,
    )
    short_description = models.TextField(help_text="توضیح هدف یا سوال یادگیری زبان‌آموز")
    preferred_time_window = models.CharField(
        max_length=32,
        choices=PreferredTimeWindow.choices,
        default=PreferredTimeWindow.FLEXIBLE,
    )
    duration_minutes = models.PositiveSmallIntegerField(
        default=45,
        choices=[(30, "30 دقیقه"), (45, "45 دقیقه"), (60, "60 دقیقه")],
    )
    online_format = models.CharField(
        max_length=24,
        choices=SessionFormat.choices,
        default=SessionFormat.VIDEO,
    )
    budget_max_toman = models.DecimalField(
        max_digits=10,
        decimal_places=0,
        null=True,
        blank=True,
        help_text="حداکثر بودجه پیشنهادی زبان‌آموز به تومان",
    )
    status = models.CharField(
        max_length=16,
        choices=RequestStatus.choices,
        default=RequestStatus.OPEN,
        db_index=True,
    )
    matched_offer = models.ForeignKey(
        "TeacherOffer",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="accepted_for_request",
    )
    expires_at = models.DateTimeField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "-created_at"]),
            models.Index(fields=["target_skill", "status"]),
        ]

    def __str__(self):
        return f"Request {self.id} ({self.target_skill} - {self.status})"

    def is_active(self) -> bool:
        if self.status in [RequestStatus.OPEN, RequestStatus.MATCHED]:
            return timezone.now() < self.expires_at
        return False


class TeacherOffer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    request = models.ForeignKey(
        MarketplaceRequest,
        on_delete=models.CASCADE,
        related_name="offers",
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="marketplace_offers",
    )
    rate_toman = models.DecimalField(
        max_digits=10,
        decimal_places=0,
        help_text="مبلغ پیشنهادی مدرس به تومان",
    )
    proposed_start_time = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.PositiveSmallIntegerField(default=45)
    online_format = models.CharField(
        max_length=24,
        choices=SessionFormat.choices,
        default=SessionFormat.VIDEO,
    )
    intro_note = models.TextField(
        help_text="پیام اختصاصی مدرس، راهکار تدریس و شیوه برگزاری",
        blank=True,
        default="",
    )
    status = models.CharField(
        max_length=16,
        choices=OfferStatus.choices,
        default=OfferStatus.PENDING,
        db_index=True,
    )
    expires_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["request", "teacher"],
                condition=models.Q(status=OfferStatus.PENDING),
                name="unique_pending_offer_per_teacher_request",
            ),
        ]
        indexes = [
            models.Index(fields=["request", "status"]),
            models.Index(fields=["teacher", "status"]),
        ]

    def __str__(self):
        return f"Offer {self.id} by {self.teacher_id} for {self.request_id} ({self.status})"


class SessionPackageStatus(models.TextChoices):
    PENDING_PAYMENT = "pending_payment", _("در انتظار پرداخت")
    ACTIVE = "active", _("فعال")
    COMPLETED = "completed", _("تکمیل شده")
    CANCELLED = "cancelled", _("لغو شده")
    REFUNDED = "refunded", _("مسترد شده")


class LearnerSessionPackage(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    learner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="session_packages",
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="assigned_packages",
    )
    total_sessions = models.PositiveIntegerField(default=1)
    remaining_sessions = models.PositiveIntegerField(default=1)
    duration_minutes = models.PositiveSmallIntegerField(default=45)
    unit_price_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="قیمت پایه هر جلسه قبل از تخفیف بسته (تومان)",
    )
    discount_percent = models.PositiveSmallIntegerField(
        default=0,
        help_text="درصد تخفیف پلکانی بسته (۵٪ برای ۴ جلسه، ۱۰٪ برای ۸ جلسه، ۱۵٪ برای ۱۲ جلسه)",
    )
    subscriber_bonus_discount_percent = models.PositiveSmallIntegerField(
        default=0,
        help_text="تخفیف ۵٪ ویژه اولین بسته برای دارندگان اشتراک زبان عمومی یا آیلتس",
    )
    total_price_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="مبلغ نهایی پرداختی کل بسته (نگهداری در Escrow)",
    )
    per_session_settled_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="سهم ناخالص هر جلسه برای آزادسازی جلسه‌به‌جلسه از Escrow پس از اتمام کلاس",
    )
    status = models.CharField(
        max_length=24,
        choices=SessionPackageStatus.choices,
        default=SessionPackageStatus.ACTIVE,
        db_index=True,
    )
    payment = models.ForeignKey(
        "PaymentTransaction",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="purchased_session_packages",
    )
    is_active = models.BooleanField(default=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Package {self.id} for {self.learner_id}: {self.remaining_sessions}/{self.total_sessions} left"

    def use_session(self):
        if not self.is_active or self.status != SessionPackageStatus.ACTIVE or self.remaining_sessions <= 0:
            raise ValidationError("بسته آموزشی دارای جلسه باقیمانده نیست.")
        if self.expires_at and timezone.now() > self.expires_at:
            raise ValidationError("بسته آموزشی منقضی شده است.")
        self.remaining_sessions -= 1
        update_fields = ["remaining_sessions", "is_active", "updated_at"]
        if self.remaining_sessions == 0:
            self.is_active = False
            self.status = SessionPackageStatus.COMPLETED
            update_fields.append("status")
        self.save(update_fields=update_fields)


class SessionBooking(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    request = models.ForeignKey(
        MarketplaceRequest,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="bookings",
    )
    offer = models.ForeignKey(
        TeacherOffer,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="bookings",
    )
    package = models.ForeignKey(
        LearnerSessionPackage,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="bookings",
    )
    learner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="learner_bookings",
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="teacher_bookings",
    )
    target_skill = models.CharField(
        max_length=32,
        choices=RequestSkill.choices,
        default=RequestSkill.SPEAKING,
    )
    target_subskill = models.CharField(max_length=128, blank=True, default="")
    duration_minutes = models.PositiveSmallIntegerField(
        default=45,
        choices=[(30, "30 دقیقه"), (45, "45 دقیقه"), (60, "60 دقیقه")],
    )
    online_format = models.CharField(
        max_length=24,
        choices=SessionFormat.choices,
        default=SessionFormat.VIDEO,
    )
    scheduled_start = models.DateTimeField(db_index=True)
    scheduled_end = models.DateTimeField(db_index=True)
    timezone_name = models.CharField(max_length=64, default="Asia/Tehran")
    rate_toman = models.DecimalField(
        max_digits=10,
        decimal_places=0,
        help_text="مبلغ قطعی رزرو به تومان",
    )
    status = models.CharField(
        max_length=32,
        choices=BookingStatus.choices,
        default=BookingStatus.CONFIRMED,
        db_index=True,
    )
    idempotency_key = models.CharField(
        max_length=128,
        null=True,
        blank=True,
        db_index=True,
        help_text="کلید یکتایی برای جلوگیری از ثبت تکراری",
    )
    payload_hash = models.CharField(
        max_length=64,
        blank=True,
        default="",
        help_text="هش پارامترهای درخواست جهت اعتبارسنجی تکرار کلید",
    )
    meeting_url = models.CharField(max_length=512, blank=True, default="")
    is_paid = models.BooleanField(default=False, help_text="وضعیت پرداخت قطعی جلسه")

    @property
    def meeting_room_url(self) -> str:
        return self.meeting_url

    @property
    def reschedule_proposed_by(self):
        return self.reschedule_requested_by
    session_notes = models.TextField(blank=True, default="", help_text="خلاصه جلسه و یادداشت‌های آموزشی")
    cancellation_reason = models.TextField(blank=True, default="")

    # Rescheduling negotiation fields
    reschedule_proposed_start = models.DateTimeField(null=True, blank=True)
    reschedule_proposed_end = models.DateTimeField(null=True, blank=True)
    reschedule_requested_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="requested_reschedules",
    )
    reschedule_note = models.TextField(blank=True, default="")

    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-scheduled_start"]
        constraints = [
            models.UniqueConstraint(
                fields=["learner", "idempotency_key"],
                condition=models.Q(idempotency_key__isnull=False),
                name="unique_learner_booking_idempotency",
            ),
        ]
        indexes = [
            models.Index(fields=["status", "scheduled_start"]),
            models.Index(fields=["learner", "status"]),
            models.Index(fields=["teacher", "status"]),
            models.Index(fields=["scheduled_start", "scheduled_end"]),
        ]

    def __str__(self):
        return f"Booking {self.id}: {self.learner.email} with {self.teacher.email} [{self.status}]"

    def is_in_session_window(self) -> bool:
        now = timezone.now()
        # Active window: from 15 minutes before scheduled start until scheduled end + 30 mins
        start_buffer = self.scheduled_start - timezone.timedelta(minutes=15)
        end_buffer = self.scheduled_end + timezone.timedelta(minutes=30)
        return start_buffer <= now <= end_buffer


class ReviewStatus(models.TextChoices):
    PUBLISHED = "published", _("منتشر شده")
    PENDING_MODERATION = "pending_moderation", _("در انتظار بررسی ناظر")
    FLAGGED = "flagged", _("گزارش شده")
    REMOVED = "removed", _("حذف شده")


class TeacherReview(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking = models.OneToOneField(
        "marketplace.SessionBooking",
        on_delete=models.CASCADE,
        related_name="review",
        help_text="جلسه تکمیل‌شده متناظر با این نظر",
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="received_reviews",
    )
    learner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="submitted_reviews",
    )
    overall_rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="امتیاز کلی از ۱ تا ۵",
    )
    rating_teaching = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=5,
        help_text="کیفیت تدریس و تسلط",
    )
    rating_punctuality = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=5,
        help_text="نظم و وقت‌شناسی",
    )
    rating_communication = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=5,
        help_text="فن بیان، صبوری و اخلاق حرفه‌ای",
    )
    comment = models.TextField(
        help_text="متن بازخورد و تجربه زبان‌آموز",
    )
    is_anonymous = models.BooleanField(
        default=False,
        help_text="نمایش نام زبان‌آموز به صورت مخفی/ناشناس",
    )
    masked_display_name = models.CharField(
        max_length=64,
        blank=True,
        default="",
        help_text="نام نمایشی ماسک‌شده (مثلاً سارا م.)",
    )
    status = models.CharField(
        max_length=24,
        choices=ReviewStatus.choices,
        default=ReviewStatus.PUBLISHED,
        db_index=True,
    )
    teacher_reply = models.TextField(
        blank=True,
        default="",
        help_text="پاسخ رسمی مدرس به این بازخورد",
    )
    teacher_replied_at = models.DateTimeField(null=True, blank=True)
    flag_reason = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["teacher", "status", "-created_at"]),
            models.Index(fields=["learner", "status"]),
        ]

    def __str__(self):
        return f"Review {self.id} for {self.teacher.email} by {self.learner.email} ({self.overall_rating}★)"


# ---------------------------------------------------------------------------
# Day 40: Teacher Availability Calendar, Recurring Slots & Time-Off Management
# ---------------------------------------------------------------------------

class DayOfWeek(models.IntegerChoices):
    SATURDAY = 0, _("شنبه")
    SUNDAY = 1, _("یک‌شنبه")
    MONDAY = 2, _("دوشنبه")
    TUESDAY = 3, _("سه‌شنبه")
    WEDNESDAY = 4, _("چهارشنبه")
    THURSDAY = 5, _("پنج‌شنبه")
    FRIDAY = 6, _("جمعه")


class TeacherAvailabilitySlot(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="availability_slots",
    )
    day_of_week = models.PositiveSmallIntegerField(
        choices=DayOfWeek.choices,
        help_text="روز هفته (شنبه=۰ تا جمعه=۶)",
    )
    start_time = models.TimeField(
        help_text="زمان آغاز دسترسی (ساعت و دقیقه به وقت تهران)",
    )
    end_time = models.TimeField(
        help_text="زمان پایان دسترسی (ساعت و دقیقه به وقت تهران)",
    )
    is_active = models.BooleanField(
        default=True,
        help_text="فعال یا غیرفعال بودن این بازه زمانی",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["day_of_week", "start_time"]
        indexes = [
            models.Index(fields=["teacher", "day_of_week", "is_active"]),
        ]
        constraints = [
            models.CheckConstraint(
                check=models.Q(start_time__lt=models.F("end_time")),
                name="valid_availability_time_window",
            ),
        ]

    def __str__(self):
        return f"{self.teacher.email} - {self.get_day_of_week_display()}: {self.start_time.strftime('%H:%M')} to {self.end_time.strftime('%H:%M')}"


class TeacherTimeOff(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="time_off_periods",
    )
    start_datetime = models.DateTimeField(
        help_text="زمان آغاز مرخصی یا بلاک بودن (UTC)",
    )
    end_datetime = models.DateTimeField(
        help_text="زمان پایان مرخصی یا بلاک بودن (UTC)",
    )
    reason = models.CharField(
        max_length=255,
        blank=True,
        default="",
        help_text="علت مرخصی (سفر، امتحانات، تعطیلات رسمی و...)",
    )
    is_full_day = models.BooleanField(
        default=False,
        help_text="آیا مرخصی به صورت تمام‌روز است؟",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["start_datetime"]
        indexes = [
            models.Index(fields=["teacher", "start_datetime", "end_datetime"]),
        ]
        constraints = [
            models.CheckConstraint(
                check=models.Q(start_datetime__lt=models.F("end_datetime")),
                name="valid_time_off_window",
            ),
        ]

    def __str__(self):
        return f"Time-off {self.teacher.email}: {self.start_datetime} to {self.end_datetime} ({self.reason})"


class TeacherAvailabilitySetting(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="availability_settings",
    )
    notice_lead_time_hours = models.PositiveSmallIntegerField(
        default=12,
        help_text="حداقل فاصله زمانی قبل از جلسه برای رزرو شدن به ساعت (پیش‌فرض ۱۲ ساعت)",
    )
    max_booking_ahead_days = models.PositiveSmallIntegerField(
        default=14,
        help_text="حداکثر بازه زمانی مجاز برای رزرو از قبل به روز (پیش‌فرض ۱۴ روز)",
    )
    default_session_duration_minutes = models.PositiveSmallIntegerField(
        default=45,
        help_text="مدت پیش‌فرض هر جلسه به دقیقه (۳۰، ۴۵، ۶۰ یا ۹۰)",
    )
    default_buffer_minutes = models.PositiveSmallIntegerField(
        default=15,
        help_text="فاصله استراحت پیش‌فرض بین دو جلسه به دقیقه (۰، ۱۰، ۱۵ یا ۳۰)",
    )
    auto_accept_bookings = models.BooleanField(
        default=True,
        help_text="تأیید خودکار رزروهای منطبق با زمان‌های باز",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Settings for {self.teacher.email} (Notice: {self.notice_lead_time_hours}h, Ahead: {self.max_booking_ahead_days}d)"

# ---------------------------------------------------------------------------
# Day 41: Marketplace Admin Moderation, Teacher Onboarding & Dispute Resolution
# ---------------------------------------------------------------------------

class DisputeReasonCategory(models.TextChoices):
    TEACHER_ABSENT = "teacher_absent", _("عدم حضور مدرس / غیبت")
    LEARNER_ABSENT = "learner_absent", _("عدم حضور زبان‌آموز")
    TECHNICAL_DIFFICULTIES = "technical_difficulties", _("مشکل فنی یا قطعی سیستم/اینترنت")
    POOR_QUALITY = "poor_quality", _("کیفیت نامطلوب جلسه / عدم تطابق با تخصص")
    UNPROFESSIONAL_BEHAVIOR = "unprofessional_behavior", _("رفتار نامناسب یا نقض قوانین")
    PAYMENT_DISAGREEMENT = "payment_disagreement", _("اختلاف مالی یا محاسباتی")
    OTHER = "other", _("سایر موارد")


class DisputeStatus(models.TextChoices):
    OPEN = "open", _("در انتظار بررسی")
    UNDER_REVIEW = "under_review", _("در حال بررسی کارشناس داوری")
    RESOLVED_FULL_REFUND = "resolved_full_refund", _("تایید بازگشت کامل وجه به زبان‌آموز")
    RESOLVED_PARTIAL_REFUND = "resolved_partial_refund", _("تایید بازگشت بخشی از وجه")
    RESOLVED_PAY_TEACHER = "resolved_pay_teacher", _("رد ادعا و واریز کامل به مدرس")
    DISMISSED = "dismissed", _("رد ادعا بدون تغییر مالی")


class BookingDispute(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking = models.OneToOneField(
        "marketplace.SessionBooking",
        on_delete=models.CASCADE,
        related_name="dispute",
        help_text="جلسه مورد اختلاف",
    )
    opened_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="opened_disputes",
        help_text="کاربر شاکی (زبان‌آموز یا مدرس)",
    )
    reason_category = models.CharField(
        max_length=32,
        choices=DisputeReasonCategory.choices,
        db_index=True,
        help_text="دسته‌بندی اصلی دلیل اختلاف",
    )
    description = models.TextField(
        help_text="توضیحات تفصیلی کاربر درباره مشکل جلسه (حداقل ۱۵ کاراکتر)",
    )
    evidence_notes = models.TextField(
        blank=True,
        default="",
        help_text="شواهد، لینک‌ها یا یادداشت‌های تکمیلی شاکی",
    )
    status = models.CharField(
        max_length=32,
        choices=DisputeStatus.choices,
        default=DisputeStatus.OPEN,
        db_index=True,
        help_text="وضعیت رسیدگی به اختلاف در پنل مدیریت",
    )
    refund_percentage = models.PositiveSmallIntegerField(
        default=0,
        help_text="درصد بازپرداخت به زبان‌آموز (۰ تا ۱۰۰)",
    )
    resolution_notes = models.TextField(
        blank=True,
        default="",
        help_text="توضیحات و دلایل رای صادره توسط تیم داوری ایندورا",
    )
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="resolved_disputes",
        help_text="کارشناس یا مدیر رسیدگی‌کننده به اختلاف",
    )
    resolved_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "-created_at"]),
            models.Index(fields=["opened_by", "-created_at"]),
        ]

    def __str__(self):
        return f"Dispute {self.id} for Booking {self.booking_id} ({self.get_status_display()})"


from marketplace.verification import (
    get_private_verification_storage,
    verification_id_card_upload_path,
    verification_video_upload_path,
)


class TeacherOnboardingStatus(models.TextChoices):
    PENDING = "pending", _("در انتظار بررسی کارشناس")
    IN_REVIEW = "in_review", _("در حال بررسی مراحل تأیید")
    APPROVED = "approved", _("تأیید شده ۳ مرحله‌ای / فعال")
    REJECTED = "rejected", _("رد درخواست")
    REVISION_REQUESTED = "revision_requested", _("نیازمند اصلاح یا بارگذاری مجدد")
    SUSPENDED = "suspended", _("تعلیق موقت")


class VerificationStageStatus(models.TextChoices):
    LOCKED = "locked", _("قفل شده")
    NOT_STARTED = "not_started", _("در انتظار ارسال مدرس")
    SUBMITTED = "submitted", _("ارسال شده / در صف بررسی")
    REVISION_REQUESTED = "revision_requested", _("نیازمند اصلاح")
    APPROVED = "approved", _("تأیید شده")
    REJECTED = "rejected", _("رد شده")


class TeacherOnboardingApplication(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="onboarding_application",
        help_text="کاربر مدرس متقاضی تدریس در بازارگاه",
    )
    status = models.CharField(
        max_length=32,
        choices=TeacherOnboardingStatus.choices,
        default=TeacherOnboardingStatus.PENDING,
        db_index=True,
    )

    # 3-Stage Verification State Machine
    # Stage 1: English Intro/Demo Video -> Stage 2: National ID -> Stage 3: Online Live Interview & Scope
    current_stage = models.PositiveSmallIntegerField(
        default=1,
        db_index=True,
        help_text="مرحله فعلی (۱: ویدیوی انگلیسی، ۲: کارت ملی، ۳: مصاحبه آنلاین، ۴: تکمیل و تأیید نهایی)",
    )
    stage_1_status = models.CharField(
        max_length=24,
        choices=VerificationStageStatus.choices,
        default=VerificationStageStatus.NOT_STARTED,
        db_index=True,
    )
    stage_2_status = models.CharField(
        max_length=24,
        choices=VerificationStageStatus.choices,
        default=VerificationStageStatus.LOCKED,
        db_index=True,
    )
    stage_3_status = models.CharField(
        max_length=24,
        choices=VerificationStageStatus.choices,
        default=VerificationStageStatus.LOCKED,
        db_index=True,
    )
    stage_1_feedback = models.TextField(blank=True, default="")
    stage_2_feedback = models.TextField(blank=True, default="")
    stage_3_feedback = models.TextField(blank=True, default="")
    stage_1_submitted_at = models.DateTimeField(null=True, blank=True)
    stage_1_reviewed_at = models.DateTimeField(null=True, blank=True)
    stage_2_submitted_at = models.DateTimeField(null=True, blank=True)
    stage_2_reviewed_at = models.DateTimeField(null=True, blank=True)
    stage_3_reviewed_at = models.DateTimeField(null=True, blank=True)

    # Stage 1: English Intro & Teaching Demo Video + Optional Credentials
    intro_video_file = models.FileField(
        upload_to=verification_video_upload_path,
        storage=get_private_verification_storage,
        blank=True,
        null=True,
        help_text="فایل ویدیوی انگلیسی مدرس (ذخیره در فضای خصوصی)",
    )
    sample_teaching_url = models.URLField(
        blank=True,
        default="",
        help_text="لینک اختیاری ویدیوی انگلیسی مدرس",
    )
    video_notes = models.TextField(
        blank=True,
        default="",
        help_text="توضیحات کوتاه مدرس درباره سوابق و ویدیوی ارسالی",
    )
    degree_document_url = models.URLField(
        blank=True,
        default="",
        help_text="لینک دانشنامه یا گواهی تحصیلی دانشگاهی (اختیاری)",
    )
    celta_tesol_document_url = models.URLField(
        blank=True,
        default="",
        help_text="لینک مدارک بین‌المللی تدریس (TTC، CELTA، TESOL، DELTA - اختیاری)",
    )

    # Stage 2: National ID Verification (unlocked after Stage 1 approval)
    national_id_number = models.CharField(
        max_length=20,
        blank=True,
        default="",
        help_text="شماره ملی مدرس جهت احراز هویت",
    )
    id_card_file = models.FileField(
        upload_to=verification_id_card_upload_path,
        storage=get_private_verification_storage,
        blank=True,
        null=True,
        help_text="تصویر کارت ملی مدرس (ذخیره در فضای کاملاً خصوصی)",
    )
    id_document_url = models.URLField(
        blank=True,
        default="",
        help_text="لینک تصویر کارت ملی یا شناسنامه (در صورت عدم آپلود مستقیم)",
    )

    # Stage 3: Online Live Interview & Approved Teaching Scope
    preferred_interview_slots = models.JSONField(
        default=list,
        blank=True,
        help_text="بازه‌های زمانی پیشنهادی مدرس برای مصاحبه آنلاین",
    )
    interview_scheduled_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="تاریخ و ساعت قطعی مصاحبه آنلاین",
    )
    interview_meeting_url = models.URLField(
        max_length=500,
        blank=True,
        default="",
        help_text="لینک اتاق مصاحبه آنلاین (Google Meet / Adobe Connect / لینک داخلی)",
    )
    interview_notes = models.TextField(
        blank=True,
        default="",
        help_text="ارزیابی و یادداشت ادمین از مصاحبه آنلاین",
    )
    approved_levels = models.JSONField(
        default=list,
        blank=True,
        help_text="سطوح CEFR تأییدشده توسط ادمین (A1, A2, B1, B2, C1, C2)",
    )
    approved_age_groups = models.JSONField(
        default=list,
        blank=True,
        help_text="رده‌های سنی تأییدشده توسط ادمین (kids, teens, adults)",
    )
    assigned_badges = models.JSONField(
        default=list,
        blank=True,
        help_text="نشان‌های رسمی اعطاشده توسط ادمین",
    )
    commission_rate_percent = models.PositiveSmallIntegerField(
        default=5,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="درصد کارمزد پلتفرم (پیش‌فرض ۵ درصد)",
    )

    # Cooldown, Notes, and Audit Trail
    reapply_available_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="تاریخ مجاز برای ارسال مجدد پس از رد شدن",
    )
    admin_notes = models.TextField(
        blank=True,
        default="",
        help_text="یادداشت‌های محرمانه کارشناس بررسی‌کننده",
    )
    rejection_reason = models.TextField(
        blank=True,
        default="",
        help_text="دلیل رد یا موارد نیازمند اصلاح ارسالی برای مدرس",
    )
    review_history = models.JSONField(
        default=list,
        blank=True,
        help_text="تاریخچه کامل تغییرات و بررسی مراحل توسط ادمین و مدرس",
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_teacher_applications",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "-created_at"]),
            models.Index(fields=["current_stage", "stage_1_status"]),
            models.Index(fields=["current_stage", "stage_2_status"]),
            models.Index(fields=["current_stage", "stage_3_status"]),
        ]

    def __str__(self):
        return f"Onboarding Application: {self.teacher.email} (Stage {self.current_stage} - {self.get_status_display()})"


class ScopeUpgradeStatus(models.TextChoices):
    PENDING = "pending", _("در انتظار بررسی")
    SCHEDULED = "scheduled", _("مصاحبه ارتقا زمان‌بندی شده")
    APPROVED = "approved", _("تأیید و اعمال شده")
    REJECTED = "rejected", _("رد شده")


class TeacherScopeUpgradeRequest(models.Model):
    """Allows a 3-stage verified teacher to request additional CEFR levels or age groups later."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        TeacherOnboardingApplication,
        on_delete=models.CASCADE,
        related_name="upgrade_requests",
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="scope_upgrade_requests",
    )
    requested_levels = models.JSONField(default=list, blank=True)
    requested_age_groups = models.JSONField(default=list, blank=True)
    reason = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=24,
        choices=ScopeUpgradeStatus.choices,
        default=ScopeUpgradeStatus.PENDING,
        db_index=True,
    )
    interview_scheduled_at = models.DateTimeField(null=True, blank=True)
    interview_meeting_url = models.URLField(max_length=500, blank=True, default="")
    admin_notes = models.TextField(blank=True, default="")
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_scope_upgrades",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Scope Upgrade ({self.teacher.email}): {self.requested_levels} / {self.requested_age_groups} [{self.status}]"


class PricingProductFamily(models.TextChoices):
    HIGH_SCHOOL = "high_school", _("پاس دبیرستان و امتحان نهایی")
    SELF_STUDY = "self_study", _("اشتراک خودخوان هوشمند (Plus)")
    IELTS = "ielts", _("اشتراک تخصصی آیلتس (IELTS Pro)")
    IELTS_PACK = "ielts_pack", _("پکیج اعتباری ماک آیلتس")
    IELTS_SERVICE = "ielts_service", _("سرویس تصحیح انسانی آیلتس")
    ALL_ACCESS = "all_access", _("بسته جامع VIP (All-Access)")
    B2B_SEAT = "b2b_seat", _("لایسنس گروهی مدارس و دبیران")
    TEACHER_SAAS = "teacher_saas", _("پنل حرفه‌ای مدرسین و آموزشگاه‌ها")


class PlatformPricingPlan(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        help_text="شناسه یکتای پلن (مانند plus_3m یا hs_grade12_1405)",
    )
    product_family = models.CharField(
        max_length=32,
        choices=PricingProductFamily.choices,
        default=PricingProductFamily.SELF_STUDY,
        db_index=True,
        help_text="دسته محصول در معماری ۴ موتوره درآمدزایی",
    )
    name_fa = models.CharField(
        max_length=120,
        help_text="نام فارسی پلن اشتراک",
    )
    name_en = models.CharField(
        max_length=120,
        help_text="نام انگلیسی پلن اشتراک",
    )
    duration_days = models.PositiveIntegerField(
        default=90,
        help_text="طول دوره اشتراک به روز",
    )
    fixed_expires_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="تاریخ انقضای ثابت برای پاس‌های فصلی (مانند پایان تیر ۱۴۰۶)",
    )
    price_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=Decimal("420000"),
        help_text="قیمت پایه محصول به تومان",
    )
    promo_price_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        null=True,
        blank=True,
        help_text="قیمت تخفیفی / پیش‌فروش موقت به تومان",
    )
    promo_ends_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="زمان پایان قیمت پیش‌فروش یا تخفیف",
    )
    entitlement_scopes = models.JSONField(
        default=list,
        blank=True,
        help_text="لیست اسکوپ‌های دسترسی اعطاشده پس از خرید (مثلاً ['hs:grade12', 'tamrin20:grade12'])",
    )
    credit_type = models.CharField(
        max_length=32,
        blank=True,
        default="",
        help_text="نوع اعتبار مصرفی در صورت پکیج اعتباری (مثلاً ielts_mock یا ielts_human_review)",
    )
    credits_granted = models.PositiveIntegerField(
        default=0,
        help_text="تعداد اعتبار اعطاشده پس از خرید پکیج اعتباری",
    )
    ai_daily_limit = models.PositiveIntegerField(
        default=0,
        help_text="سقف روزانه استفاده از ابزارهای هوشمند AI برای دارندگان این پلن",
    )
    badge_fa = models.CharField(
        max_length=80,
        blank=True,
        default="",
        help_text="نشان کوتاه تبلیغاتی کارت (مانند محبوب‌ترین، ۳۸٪ صرفه‌جویی، پیش‌فروش)",
    )
    sort_order = models.PositiveIntegerField(
        default=100,
        db_index=True,
        help_text="ترتیب نمایش در صفحه قیمت‌گذاری",
    )
    is_active = models.BooleanField(
        default=True,
        db_index=True,
        help_text="فعال بودن پلن جهت خرید",
    )
    is_featured = models.BooleanField(
        default=False,
        help_text="برگزیده بودن پلن در صفحات قیمت‌گذاری",
    )
    features_fa = models.JSONField(
        default=list,
        blank=True,
        help_text="لیست مزایا و ویژگی‌های پلن به فارسی",
    )
    note_fa = models.TextField(
        blank=True,
        default="قیمت از بخش مدیریت سیستم قابل تنظیم است.",
    )
    note_en = models.TextField(
        blank=True,
        default="Managed centrally through administrator configuration.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "price_toman"]

    @property
    def is_promo_active(self) -> bool:
        if self.promo_price_toman is None or self.promo_price_toman <= 0:
            return False
        if self.promo_price_toman >= self.price_toman:
            return False
        if self.promo_ends_at and timezone.now() > self.promo_ends_at:
            return False
        return True

    @property
    def effective_price_toman(self) -> Decimal:
        if self.is_promo_active and self.promo_price_toman is not None:
            return self.promo_price_toman
        return self.price_toman

    def __str__(self):
        return f"{self.name_fa} ({self.effective_price_toman} تومان / {self.duration_days} روز)"


class SubscriptionStatus(models.TextChoices):
    ACTIVE = "active", _("فعال")
    EXPIRED = "expired", _("منقضی شده")
    CANCELLED = "cancelled", _("لغو شده")


class UserSubscription(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="subscriptions",
    )
    plan = models.ForeignKey(
        "PlatformPricingPlan",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="subscriptions",
    )
    tier = models.CharField(max_length=64, default="premium", db_index=True)
    status = models.CharField(
        max_length=24,
        choices=SubscriptionStatus.choices,
        default=SubscriptionStatus.ACTIVE,
        db_index=True,
    )
    starts_at = models.DateTimeField(default=timezone.now, db_index=True)
    expires_at = models.DateTimeField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-expires_at"]
        indexes = [
            models.Index(fields=["user", "status", "expires_at"]),
        ]

    def __str__(self):
        return f"Subscription {self.tier} for {self.user_id} ({self.status}) until {self.expires_at}"

    def is_currently_active(self) -> bool:
        now = timezone.now()
        return self.status == SubscriptionStatus.ACTIVE and self.starts_at <= now <= self.expires_at


# ---------------------------------------------------------------------------
# Day 42: Payment Gateway, Wallet Balance & Escrow Settlement (MKT-008)
# ---------------------------------------------------------------------------

class UserWallet(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="wallet",
    )
    balance_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="موجودی کل کیف پول به تومان",
    )
    locked_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="مبلغ مسدود شده در حساب امانی برای جلسات آتی به تومان",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"Wallet for {self.user.email} ({self.balance_toman} Toman)"

    @property
    def available_balance_toman(self) -> Decimal:
        diff = self.balance_toman - self.locked_toman
        return diff if diff > 0 else Decimal("0")

    def has_sufficient_balance(self, amount: Decimal | int | float) -> bool:
        return self.available_balance_toman >= Decimal(str(amount))


class WalletTransactionType(models.TextChoices):
    DEPOSIT = "deposit", _("شارژ کیف پول")
    BOOKING_PAYMENT = "booking_payment", _("پرداخت هزینه رزرو جلسه")
    SUBSCRIPTION_PAYMENT = "subscription_payment", _("خرید اشتراک پرمیوم")
    ESCROW_HOLD = "escrow_hold", _("مسدودسازی امانی برای جلسه")
    ESCROW_RELEASE = "escrow_release", _("آزادسازی و واریز درآمد جلسه")
    REFUND = "refund", _("استرداد وجه به کیف پول")
    PAYOUT = "payout", _("برداشت و تسویه بانکی")
    COMMISSION_DEDUCTION = "commission_deduction", _("کسر کارمزد پلتفرم")


class WalletTransaction(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    wallet = models.ForeignKey(
        UserWallet,
        on_delete=models.CASCADE,
        related_name="transactions",
    )
    transaction_type = models.CharField(
        max_length=32,
        choices=WalletTransactionType.choices,
        db_index=True,
    )
    amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        help_text="مبلغ تراکنش به تومان",
    )
    balance_after_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        help_text="موجودی کیف پول پس از تراکنش",
    )
    tracking_code = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        help_text="کد پیگیری مالی یکتا",
    )
    reference_id = models.CharField(
        max_length=128,
        blank=True,
        default="",
        db_index=True,
        help_text="شناسه ارجاع خارجی (مانند کد رزرو یا شناسه تراکنش شاپرک)",
    )
    description = models.TextField(
        blank=True,
        default="",
        help_text="شرح فارسی تراکنش مالی",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"WalletTx {self.tracking_code} ({self.transaction_type}: {self.amount_toman} Toman)"


class PaymentGatewayProvider(models.TextChoices):
    ZARINPAL = "zarinpal", _("درگاه زرین‌پال / شاپرک")
    SANDBOX = "sandbox", _("درگاه شبیه‌ساز آزمایشی")
    WALLET = "wallet", _("کیف پول ایندورا")


class PaymentTransactionStatus(models.TextChoices):
    INITIATED = "initiated", _("ایجاد شده")
    PENDING = "pending", _("در انتظار پرداخت")
    PAID = "paid", _("پرداخت موفق")
    FAILED = "failed", _("ناموفق / انصراف")
    REFUNDED = "refunded", _("مسترد شده")


class PaymentOrderType(models.TextChoices):
    BOOKING_SESSION = "booking_session", _("رزرو جلسه آموزشی")
    SUBSCRIPTION_PLAN = "subscription_plan", _("اشتراک پرمیوم پلتفرم")
    PRODUCT_PASS = "product_pass", _("بسته فصلی / محصول یک‌بار پرداخت")
    CREDIT_PACK = "credit_pack", _("بسته اعتباری آزمون یا تصحیح")
    SESSION_PACKAGE = "session_package", _("بسته جلسات با مدرس")
    IELTS_HUMAN_REVIEW = "ielts_human_review", _("تصحیح انسانی رایتینگ/اسپیکینگ آیلتس")
    PUBLIC_CLASS_ENROLLMENT = "public_class_enrollment", _("ثبت‌نام دوره آنلاین عمومی")
    WALLET_TOPUP = "wallet_topup", _("شارژ کیف پول")


class PaymentTransaction(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payment_transactions",
    )
    order_type = models.CharField(
        max_length=32,
        choices=PaymentOrderType.choices,
        db_index=True,
    )
    booking = models.ForeignKey(
        "SessionBooking",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payment_transactions",
    )
    plan = models.ForeignKey(
        "PlatformPricingPlan",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payment_transactions",
    )
    subscription = models.ForeignKey(
        "UserSubscription",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payment_transactions",
    )
    session_package = models.ForeignKey(
        "LearnerSessionPackage",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payment_transactions",
    )
    human_review_order = models.ForeignKey(
        "IeltsHumanReviewOrder",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payment_transactions",
    )
    public_class_enrollment = models.ForeignKey(
        "teachers.PublicClassEnrollment",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payment_transactions",
    )
    gateway_provider = models.CharField(
        max_length=24,
        choices=PaymentGatewayProvider.choices,
        default=PaymentGatewayProvider.ZARINPAL,
    )
    amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        help_text="مبلغ تراکنش به تومان (واحد رسمی نمایش و سفارش پلتفرم)",
    )
    original_amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="مبلغ اصلی پیش از اعمال کد تخفیف به تومان",
    )
    discount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="مبلغ تخفیف اعمال‌شده از کد تخفیف یا دعوت به تومان",
    )
    voucher = models.ForeignKey(
        "PromoVoucher",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payment_transactions",
    )
    amount_rial = models.DecimalField(
        max_digits=14,
        decimal_places=0,
        help_text="مبلغ معادل به ریال جهت ارسال به درگاه شاپرک (amount_toman * 10)",
    )
    authority = models.CharField(
        max_length=128,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        help_text="کد شناسه پرداخت درگاه زرین‌پال",
    )
    ref_id = models.CharField(
        max_length=128,
        null=True,
        blank=True,
        db_index=True,
        help_text="شماره مرجع تراکنش شاپرک (RefID)",
    )
    card_pan = models.CharField(
        max_length=32,
        blank=True,
        default="",
        help_text="شماره کارت ماسک‌شده پرداخت‌کننده (مانند 603799******1234)",
    )
    status = models.CharField(
        max_length=24,
        choices=PaymentTransactionStatus.choices,
        default=PaymentTransactionStatus.INITIATED,
        db_index=True,
    )
    idempotency_key = models.CharField(
        max_length=128,
        null=True,
        blank=True,
        db_index=True,
        help_text="کلید یکتایی پرداخت جهت جلوگیری از تراکنش تکراری",
    )
    payload_hash = models.CharField(
        max_length=64,
        blank=True,
        default="",
        help_text="هش پارامترهای درخواست پرداخت جهت اعتبارسنجی تکرار کلید",
    )
    description = models.TextField(
        blank=True,
        default="",
        help_text="توضیحات سفارش و تراکنش",
    )
    gateway_callback_url = models.CharField(
        max_length=512,
        blank=True,
        default="",
    )
    is_sandbox = models.BooleanField(
        default=True,
        help_text="آیا تراکنش در محیط آزمایشی سندباکس انجام شده است",
    )
    subscription_days = models.PositiveIntegerField(null=True, blank=True, editable=False)
    verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "idempotency_key"],
                condition=models.Q(idempotency_key__isnull=False),
                name="unique_user_payment_idempotency",
            ),
        ]
        indexes = [
            models.Index(fields=["user", "status", "-created_at"]),
            models.Index(fields=["order_type", "status"]),
        ]

    def __str__(self):
        return f"Payment {self.id} ({self.amount_toman} Toman) - {self.status}"


class SubscriptionGrant(models.Model):
    payment = models.OneToOneField(PaymentTransaction, on_delete=models.CASCADE, related_name="subscription_grant")
    days = models.PositiveIntegerField()
    paid_at = models.DateTimeField()
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField(db_index=True)
    revoked_at = models.DateTimeField(null=True, blank=True)
    refund_reference = models.CharField(max_length=120, blank=True)


class EntitlementSourceType(models.TextChoices):
    PURCHASE = "purchase", _("خرید آنلاین")
    VOUCHER = "voucher", _("کد هدیه / فعال‌سازی")
    B2B_SEAT = "b2b_seat", _("لایسنس گروهی مدرسه / سازمان")
    ADMIN_GRANT = "admin_grant", _("اعطای مدیر سیستم")
    REFERRAL_REWARD = "referral_reward", _("پاداش دعوت دوستان")
    ACTIVE_CLASS_PERK = "active_class_perk", _("مزیت شاگرد کلاس آنلاین فعال")


class UserEntitlement(models.Model):
    """
    Unified, auditable, scope-based access grant replacing legacy binary is_premium checks.
    Every paid pass, subscription, B2B school seat, referral reward, and admin grant flows here.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="entitlements",
        db_index=True,
    )
    scope = models.CharField(
        max_length=64,
        db_index=True,
        help_text="شناسه دسترسی (مثلاً hs:grade12, tamrin20:grade12, self_study:all, ielts:pro, all_access)",
    )
    source_type = models.CharField(
        max_length=32,
        choices=EntitlementSourceType.choices,
        default=EntitlementSourceType.PURCHASE,
        db_index=True,
    )
    plan = models.ForeignKey(
        "PlatformPricingPlan",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="user_entitlements",
    )
    payment = models.ForeignKey(
        "PaymentTransaction",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="entitlements",
    )
    voucher = models.ForeignKey(
        "PromoVoucher",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="granted_entitlements",
    )
    ai_daily_limit = models.PositiveIntegerField(
        default=0,
        help_text="سقف روزانه AI اعطاشده از این دسترسی",
    )
    starts_at = models.DateTimeField(default=timezone.now, db_index=True)
    ends_at = models.DateTimeField(db_index=True)
    revoked_at = models.DateTimeField(null=True, blank=True, db_index=True)
    is_sandbox = models.BooleanField(default=False, db_index=True)
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-ends_at"]
        indexes = [
            models.Index(fields=["user", "scope", "ends_at"]),
            models.Index(fields=["user", "revoked_at", "ends_at"]),
        ]

    def __str__(self):
        return f"Entitlement({self.user_id}, {self.scope}, until={self.ends_at:%Y-%m-%d})"


class CreditType(models.TextChoices):
    IELTS_MOCK = "ielts_mock", _("اعتبار آزمون ماک کامل آیلتس")
    IELTS_HUMAN_REVIEW = "ielts_human_review", _("اعتبار تصحیح انسانی رایتینگ/اسپیکینگ آیلتس")


class UserCreditLedger(models.Model):
    """
    Append-only immutable credit ledger for consumable packs (IELTS Full Mocks, Human Reviews).
    Balance is always SUM(delta) for non-expired entries.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="credit_ledger_entries",
        db_index=True,
    )
    credit_type = models.CharField(
        max_length=32,
        choices=CreditType.choices,
        db_index=True,
    )
    delta = models.IntegerField(
        help_text="تغییر اعتبار (مثبت برای شارژ پکیج، منفی برای مصرف)",
    )
    reason = models.CharField(max_length=200, blank=True, default="")
    reference_id = models.CharField(max_length=128, blank=True, default="", db_index=True)
    idempotency_key = models.CharField(max_length=128, null=True, blank=True, db_index=True)
    payment = models.ForeignKey(
        "PaymentTransaction",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="credit_entries",
    )
    expires_at = models.DateTimeField(null=True, blank=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "credit_type", "idempotency_key"],
                condition=models.Q(idempotency_key__isnull=False),
                name="unique_user_credit_idempotency",
            ),
        ]
        indexes = [
            models.Index(fields=["user", "credit_type", "expires_at"]),
        ]

    def __str__(self):
        return f"CreditLedger({self.user_id}, {self.credit_type}: {self.delta:+d})"


class VoucherBatchType(models.TextChoices):
    B2B_SEAT = "b2b_seat", _("لایسنس گروهی مدرسه / آموزشگاه")
    PROMO_COUPON = "promo_coupon", _("کمپین کد تخفیف")
    GIFT = "gift", _("کد هدیه / بورسیه")


class VoucherBatch(models.Model):
    """Groups bulk-generated B2B school seat codes or promotional voucher campaigns."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=160)
    organization_name = models.CharField(max_length=160, blank=True, default="")
    batch_type = models.CharField(
        max_length=24,
        choices=VoucherBatchType.choices,
        default=VoucherBatchType.B2B_SEAT,
        db_index=True,
    )
    plan = models.ForeignKey(
        "PlatformPricingPlan",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="voucher_batches",
    )
    grant_scopes = models.JSONField(default=list, blank=True)
    grant_duration_days = models.PositiveIntegerField(default=0)
    grant_fixed_expires_at = models.DateTimeField(null=True, blank=True)
    discount_percent = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    discount_amount_toman = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    total_codes = models.PositiveIntegerField(default=1)
    expires_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="created_voucher_batches",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"VoucherBatch({self.name} | {self.total_codes} codes)"


class VoucherKind(models.TextChoices):
    DISCOUNT_COUPON = "discount_coupon", _("کد تخفیف پرداخت")
    ENTITLEMENT_CODE = "entitlement_code", _("کد فعال‌سازی لایسنس / پاس")
    REFERRAL_CODE = "referral_code", _("کد دعوت دوستان")


class PromoVoucher(models.Model):
    """Unified coupon, B2B seat activation code, and user referral code."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    batch = models.ForeignKey(
        "VoucherBatch",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="vouchers",
    )
    code = models.CharField(max_length=40, unique=True, db_index=True)
    voucher_kind = models.CharField(
        max_length=24,
        choices=VoucherKind.choices,
        default=VoucherKind.DISCOUNT_COUPON,
        db_index=True,
    )
    plan = models.ForeignKey(
        "PlatformPricingPlan",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="vouchers",
        help_text="در صورت محدود بودن کد به یک پلن خاص",
    )
    applicable_families = models.JSONField(
        default=list,
        blank=True,
        help_text="لیست دسته‌های محصول مجاز (خالی یعنی تمام محصولات)",
    )
    grant_scopes = models.JSONField(default=list, blank=True)
    grant_duration_days = models.PositiveIntegerField(default=0)
    grant_fixed_expires_at = models.DateTimeField(null=True, blank=True)
    discount_percent = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    discount_amount_toman = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    max_discount_toman = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    max_uses = models.PositiveIntegerField(default=1)
    used_count = models.PositiveIntegerField(default=0)
    owner_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="referral_vouchers",
    )
    is_active = models.BooleanField(default=True, db_index=True)
    expires_at = models.DateTimeField(null=True, blank=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if self.code:
            self.code = self.code.strip().upper()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Voucher({self.code} | {self.voucher_kind} | {self.used_count}/{self.max_uses})"


class VoucherRedemption(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    voucher = models.ForeignKey(
        "PromoVoucher",
        on_delete=models.CASCADE,
        related_name="redemptions",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="voucher_redemptions",
    )
    payment = models.ForeignKey(
        "PaymentTransaction",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="voucher_redemptions",
    )
    discount_toman = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    redeemed_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-redeemed_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["voucher", "user"],
                name="unique_voucher_redemption_per_user",
            ),
        ]

    def __str__(self):
        return f"Redemption({self.voucher.code} by {self.user_id})"


class EscrowStatus(models.TextChoices):
    HELD = "held", _("نگهداری امن در حساب امانی")
    RELEASED_TO_TEACHER = "released_to_teacher", _("تسویه با مدرس")
    REFUNDED_TO_LEARNER = "refunded_to_learner", _("استرداد کامل به زبان‌آموز")
    PARTIALLY_SETTLED = "partially_settled", _("تسویه توافقی درصدی")


class BookingEscrow(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking = models.OneToOneField(
        "SessionBooking",
        on_delete=models.CASCADE,
        related_name="escrow",
        help_text="جلسه رزرو شده متصل به این حساب امانی",
    )
    total_amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        help_text="کل مبلغ پرداختی زبان‌آموز به تومان",
    )
    platform_commission_rate = models.DecimalField(
        max_digits=5,
        decimal_places=4,
        default=Decimal("0.0500"),
        help_text="نرخ کارمزد قفل‌شده پلتفرم در لحظه پرداخت (پیش‌فرض ۰.۰۵ یعنی ۵ درصد)",
    )
    platform_commission_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="سهم ناخالص پلتفرم ایندورا از جلسه",
    )
    teacher_net_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="سهم خالص حق‌التدریس مدرس",
    )
    commission_source = models.CharField(
        max_length=40,
        blank=True,
        default="platform_default",
        db_index=True,
        help_text="منبع محاسبه نرخ کارمزد (first_session_waiver, teacher_override, product_rule, general_rule, platform_default)",
    )
    commission_rule_id_snapshot = models.UUIDField(
        null=True,
        blank=True,
        help_text="شناسه قانون کارمزد یا نرخ اختصاصی اعمال‌شده در لحظه پرداخت",
    )
    is_first_session_waiver = models.BooleanField(
        default=False,
        db_index=True,
        help_text="آیا معافیت ۰٪ اولین جلسه زوج معلم-زبان‌آموز روی این جلسه اعمال شده است",
    )
    split_payment_metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text="متادیتای آماده‌سازی تسهیم خودکار درگاه (شبا تأییدشده معلم، سهم پلتفرم، سهم مدرس، درگاه)",
    )
    status = models.CharField(
        max_length=32,
        choices=EscrowStatus.choices,
        default=EscrowStatus.HELD,
        db_index=True,
    )
    refund_amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="مبلغ مسترد شده به زبان‌آموز در صورت لغو یا داوری",
    )
    settlement_notes = models.TextField(
        blank=True,
        default="",
        help_text="یادداشت‌های مالی تسویه یا استرداد حساب امانی",
    )
    funded_at = models.DateTimeField(auto_now_add=True)
    settled_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-funded_at"]

    def __str__(self):
        return f"Escrow {self.id} for Booking {self.booking_id} [{self.status}]"


class TeacherPayoutStatus(models.TextChoices):
    PENDING = "pending", _("در انتظار بررسی")
    APPROVED = "approved", _("تایید شده / در نوبت حواله پایا")
    PAID = "paid", _("واریز شد")
    REJECTED = "rejected", _("رد شده")


class TeacherPayoutRequest(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payout_requests",
    )
    amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        help_text="مبلغ درخواستی جهت تسویه و واریز به تومان",
    )
    bank_shaba_number = models.CharField(
        max_length=32,
        help_text="شماره شبا حساب بانکی مدرس با پیشوند IR (۲۶ کاراکتر)",
    )
    bank_name = models.CharField(
        max_length=64,
        blank=True,
        default="",
        help_text="نام بانک عامل",
    )
    account_holder_name = models.CharField(
        max_length=128,
        blank=True,
        default="",
        help_text="نام صاحب حساب بانکی منطبق با کارت ملی",
    )
    status = models.CharField(
        max_length=24,
        choices=TeacherPayoutStatus.choices,
        default=TeacherPayoutStatus.PENDING,
        db_index=True,
    )
    admin_notes = models.TextField(
        blank=True,
        default="",
        help_text="یادداشت کارشناس مالی یا شماره پیگیری پایا",
    )
    rejection_reason = models.TextField(
        blank=True,
        default="",
        help_text="دلیل رد درخواست واریز (مانند عدم تطابق شبا)",
    )
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="approved_payouts",
        help_text="مدیر تاییدکننده مرحله اول تسویه",
    )
    approved_at = models.DateTimeField(null=True, blank=True, help_text="زمان تایید مرحله اول")
    processed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="processed_payouts",
    )
    processed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Payout {self.id} for {self.teacher.email} ({self.amount_toman} Toman) [{self.status}]"



class IdempotencyRecord(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="idempotency_records",
    )
    operation = models.CharField(max_length=64, db_index=True)
    idempotency_key = models.CharField(max_length=128, db_index=True)
    payload_hash = models.CharField(max_length=64)
    response_data = models.JSONField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "operation", "idempotency_key"],
                name="unique_user_operation_idempotency",
            ),
        ]
        indexes = [
            models.Index(fields=["user", "operation", "idempotency_key"]),
        ]

    def __str__(self):
        return f"Idempotency {self.operation}:{self.idempotency_key} for {self.user_id}"


class HumanReviewSkill(models.TextChoices):
    WRITING_TASK1 = "writing_task1", _("رایتینگ تسک ۱ آیلتس")
    WRITING_TASK2 = "writing_task2", _("رایتینگ تسک ۲ آیلتس")
    SPEAKING = "speaking", _("اسپیکینگ آیلتس")


class HumanReviewStatus(models.TextChoices):
    PENDING_PAYMENT = "pending_payment", _("در انتظار پرداخت")
    QUEUED = "queued", _("در صف تصحیح ممتحن")
    IN_REVIEW = "in_review", _("در حال تصحیح")
    COMPLETED = "completed", _("تصحیح‌شده و تحویل‌داده‌شده")
    CANCELLED = "cancelled", _("لغو شده")
    REFUNDED = "refunded", _("مسترد شده")


class IeltsHumanReviewOrder(models.Model):
    """
    Human examiner evaluation order for IELTS Writing or Speaking (190,000 Toman).
    Gated behind ENDOORA_IELTS_HUMAN_REVIEW_ENABLED feature flag + weekly capacity cap.
    Revenue split on completion: 65% examiner / 35% platform.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    learner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ielts_human_review_orders",
    )
    examiner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="assigned_ielts_human_reviews",
    )
    skill = models.CharField(
        max_length=24,
        choices=HumanReviewSkill.choices,
        default=HumanReviewSkill.WRITING_TASK2,
        db_index=True,
    )
    prompt_text = models.TextField(blank=True, default="")
    submission_text = models.TextField(blank=True, default="")
    audio_url = models.CharField(max_length=500, blank=True, default="")
    status = models.CharField(
        max_length=24,
        choices=HumanReviewStatus.choices,
        default=HumanReviewStatus.PENDING_PAYMENT,
        db_index=True,
    )
    price_toman = models.DecimalField(max_digits=12, decimal_places=0, default=190000)
    examiner_share_percent = models.PositiveSmallIntegerField(default=65)
    platform_share_percent = models.PositiveSmallIntegerField(default=35)
    examiner_net_toman = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    platform_commission_toman = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    week_key = models.CharField(
        max_length=16,
        db_index=True,
        help_text="کلید هفته ISO برای کنترل سقف ظرفیت هفتگی (مثلاً 2026-W52)",
    )
    payment = models.ForeignKey(
        "PaymentTransaction",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="ielts_human_review_orders",
    )
    band_score = models.DecimalField(max_digits=3, decimal_places=1, null=True, blank=True)
    rubric_scores = models.JSONField(default=dict, blank=True)
    feedback_fa = models.TextField(blank=True, default="")
    submitted_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-submitted_at"]
        indexes = [
            models.Index(fields=["week_key", "status"]),
            models.Index(fields=["learner", "status"]),
        ]

    def __str__(self):
        return f"HumanReview {self.id} ({self.skill}) [{self.status}]"
