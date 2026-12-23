import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _


class CurriculumTrack(models.TextChoices):
    ADULT_GENERAL = "adult_general", _("دوره‌های عمومی بزرگسالان")
    YOUNG_LEARNERS = "young_learners", _("کودک و نوجوان")
    EXAM_PREP_IELTS = "exam_prep_ielts", _("آمادگی آزمون آیلتس (IELTS)")
    EXAM_PREP_TOEFL = "exam_prep_toefl", _("آمادگی آزمون تافل (TOEFL)")
    EXAM_PREP_ADVANCED = "exam_prep_advanced", _("آزمون‌های پیشرفته کمبریج (CAE)")


class ClassFormat(models.TextChoices):
    SOLO = "solo", _("انفرادی (۱ به ۱)")
    GROUP = "group", _("گروهی (تا ۴ نفر)")


class ClassroomProvider(models.TextChoices):
    LIVEKIT = "livekit", _("استودیوی زنده داخلی (LiveKit)")
    BIGBLUEBUTTON = "bigbluebutton", _("بیگ‌بلوباتن اختصاصی (BigBlueButton)")


class EnrollmentRequestStatus(models.TextChoices):
    PENDING = "pending", _("در انتظار پذیرش مدرس")
    CLAIMED = "claimed", _("پذیرفته شده توسط مدرس")
    MATCHED = "matched", _("تشکیل شده در کلاس")
    CANCELLED = "cancelled", _("لغو شده")


class CohortStatus(models.TextChoices):
    ACTIVE = "active", _("فعال و در حال برگزاری")
    COMPLETED = "completed", _("به پایان رسیده")
    PAUSED = "paused", _("متوقف شده")


class CurriculumBookMapping(models.Model):
    """
    Standard textbook and curriculum definition mapped to CEFR level, age group, and track.
    Supports standard Iranian language school series (American English File, Family and Friends, etc.).
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slug = models.SlugField(max_length=120, unique=True, db_index=True)
    track = models.CharField(
        max_length=32,
        choices=CurriculumTrack.choices,
        default=CurriculumTrack.ADULT_GENERAL,
        db_index=True,
    )
    min_cefr = models.CharField(max_length=8, default="A1", db_index=True)
    max_cefr = models.CharField(max_length=8, default="A1")
    min_age = models.PositiveIntegerField(default=13)
    max_age = models.PositiveIntegerField(default=99)
    book_title = models.CharField(max_length=255)
    publisher = models.CharField(max_length=128)
    edition = models.CharField(max_length=64, blank=True, default="")
    description_fa = models.TextField(blank=True, default="")
    description_en = models.TextField(blank=True, default="")
    cover_image_url = models.URLField(max_length=500, blank=True, default="")
    syllabus_json = models.JSONField(
        default=dict,
        blank=True,
        help_text="Detailed syllabus containing units, target grammar points, vocabulary volume, speaking goals.",
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("نگاشت کتاب آموزشی")
        verbose_name_plural = _("نگاشت‌های کتب آموزشی")
        ordering = ["track", "min_cefr", "book_title"]

    def __str__(self):
        return f"{self.book_title} ({self.min_cefr}–{self.max_cefr}) [{self.get_track_display()}]"


class ClassEnrollmentRequest(models.Model):
    """
    Student request to enroll in a live online class (Step 5 of learner journey).
    Includes schedule availability, solo vs group preference, and target curriculum.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="class_enrollment_requests",
        verbose_name=_("زبان‌آموز"),
    )
    preferred_format = models.CharField(
        max_length=16,
        choices=ClassFormat.choices,
        default=ClassFormat.GROUP,
        verbose_name=_("قالب کلاس درخواستی"),
    )
    max_classmates = models.PositiveIntegerField(
        default=3,
        help_text="حداکثر تعداد همکلاسی‌ها (۱ تا ۳ نفر؛ مجموعاً ۲ تا ۴ نفر در کلاس)",
    )
    available_slots_json = models.JSONField(
        default=list,
        blank=True,
        help_text="لیست روزها و ساعت‌های در دسترس کاربر (مثلا: شنبه صبح، دوشنبه عصر)",
    )
    target_book = models.ForeignKey(
        CurriculumBookMapping,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="enrollment_requests",
        verbose_name=_("کتاب هدف پیشنهادی"),
    )
    status = models.CharField(
        max_length=24,
        choices=EnrollmentRequestStatus.choices,
        default=EnrollmentRequestStatus.PENDING,
        db_index=True,
        verbose_name=_("وضعیت درخواست"),
    )
    student_notes = models.TextField(blank=True, default="", verbose_name=_("یادداشت زبان‌آموز"))
    claimed_by_teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="claimed_class_requests",
        verbose_name=_("مدرس پذیرنده"),
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("درخواست ثبت‌نام کلاس آنلاین")
        verbose_name_plural = _("درخواست‌های ثبت‌نام کلاس آنلاین")
        ordering = ["-created_at"]

    def __str__(self):
        return f"Request by {self.student.email} [{self.get_status_display()}] - {self.preferred_format}"


class LiveClassCohort(models.Model):
    """
    An active live online class cohort managed by a verified teacher.
    Holds up to 4 students, meeting URL, and scheduled timing.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="teaching_cohorts",
        verbose_name=_("مدرس"),
    )
    book = models.ForeignKey(
        CurriculumBookMapping,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="active_cohorts",
        verbose_name=_("کتاب و سرفصل آموزشی"),
    )
    title = models.CharField(max_length=255, verbose_name=_("عنوان کلاس"))
    class_format = models.CharField(
        max_length=16,
        choices=ClassFormat.choices,
        default=ClassFormat.GROUP,
        verbose_name=_("نوع کلاس"),
    )
    max_capacity = models.PositiveIntegerField(
        default=4,
        verbose_name=_("حداکثر ظرفیت (۱ تا ۴ نفر)"),
    )
    students = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name="enrolled_cohorts",
        blank=True,
        verbose_name=_("زبان‌آموزان کلاس"),
    )
    classroom_provider = models.CharField(
        max_length=24,
        choices=ClassroomProvider.choices,
        default=ClassroomProvider.LIVEKIT,
        db_index=True,
        verbose_name=_("بستر برگزاری کلاس آنلاین"),
    )
    bbb_record_enabled = models.BooleanField(
        default=True,
        verbose_name=_("ضبط جلسات در BigBlueButton"),
    )
    meeting_url = models.URLField(
        max_length=500,
        blank=True,
        default="",
        verbose_name=_("لینک اتاق خارجی (اختیاری)"),
    )
    schedule_summary = models.CharField(
        max_length=255,
        blank=True,
        default="",
        verbose_name=_("برنامه برگزاری جلسات"),
    )
    next_session_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_("زمان جلسه بعدی"),
    )
    status = models.CharField(
        max_length=24,
        choices=CohortStatus.choices,
        default=CohortStatus.ACTIVE,
        db_index=True,
        verbose_name=_("وضعیت دوره"),
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("گروه کلاسی آنلاین")
        verbose_name_plural = _("گروه‌های کلاسی آنلاین")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} ({self.students.count()}/{self.max_capacity}) - {self.teacher.email}"


class TeacherSessionLog(models.Model):
    """
    Post-session teaching log submitted by the teacher after each session.
    Directly feeds into student dashboards and prioritized Daily Mission homework.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    cohort = models.ForeignKey(
        LiveClassCohort,
        on_delete=models.CASCADE,
        related_name="session_logs",
        verbose_name=_("کلاس"),
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="logged_sessions",
        verbose_name=_("مدرس ثبت‌کننده"),
    )
    session_number = models.PositiveIntegerField(default=1, verbose_name=_("شماره جلسه"))
    units_covered = models.CharField(
        max_length=255,
        verbose_name=_("درس‌ها و بخش‌های تدریس شده"),
    )
    grammar_covered = models.TextField(
        blank=True,
        default="",
        verbose_name=_("نکات گرامری آموزش داده شده"),
    )
    vocabulary_list = models.JSONField(
        default=list,
        blank=True,
        verbose_name=_("واژگان کلیدی جلسه"),
    )
    homework_description = models.TextField(
        blank=True,
        default="",
        verbose_name=_("تکالیف منزل"),
    )
    teacher_notes = models.TextField(
        blank=True,
        default="",
        verbose_name=_("یادداشت عملکرد و پیشرفت"),
    )
    session_date = models.DateField(default=timezone.now, verbose_name=_("تاریخ جلسه"))
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _("گزارش جلسه تدریس")
        verbose_name_plural = _("گزارش‌های جلسات تدریس")
        ordering = ["-session_date", "-session_number"]

    def __str__(self):
        return f"Log #{self.session_number} for {self.cohort.title} ({self.session_date})"


class AttendanceStatus(models.TextChoices):
    PRESENT = "present", _("حاضر")
    ABSENT = "absent", _("غایب")
    TARDY = "tardy", _("حضور ناقص / تاخیر")
    EXCUSED = "excused", _("مرخصی موجه")


class AttendanceRecord(models.Model):
    """
    Automatic in-class attendance record based on >= 70% active WebRTC presence.
    Tracks exact connected seconds, first join, last leave, and supports teacher review/override.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session_id = models.CharField(max_length=64, db_index=True, verbose_name=_("شناسه جلسه"))
    class_session = models.ForeignKey(
        "teachers.ClassSession",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="attendance_records",
        verbose_name=_("جلسه کلاسی"),
    )
    cohort = models.ForeignKey(
        LiveClassCohort,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="cohort_attendance_records",
        verbose_name=_("گروه کلاسی"),
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="live_attendances",
        verbose_name=_("دانش‌آموز"),
    )
    first_joined_at = models.DateTimeField(null=True, blank=True, verbose_name=_("زمان اولین ورود"))
    last_left_at = models.DateTimeField(null=True, blank=True, verbose_name=_("زمان آخرین خروج"))
    total_connected_seconds = models.PositiveIntegerField(default=0, verbose_name=_("مجموع ثانیه‌های حضور فعال"))
    attendance_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0.0,
        verbose_name=_("درصد حضور در جلسه"),
    )
    status = models.CharField(
        max_length=20,
        choices=AttendanceStatus.choices,
        default=AttendanceStatus.ABSENT,
        db_index=True,
        verbose_name=_("وضعیت حضور و غیاب"),
    )
    is_auto_verified = models.BooleanField(default=True, verbose_name=_("محاسبه خودکار سیستم"))
    teacher_override = models.BooleanField(default=False, verbose_name=_("ویرایش دستی دبیر"))
    teacher_override_reason = models.CharField(
        max_length=255,
        blank=True,
        default="",
        verbose_name=_("دلیل تغییر توسط دبیر"),
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("سجل حضور و غیاب آنلاین")
        verbose_name_plural = _("سجلات حضور و غیاب آنلاین")
        unique_together = ("session_id", "student")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.student.email} in {self.session_id}: {self.get_status_display()} ({self.attendance_percentage}%)"


class LiveClassQuiz(models.Model):
    """
    Real-time in-class quiz / poll launched during live sessions.
    Supports on-the-fly 4-option / 2-option quick polls or structured questions.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session_id = models.CharField(max_length=64, db_index=True, verbose_name=_("شناسه جلسه"))
    class_session = models.ForeignKey(
        "teachers.ClassSession",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="live_quizzes",
        verbose_name=_("جلسه کلاسی"),
    )
    prompt = models.TextField(blank=True, default="", verbose_name=_("متن سوال"))
    options = models.JSONField(default=list, verbose_name=_("گزینه‌های تست"))
    correct_option_index = models.IntegerField(null=True, blank=True, verbose_name=_("گزینه صحیح (۰-ایندکس)"))
    duration_seconds = models.PositiveIntegerField(default=45, verbose_name=_("مهلت پاسخ (ثانیه)"))
    is_active = models.BooleanField(default=True, verbose_name=_("فعال بودن کوییز"))
    is_results_published = models.BooleanField(default=False, verbose_name=_("نمایش نتایج به دانش‌آموزان"))
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _("کوییز زنده کلاس")
        verbose_name_plural = _("کوییزهای زنده کلاس")
        ordering = ["-created_at"]

    def __str__(self):
        return f"Quiz in {self.session_id} ({len(self.options)} options) - active={self.is_active}"


class LiveClassQuizResponse(models.Model):
    """
    Student response submitted for a real-time live class quiz.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    quiz = models.ForeignKey(
        LiveClassQuiz,
        on_delete=models.CASCADE,
        related_name="responses",
        verbose_name=_("کوییز"),
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="quiz_responses",
        verbose_name=_("دانش‌آموز"),
    )
    selected_option_index = models.IntegerField(verbose_name=_("گزینه انتخابی"))
    time_to_respond_seconds = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0.0,
        verbose_name=_("زمان پاسخ‌دهی (ثانیه)"),
    )
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _("پاسخ کوییز زنده")
        verbose_name_plural = _("پاسخ‌های کوییز زنده")
        unique_together = ("quiz", "student")

    def __str__(self):
        return f"{self.student.email} -> Quiz {self.quiz_id} [Option {self.selected_option_index}]"


class SessionWhiteboardExport(models.Model):
    """
    Exported handwritten whiteboard notes & annotated PDF slides from the live session.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session_id = models.CharField(max_length=64, unique=True, db_index=True, verbose_name=_("شناسه جلسه"))
    class_session = models.ForeignKey(
        "teachers.ClassSession",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="whiteboard_exports",
        verbose_name=_("جلسه کلاسی"),
    )
    pdf_file = models.FileField(upload_to="whiteboards/%Y/%m/", verbose_name=_("فایل PDF جزوه تخته"))
    page_count = models.PositiveIntegerField(default=1, verbose_name=_("تعداد صفحات"))
    file_size_bytes = models.PositiveIntegerField(default=0, verbose_name=_("حجم فایل (بایت)"))
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _("خروجی PDF تخته کلاسی")
        verbose_name_plural = _("خروجی‌های PDF تخته کلاسی")

    def __str__(self):
        return f"Whiteboard PDF for {self.session_id} ({self.page_count} pages)"


class SessionAiRecap(models.Model):
    """
    Smart educational summary, golden exam tips, and common pitfalls generated by the local AI engine.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session_id = models.CharField(max_length=64, unique=True, db_index=True, verbose_name=_("شناسه جلسه"))
    class_session = models.ForeignKey(
        "teachers.ClassSession",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="ai_recaps",
        verbose_name=_("جلسه کلاسی"),
    )
    topics_covered = models.JSONField(default=list, verbose_name=_("مباحث تدریس‌شده"))
    key_points = models.JSONField(default=list, verbose_name=_("نکات کلیدی و فرمول‌ها"))
    quiz_pitfalls = models.JSONField(default=list, verbose_name=_("دام‌ها و خطاهای رایج در کوییزها"))
    suggested_homework = models.TextField(blank=True, default="", verbose_name=_("تکالیف و تمرین‌های پیشنهادی"))
    raw_markdown = models.TextField(blank=True, default="", verbose_name=_("متن کامل مارک‌داون خلاصه"))
    generated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _("خلاصه هوشمند تدریس (هوش مصنوعی بومی)")
        verbose_name_plural = _("خلاصه‌های هوشمند تدریس (هوش مصنوعی بومی)")

    def __str__(self):
        return f"AI Recap for {self.session_id} ({len(self.key_points)} key points)"



class LiveKitEventReceipt(models.Model):
    event_id = models.CharField(primary_key=True, max_length=128)
    received_at = models.DateTimeField(auto_now_add=True, db_index=True)


class RecordingStatus(models.TextChoices):
    IDLE = "idle", _("آماده ضبط")
    STARTING = "starting", _("در حال شروع ضبط")
    RECORDING = "recording", _("در حال ضبط زنده")
    PROCESSING = "processing", _("در حال پردازش و انتقال به S3")
    READY = "ready", _("آماده بازپخش")
    FAILED = "failed", _("خطا در ضبط")
    ARCHIVED = "archived", _("بایگانی شده")


class LiveClassRecording(models.Model):
    """
    Tracks LiveKit Egress cloud/local recordings for live classroom sessions,
    including consent verification, S3 storage key, duration, and retention window.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session_id = models.CharField(max_length=64, db_index=True, verbose_name=_("شناسه جلسه"))
    room_name = models.CharField(max_length=128, db_index=True, verbose_name=_("نام اتاق لایوکیت"))
    class_session = models.ForeignKey(
        "teachers.ClassSession",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="recordings",
        verbose_name=_("جلسه کلاسی"),
    )
    cohort = models.ForeignKey(
        LiveClassCohort,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="recordings",
        verbose_name=_("گروه کلاسی"),
    )
    egress_id = models.CharField(max_length=128, blank=True, default="", db_index=True, verbose_name=_("شناسه Egress"))
    status = models.CharField(
        max_length=24,
        choices=RecordingStatus.choices,
        default=RecordingStatus.STARTING,
        db_index=True,
        verbose_name=_("وضعیت ضبط"),
    )
    storage_path = models.CharField(max_length=500, blank=True, default="", verbose_name=_("مسیر ذخیره S3 / فایل"))
    duration_seconds = models.PositiveIntegerField(default=0, verbose_name=_("مدت ضبط (ثانیه)"))
    file_size_bytes = models.BigIntegerField(default=0, verbose_name=_("حجم فایل (بایت)"))
    consent_verified = models.BooleanField(default=True, verbose_name=_("تایید رضایت ضبط شرکت‌کنندگان"))
    retention_until = models.DateTimeField(null=True, blank=True, verbose_name=_("نگهداری تا تاریخ"))
    started_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="started_class_recordings",
        verbose_name=_("شروع‌کننده ضبط"),
    )
    stopped_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="stopped_class_recordings",
        verbose_name=_("متوقف‌کننده ضبط"),
    )
    error_message = models.TextField(blank=True, default="", verbose_name=_("جزئیات خطا"))
    started_at = models.DateTimeField(auto_now_add=True, db_index=True)
    ended_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = _("ضبط ابری کلاس زنده")
        verbose_name_plural = _("ضبط‌های ابری کلاس‌های زنده")
        ordering = ["-started_at"]

    def __str__(self):
        return f"Recording {self.room_name} [{self.status}]"


class SessionDisputeType(models.TextChoices):
    TEACHER_NO_SHOW = "teacher_no_show", _("عدم حضور مدرس")
    STUDENT_NO_SHOW = "student_no_show", _("عدم حضور زبان‌آموز")
    TECH_OUTAGE = "tech_outage", _("اختلال فنی یا قطعی سرور/اینترنت")
    QUALITY_COMPLAINT = "quality_complaint", _("گزارش کیفیت تدریس یا انضباطی")
    BILLING_DISCREPANCY = "billing_discrepancy", _("مغایرت ساعات یا تسویه جلسه")


class SessionDisputeStatus(models.TextChoices):
    OPEN = "open", _("باز / در انتظار بررسی")
    INVESTIGATING = "investigating", _("در حال بررسی ناظر")
    RESOLVED_REFUND = "resolved_refund", _("مختومه با بازگشت وجه")
    RESOLVED_MAKEUP_CREDIT = "resolved_makeup_credit", _("مختومه با اعتبار جلسه جبرانی")
    RESOLVED_UPHELD = "resolved_upheld", _("مختومه با تایید برگزاری جلسه")
    DISMISSED = "dismissed", _("رد شده")


class LiveSessionDispute(models.Model):
    """
    Operational dispute record for live classroom sessions, linked to attendance
    and optional TeachingHourLedger / make-up session credit adjustments.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session_id = models.CharField(max_length=64, db_index=True, verbose_name=_("شناسه جلسه"))
    class_session = models.ForeignKey(
        "teachers.ClassSession",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="disputes",
        verbose_name=_("جلسه کلاسی"),
    )
    cohort = models.ForeignKey(
        LiveClassCohort,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="disputes",
        verbose_name=_("گروه کلاسی"),
    )
    reported_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="reported_session_disputes",
        verbose_name=_("گزارش‌دهنده"),
    )
    dispute_type = models.CharField(
        max_length=32,
        choices=SessionDisputeType.choices,
        default=SessionDisputeType.TECH_OUTAGE,
        db_index=True,
        verbose_name=_("نوع اختلاف"),
    )
    status = models.CharField(
        max_length=32,
        choices=SessionDisputeStatus.choices,
        default=SessionDisputeStatus.OPEN,
        db_index=True,
        verbose_name=_("وضعیت پرونده"),
    )
    summary = models.TextField(verbose_name=_("شرح اختلاف و مستندات"))
    resolution_notes = models.TextField(blank=True, default="", verbose_name=_("رای نهایی و توضیحات ناظر"))
    ledger_adjustment_minutes = models.IntegerField(
        default=0,
        verbose_name=_("تعدیل دفتر ساعت تدریس (دقیقه، مثبت یا منفی)"),
    )
    makeup_credit_granted = models.BooleanField(default=False, verbose_name=_("اعطای اعتبار جلسه جبرانی"))
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="resolved_session_disputes",
        verbose_name=_("ناظر رسیدگی‌کننده"),
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = _("اختلاف و داوری جلسه زنده")
        verbose_name_plural = _("اختلافات و داوری جلسات زنده")
        ordering = ["-created_at"]

    def __str__(self):
        return f"Dispute {self.session_id} [{self.dispute_type} -> {self.status}]"


class BigBlueButtonEventReceipt(models.Model):
    event_id = models.CharField(primary_key=True, max_length=192)
    received_at = models.DateTimeField(auto_now_add=True, db_index=True)


class BigBlueButtonPresenceSpan(models.Model):
    """Tracks individual BBB participant join/leave spans for accurate 70% attendance."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session_id = models.CharField(max_length=64, db_index=True)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bbb_presence_spans",
    )
    internal_user_id = models.CharField(max_length=128, db_index=True)
    joined_at = models.DateTimeField()
    left_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=["session_id", "internal_user_id"]),
        ]
