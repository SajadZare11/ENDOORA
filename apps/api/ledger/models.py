import uuid
from decimal import Decimal
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _


class CommissionProductType(models.TextChoices):
    SESSION_1ON1 = "session_1on1", _("جلسه خصوصی ۱ به ۱")
    GROUP_CLASS = "group_class", _("کلاس گروهی")
    TRIAL_SESSION = "trial_session", _("جلسه آزمایشی / ارزیابی")
    IELTS_MOCK = "ielts_mock", _("شبیه‌ساز و ماک آیلتس")
    HUMAN_REVIEW = "human_review", _("تصحیح انسانی رایتینگ/اسپیکینگ آیلتس")
    COURSE_PACKAGE = "course_package", _("بسته آموزشی / دوره")
    GENERAL = "general", _("عمومی مارکت‌پلیس")


class CommissionRule(models.Model):
    """
    Commission rules per product category with effective date ranges and priority.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(
        max_length=128,
        help_text="نام یا عنوان تعرفه کارمزد (مانند: کارمزد استاندارد جلسات خصوصی)",
    )
    product_type = models.CharField(
        max_length=32,
        choices=CommissionProductType.choices,
        default=CommissionProductType.GENERAL,
        db_index=True,
        help_text="نوع محصول یا خدمت آموزشی مشمول این کارمزد",
    )
    rate_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("5.00"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("100.00"))],
        help_text="درصد کارمزد پلتفرم (مثلاً ۵.۰۰ یعنی ۵ درصد)",
    )
    fixed_fee_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="کارمزد ثابت به تومان در صورت وجود",
    )
    effective_from = models.DateTimeField(
        default=timezone.now,
        db_index=True,
        help_text="تاریخ و زمان آغاز اعتبار این تعرفه",
    )
    effective_to = models.DateTimeField(
        null=True,
        blank=True,
        db_index=True,
        help_text="تاریخ و زمان پایان اعتبار تعرفه (در صورت نامحدود بودن خالی بگذارید)",
    )
    priority = models.PositiveSmallIntegerField(
        default=1,
        help_text="اولویت اعمال در صورت همپوشانی (عدد بزرگ‌تر اولویت دارد)",
    )
    is_active = models.BooleanField(
        default=True,
        db_index=True,
        help_text="فعال یا غیرفعال بودن این قانون",
    )
    description = models.TextField(
        blank=True,
        default="",
        help_text="توضیحات و مصوبه مالی مرتبط",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-priority", "-effective_from"]
        indexes = [
            models.Index(fields=["product_type", "is_active", "effective_from"]),
        ]

    def __str__(self):
        return f"CommissionRule: {self.name} ({self.get_product_type_display()} - {self.rate_percentage}%)"

    def is_currently_effective(self) -> bool:
        now = timezone.now()
        if not self.is_active:
            return False
        if self.effective_from > now:
            return False
        if self.effective_to and self.effective_to < now:
            return False
        return True


class LedgerEntryType(models.TextChoices):
    EARNING_PENDING = "earning_pending", _("درآمد معلق در دوره رسیدگی به شکایات")
    EARNING_AVAILABLE = "earning_available", _("درآمد قطعی و قابل تسویه")
    PAYOUT_REQUESTED = "payout_requested", _("مسدودسازی بابت درخواست تسویه بانکی")
    PAYOUT_COMPLETED = "payout_completed", _("تسویه موفق و واریز حواله پایا")
    PAYOUT_REJECTED = "payout_rejected", _("استرداد به موجودی به دلیل رد درخواست تسویه")
    REFUND_REVERSAL = "refund_reversal", _("برگشت و کسر درآمد به دلیل استرداد جلسه")
    COMMISSION_REVERSAL = "commission_reversal", _("برگشت کارمزد پلتفرم بابت استرداد")
    ADJUSTMENT = "adjustment", _("تعدیل حسابداری با تایید مدیر ارشد مالی")


class TeacherPayableLedgerEntry(models.Model):
    """
    Append-only immutable double-entry payable ledger for marketplace teachers.
    Balances are strictly computed from ledger entries and never modified in place.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="payable_ledger_entries",
        db_index=True,
    )
    entry_type = models.CharField(
        max_length=32,
        choices=LedgerEntryType.choices,
        db_index=True,
    )
    amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        help_text="مبلغ ردیف دفتر کل به تومان (مثبت: بستانکاری معلم، منفی: بدهکاری/برداشت)",
    )
    booking = models.ForeignKey(
        "marketplace.SessionBooking",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payable_ledger_entries",
    )
    payout_request = models.ForeignKey(
        "marketplace.TeacherPayoutRequest",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="payable_ledger_entries",
    )
    commission_rule = models.ForeignKey(
        CommissionRule,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="applied_entries",
    )
    gross_amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="کل بهای ناخالص جلسه یا تراکنش پایه",
    )
    commission_amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="سهم کارمزد پلتفرم ایندورا از این تراکنش",
    )
    net_amount_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="سهم خالص معلم",
    )
    dispute_window_ends_at = models.DateTimeField(
        null=True,
        blank=True,
        db_index=True,
        help_text="زمان خاتمه بازه رسیدگی به شکایات که پس از آن وجه قابل تسویه می‌شود",
    )
    is_matured = models.BooleanField(
        default=False,
        db_index=True,
        help_text="آیا موعد بازبینی سپری شده و وجه در موجودی قطعی قرار دارد",
    )
    reference_code = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        help_text="شناسه سند مالی دفتر کل (مانند LED-2026-ABC123)",
    )
    description = models.TextField(
        blank=True,
        default="",
        help_text="شرح تراکنش دفتر کل (بدون ذخیره اطلاعات محرمانه بانکی)",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["teacher", "entry_type", "created_at"]),
            models.Index(fields=["teacher", "is_matured", "dispute_window_ends_at"]),
        ]

    def __str__(self):
        return f"LedgerEntry {self.reference_code} | {self.teacher.email} | {self.entry_type}: {self.amount_toman} Toman"


class TeacherTaxIdentity(models.Model):
    """
    Compliance and tax identification placeholders for marketplace educators.
    Stores masked public views and secure verification hashes.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="tax_identity",
    )
    national_id_masked = models.CharField(
        max_length=32,
        blank=True,
        default="",
        help_text="کد ملی ماسک‌شده جهت نمایش امن (مانند ۰۰۱****۳۴۵)",
    )
    national_id_hash = models.CharField(
        max_length=64,
        blank=True,
        default="",
        db_index=True,
        help_text="هش یک‌طرفه امن کد ملی جهت جلوگیری از حساب‌های تکراری",
    )
    tax_file_number = models.CharField(
        max_length=64,
        blank=True,
        default="",
        help_text="شماره پرونده یا شناسه یکتای پرونده مالیاتی سامانه مودیان",
    )
    is_tax_exempt = models.BooleanField(
        default=False,
        help_text="مشمول معافیت مالیاتی بند ل ماده ۱۳۹ یا ماده ۹۵ ق.م.م",
    )
    withholding_tax_rate = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("30.00"))],
        help_text="نرخ مالیات تکلیفی قانونی در صورت شمول",
    )
    bank_shaba_number = models.CharField(
        max_length=32,
        blank=True,
        default="",
        help_text="شماره شبا با پیشوند IR",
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
        help_text="نام و نام خانوادگی منطبق با حساب بانکی",
    )
    is_verified = models.BooleanField(
        default=False,
        db_index=True,
        help_text="تأیید تطابق کد ملی و شبا بانکی توسط واحد مالی",
    )
    verified_at = models.DateTimeField(null=True, blank=True)
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="verified_tax_identities",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"TaxIdentity for {self.teacher.email} ({'Verified' if self.is_verified else 'Unverified'})"


class PayoutAuditAction(models.TextChoices):
    SUBMITTED = "submitted", _("ثبت درخواست تسویه توسط مدرس")
    REVIEWED = "reviewed", _("بررسی کارشناسی و مدارک مالی")
    APPROVED = "approved", _("تأیید مرحله اول (کنترل داخلی)")
    DUAL_SIGNOFF = "dual_signoff", _("امضای دوم تایید پرداخت (مدیر ارشد مالی)")
    PAID = "paid", _("ثبت حواله بانکی پایا / ساتنا و تسویه قطعی")
    REJECTED = "rejected", _("رد درخواست تسویه با ذکر دلیل")


class PayoutAuditLog(models.Model):
    """
    Dual-control audit log for financial payout reviews and bank-transfer disbursements.
    Guarantees non-repudiation and four-eyes review compliance.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    payout_request = models.ForeignKey(
        "marketplace.TeacherPayoutRequest",
        on_delete=models.CASCADE,
        related_name="ledger_audit_logs",
    )
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="payout_audit_actions",
    )
    action = models.CharField(
        max_length=32,
        choices=PayoutAuditAction.choices,
        db_index=True,
    )
    bank_transfer_reference = models.CharField(
        max_length=128,
        blank=True,
        default="",
        help_text="شناسه یا شماره پیگیری حواله پایا / ساتنا / شاپرک",
    )
    transfer_date = models.DateField(
        null=True,
        blank=True,
        help_text="تاریخ رسمی اجرای حواله بانکی",
    )
    notes = models.TextField(
        blank=True,
        default="",
        help_text="توضیحات و مستندات کنترل داخلی (بدون شماره کارت یا اسرار بانکی)",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"AuditLog {self.action} on {self.payout_request_id} by {self.performed_by.email}"


class PlatformCommissionConfig(models.Model):
    """
    Singleton platform-wide commission & settlement configuration controlled from Admin panel.
    """
    singleton_key = models.CharField(max_length=32, unique=True, default="default", editable=False)
    default_commission_rate_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("20.00"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("100.00"))],
        help_text="درصد کارمزد پیش‌فرض پلتفرم در صورت غیرفعال بودن حالت پلکانی (پیش‌فرض ۲۰٪)",
    )
    tiered_commission_enabled = models.BooleanField(
        default=True,
        help_text="فعال‌سازی کارمزد پلکانی معکوس (۲۰٪ ← ۱۵٪ ← ۱۰٪ برای شاگرد پلتفرم و ۳٪ برای شاگرد دعوت‌شده توسط مدرس)",
    )
    tier1_rate_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("20.00"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("100.00"))],
        help_text="کارمزد جلسه ۱ و ۲ برای شاگرد جذب‌شده توسط پلتفرم (پیش‌فرض ۲۰٪)",
    )
    tier2_rate_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("15.00"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("100.00"))],
        help_text="کارمزد جلسه ۳ تا ۸ برای شاگرد جذب‌شده توسط پلتفرم (پیش‌فرض ۱۵٪)",
    )
    tier3_rate_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("10.00"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("100.00"))],
        help_text="کارمزد جلسه ۹ به بعد برای شاگرد جذب‌شده توسط پلتفرم (پیش‌فرض ۱۰٪)",
    )
    teacher_invite_rate_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("3.00"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("100.00"))],
        help_text="کارمزد ثابت برای شاگردان دعوت‌شده از طریق لینک اختصاصی مدرس (پیش‌فرض ۳٪)",
    )
    first_session_waiver_enabled = models.BooleanField(
        default=False,
        help_text="معافیت ۰٪ کارمزد برای اولین جلسه هر زوج یکتای (معلم، زبان‌آموز) — پیش‌فرض غیرفعال",
    )
    max_teacher_cancel_waiver_releases = models.PositiveSmallIntegerField(
        default=1,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
        help_text="حداکثر تعداد دفعات بازگردانی سهمیه ۰٪ در صورت لغو جلسه توسط معلم (ضد تبانی)",
    )
    dispute_window_hours = models.PositiveSmallIntegerField(
        default=24,
        validators=[MinValueValidator(0), MaxValueValidator(72)],
        help_text="بازه انتظار رسیدگی به اعتراض پس از اتمام کلاس (۰ تا ۷۲ ساعت)",
    )
    minimum_payout_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=Decimal("50000"),
        validators=[MinValueValidator(0)],
        help_text="حداقل مبلغ قابل برداشت برای ثبت درخواست تسویه شبا (تومان)",
    )
    split_payment_enabled = models.BooleanField(
        default=False,
        help_text="فعال‌سازی حالت تسهیم خودکار درگاه پرداخت (Split Payment)",
    )
    split_payment_provider = models.CharField(
        max_length=32,
        default="zarinpal",
        choices=[
            ("zarinpal", "زرین‌پال (تسهیم)"),
            ("zibal", "زیبال (تسهیم)"),
            ("vandar", "وندار (تسهیم)"),
            ("manual_paya", "تسویه دستی پایا / شبا"),
        ],
        help_text="سرویس‌دهنده تسهیم خودکار جهت اتصال آتی",
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="updated_commission_configs",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("تنظیمات کمیسیون پلتفرم")
        verbose_name_plural = _("تنظیمات کمیسیون پلتفرم")

    @classmethod
    def get_solo(cls) -> "PlatformCommissionConfig":
        obj, _ = cls.objects.get_or_create(
            singleton_key="default",
            defaults={
                "default_commission_rate_percent": Decimal("20.00"),
                "tiered_commission_enabled": True,
                "tier1_rate_percent": Decimal("20.00"),
                "tier2_rate_percent": Decimal("15.00"),
                "tier3_rate_percent": Decimal("10.00"),
                "teacher_invite_rate_percent": Decimal("3.00"),
                "first_session_waiver_enabled": False,
                "max_teacher_cancel_waiver_releases": 1,
                "dispute_window_hours": 24,
                "minimum_payout_toman": Decimal("50000"),
                "split_payment_enabled": False,
                "split_payment_provider": "zarinpal",
            },
        )
        return obj

    def __str__(self):
        return f"PlatformCommissionConfig ({self.default_commission_rate_percent}% | Waiver={'ON' if self.first_session_waiver_enabled else 'OFF'})"


class TeacherCommissionOverride(models.Model):
    """
    Per-teacher custom commission override (takes precedence over product/general rules,
    below 0% first-session waiver if enabled).
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="commission_overrides",
        db_index=True,
    )
    rate_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("100.00"))],
        help_text="درصد کارمزد اختصاصی این مدرس (مثلاً ۳.۰۰ یا ۰.۰۰)",
    )
    fixed_fee_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="کارمزد ثابت اختیاری به تومان",
    )
    effective_from = models.DateTimeField(default=timezone.now, db_index=True)
    effective_to = models.DateTimeField(null=True, blank=True, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    reason = models.TextField(blank=True, default="", help_text="دلیل اعمال نرخ اختصاصی برای این مدرس")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="created_teacher_commission_overrides",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["teacher", "is_active", "effective_from"]),
        ]

    def __str__(self):
        return f"TeacherOverride {self.teacher.email}: {self.rate_percentage}%"


class FirstSessionWaiverStatus(models.TextChoices):
    ACTIVE = "active", _("رزرو فعال (در حال انتظار برگزاری)")
    CONSUMED = "consumed", _("مصرف شده (قطعی)")
    RELEASED_BY_TEACHER_CANCEL = "released_by_teacher_cancel", _("آزادشده به دلیل لغو توسط معلم")


class FirstSessionCommissionWaiver(models.Model):
    """
    Anti-abuse ledger ensuring 0% commission is granted AT MOST ONCE per unique (teacher, learner) pair.
    Protected by a partial unique constraint on active/consumed statuses.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="first_session_waivers_as_teacher",
        db_index=True,
    )
    learner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="first_session_waivers_as_learner",
        db_index=True,
    )
    booking = models.ForeignKey(
        "marketplace.SessionBooking",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="first_session_waivers",
    )
    status = models.CharField(
        max_length=32,
        choices=FirstSessionWaiverStatus.choices,
        default=FirstSessionWaiverStatus.ACTIVE,
        db_index=True,
    )
    waived_commission_toman = models.DecimalField(
        max_digits=12,
        decimal_places=0,
        default=0,
        help_text="مبلغ کارمزدی که بابت معافیت جلسه اول بخشیده شده است (جهت گزارش مالی)",
    )
    notes = models.TextField(blank=True, default="")
    consumed_at = models.DateTimeField(null=True, blank=True)
    released_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["teacher", "learner"],
                condition=models.Q(status__in=["active", "consumed"]),
                name="unique_active_or_consumed_first_session_waiver",
            ),
        ]
        indexes = [
            models.Index(fields=["teacher", "learner", "status"]),
        ]

    def __str__(self):
        return f"FirstSessionWaiver ({self.teacher_id} <-> {self.learner_id}) [{self.status}]"


class CommissionAuditLog(models.Model):
    """
    Immutable audit log for all admin changes to platform commission settings,
    product rules, and per-teacher commission overrides.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="commission_audit_logs",
    )
    target_type = models.CharField(
        max_length=32,
        db_index=True,
        choices=[
            ("platform_config", "تنظیمات سراسری کمیسیون"),
            ("commission_rule", "قانون کارمزد نوع کلاس"),
            ("teacher_override", "نرخ اختصاصی مدرس"),
        ],
    )
    target_id = models.CharField(max_length=64, blank=True, default="")
    action = models.CharField(
        max_length=32,
        db_index=True,
        choices=[
            ("created", "ایجاد"),
            ("updated", "ویرایش"),
            ("quick_adjusted", "تغییر سریع نرخ"),
            ("toggled", "تغییر وضعیت فعال/غیرفعال"),
            ("deleted", "حذف"),
        ],
    )
    previous_value = models.JSONField(default=dict, blank=True)
    new_value = models.JSONField(default=dict, blank=True)
    reason = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"CommissionAuditLog {self.target_type}:{self.action} at {self.created_at}"


class AcquisitionChannel(models.TextChoices):
    PLATFORM_LEAD = "platform_lead", _("جذب‌شده توسط پلتفرم ایندورا")
    TEACHER_INVITE = "teacher_invite", _("دعوت‌شده با لینک اختصاصی مدرس")


class TeacherInviteCode(models.Model):
    """
    Unique permanent referral/invite code per teacher.
    Learners who register or first connect with the teacher through this code
    are permanently locked to the 3% teacher_invite commission tier.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="teacher_invite_code",
    )
    code = models.CharField(
        max_length=24,
        unique=True,
        db_index=True,
        help_text="کد دعوت اختصاصی مدرس (مثلاً TCH-A1B2C3)",
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _("کد دعوت مدرس")
        verbose_name_plural = _("کدهای دعوت مدرسان")

    def __str__(self):
        return f"{self.code} ({self.teacher_id})"


class TeacherLearnerAttribution(models.Model):
    """
    Immutable first-touch attribution lock for every unique (teacher, learner) pair.
    Prevents commission gaming: once locked as platform_lead (e.g. via browse/request/booking),
    it can NEVER be downgraded to teacher_invite.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="learner_attributions_as_teacher",
        db_index=True,
    )
    learner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="teacher_attributions_as_learner",
        db_index=True,
    )
    channel = models.CharField(
        max_length=24,
        choices=AcquisitionChannel.choices,
        default=AcquisitionChannel.PLATFORM_LEAD,
        db_index=True,
    )
    invite_code_used = models.CharField(
        max_length=24,
        blank=True,
        default="",
        help_text="کد دعوتی که باعث ثبت این اتصال شده است (در صورت وجود)",
    )
    locked_at = models.DateTimeField(auto_now_add=True, db_index=True)
    notes = models.TextField(blank=True, default="")

    class Meta:
        verbose_name = _("منبع جذب زوج مدرس-شاگرد")
        verbose_name_plural = _("منابع جذب زوج‌های مدرس-شاگرد")
        constraints = [
            models.UniqueConstraint(
                fields=["teacher", "learner"],
                name="unique_teacher_learner_attribution",
            ),
        ]
        indexes = [
            models.Index(fields=["teacher", "channel"]),
            models.Index(fields=["learner", "channel"]),
        ]

    def __str__(self):
        return f"Attribution ({self.teacher_id} <-> {self.learner_id}) [{self.channel}]"
