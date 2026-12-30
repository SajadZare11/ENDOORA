from decimal import Decimal, ROUND_HALF_UP
from django import forms
from django.contrib import admin
from django.utils.html import format_html
from ielts.models import (
    IELTSTest,
    IELTSSection,
    IELTSPassageTask,
    IELTSQuestionGroup,
    IELTSQuestion,
    IELTSBandDescriptor,
    IELTSTestSession,
    IELTSWritingSubmission,
    IELTSSpeakingSubmission,
)


class IELTSSectionInline(admin.TabularInline):
    model = IELTSSection
    extra = 0
    show_change_link = True


class IELTSPassageTaskInline(admin.TabularInline):
    model = IELTSPassageTask
    extra = 0
    show_change_link = True


class IELTSQuestionInline(admin.TabularInline):
    model = IELTSQuestion
    extra = 0


@admin.register(IELTSTest)
class IELTSTestAdmin(admin.ModelAdmin):
    list_display = [
        "title_en",
        "test_type",
        "version",
        "status",
        "author",
        "reviewed_by",
        "is_locked",
        "created_at",
    ]
    list_filter = ["test_type", "status", "is_locked"]
    search_fields = ["title_en", "title_fa", "copyright_source"]
    readonly_fields = ["id", "created_at", "updated_at"]
    inlines = [IELTSSectionInline]


@admin.register(IELTSSection)
class IELTSSectionAdmin(admin.ModelAdmin):
    list_display = ["test", "section_type", "order", "duration_minutes"]
    list_filter = ["section_type"]
    inlines = [IELTSPassageTaskInline]


@admin.register(IELTSPassageTask)
class IELTSPassageTaskAdmin(admin.ModelAdmin):
    list_display = ["title", "section", "order", "word_count"]
    search_fields = ["title", "content_text"]


@admin.register(IELTSQuestionGroup)
class IELTSQuestionGroupAdmin(admin.ModelAdmin):
    list_display = ["passage_task", "question_type", "order"]
    list_filter = ["question_type"]
    inlines = [IELTSQuestionInline]


@admin.register(IELTSQuestion)
class IELTSQuestionAdmin(admin.ModelAdmin):
    list_display = ["question_number", "group", "prompt_text", "max_score"]
    search_fields = ["prompt_text", "explanation"]


@admin.register(IELTSBandDescriptor)
class IELTSBandDescriptorAdmin(admin.ModelAdmin):
    list_display = ["criteria_key", "section_type", "band_level"]
    list_filter = ["section_type", "criteria_key", "band_level"]
    search_fields = ["public_descriptor_en", "pedagogical_guidance_fa"]


@admin.register(IELTSTestSession)
class IELTSTestSessionAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "learner",
        "test",
        "mode",
        "status",
        "raw_score",
        "scaled_band_score",
        "started_at",
        "completed_at",
    ]
    list_filter = ["mode", "status", "test__test_type"]
    search_fields = ["learner__email", "test__title_en", "test__title_fa"]
    readonly_fields = ["id", "started_at", "completed_at", "created_at", "updated_at"]


@admin.register(IELTSWritingSubmission)
class IELTSWritingSubmissionAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "learner",
        "status",
        "overall_band",
        "overall_band_min",
        "overall_band_max",
        "cefr_level",
        "task1_word_count",
        "task2_word_count",
        "teacher_review_requested",
        "created_at",
    ]
    list_filter = ["status", "cefr_level", "teacher_review_requested"]
    search_fields = ["learner__email", "task1_prompt_title", "task2_prompt_title"]
    readonly_fields = ["id", "created_at", "updated_at"]


@admin.register(IELTSSpeakingSubmission)
class IELTSSpeakingSubmissionAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "learner",
        "status",
        "overall_band",
        "overall_band_min",
        "overall_band_max",
        "fc_score",
        "lr_score",
        "gra_score",
        "pr_score",
        "cefr_level",
        "teacher_review_requested",
        "created_at",
    ]
    list_filter = ["status", "cefr_level", "teacher_review_requested"]
    search_fields = ["learner__email", "part1_prompt_title", "part2_cue_card_title", "part3_prompt_title"]
    readonly_fields = ["id", "created_at", "updated_at"]




from .models import FullMock, PracticeIssue, PracticeRelease


@admin.register(PracticeIssue)
class PracticeIssueAdmin(admin.ModelAdmin):
    list_display = ("release_id", "question", "created_at", "resolved")
    list_filter = ("resolved", "release")
    readonly_fields = ("learner", "release", "question", "note", "created_at")


@admin.register(PracticeRelease)
class PracticeReleaseAdmin(admin.ModelAdmin):
    list_display = ("slug", "active", "reviewed_at", "reviewed_by")
    readonly_fields = ("slug", "digest", "active", "reviewed_at", "reviewed_by")
    actions = ["withdraw"]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    @admin.action(description="Withdraw selected practice units")
    def withdraw(self, request, queryset):
        queryset.update(active=False)


# Mark each writing task independently, then weight Task 2 twice before rounding.
RUBRIC = {
    "task1": ("Task achievement", "Coherence and cohesion", "Lexical resource", "Grammatical range and accuracy"),
    "task2": ("Task response", "Coherence and cohesion", "Lexical resource", "Grammatical range and accuracy"),
    "speaking": ("Fluency and coherence", "Lexical resource", "Grammatical range and accuracy", "Pronunciation"),
}


def criterion_fields():
    return {
        f"{part}_{i}": forms.TypedChoiceField(
            label=f"{part.title()} · {criterion}", coerce=int,
            choices=[("", "Choose a band")] + [(str(n), str(n)) for n in range(10)],
        )
        for part, criteria in RUBRIC.items() for i, criterion in enumerate(criteria)
    }


class FullMockReviewForm(forms.ModelForm):
    locals().update(criterion_fields())

    class Meta:
        model = FullMock
        fields = ("feedback",)

    def clean(self):
        data = super().clean()
        if self.errors:
            return data
        marks = {
            part: {name: data[f"{part}_{i}"] for i, name in enumerate(criteria)}
            for part, criteria in RUBRIC.items()
        }
        mock = self.instance
        writing = mock.answers.get("writing", {})
        for task in mock.test.sections.get(section_type="writing").passages_tasks.all():
            if not writing.get(str(task.pk), "").strip() and any(marks[f"task{task.order}"].values()):
                raise forms.ValidationError(f"Writing Task {task.order} has no response. Use zero for all four criteria.")
        if not mock.recordings.exists() and any(marks["speaking"].values()):
            raise forms.ValidationError("Speaking requires recorded evidence. Use zero if no audio was submitted.")

        def half_band(total, divisor):
            return (Decimal(total * 2) / divisor).quantize(Decimal(1), rounding=ROUND_HALF_UP) / 2

        mock.writing_band = half_band(sum(marks["task1"].values()) + 2 * sum(marks["task2"].values()), 12)
        mock.speaking_band = half_band(sum(marks["speaking"].values()), 4)
        mock.scores = {**mock.scores, "rubric": marks}
        return data


@admin.register(FullMock)
class FullMockAdmin(admin.ModelAdmin):
    list_display = ("test", "learner", "finished_at", "reviewer")
    readonly_fields = ("test", "learner", "finished_at", "scores", "responses", "reviewer")
    form = FullMockReviewForm

    def get_fields(self, request, obj=None):
        if obj and obj.writing_band is not None:
            return (*self.readonly_fields, "writing_band", "speaking_band", "feedback")
        return (*self.readonly_fields, *FullMockReviewForm.declared_fields, "feedback")

    list_filter = ("test", "reviewer")

    def formfield_for_dbfield(self, db_field, request, **kwargs):
        if db_field.name in {"writing_band", "speaking_band", "feedback"}:
            kwargs["required"] = True
        return super().formfield_for_dbfield(db_field, request, **kwargs)

    def get_queryset(self, request):
        return super().get_queryset(request).filter(finished_at__isnull=False).exclude(learner=request.user)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return super().has_change_permission(request, obj) and (obj is None or obj.writing_band is None)

    def save_model(self, request, obj, form, change):
        from django.core.exceptions import PermissionDenied

        current = FullMock.objects.select_for_update().get(pk=obj.pk)
        if current.writing_band is not None or current.reviewer_id or not obj.feedback.strip():
            raise PermissionDenied
        obj.reviewer = request.user
        super().save_model(request, obj, form, change)

    @admin.display(description="Writing and speaking responses")
    def responses(self, obj):
        from django.utils.html import format_html_join

        clips = set(obj.recordings.values_list("part", flat=True))
        rows = []
        for section in obj.test.sections.filter(section_type__in=["writing", "speaking"]):
            for task in section.passages_tasks.all():
                clip = ""
                if section.section_type == "speaking" and task.order in clips:
                    clip = format_html(
                        '<audio controls preload="none" aria-label="Recorded response for part {}" '
                        'src="/backend/api/ielts/mocks/{}/audio/{}/"></audio>', task.order, obj.pk, task.order,
                    )
                rows.append((task.title, task.content_text, obj.answers.get(section.section_type, {}).get(str(task.pk), ""), clip))
        return format_html_join("", "<h3>{}</h3><p>{}</p><pre>{}</pre>{}", rows)
