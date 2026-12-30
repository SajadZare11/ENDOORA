from django.contrib import admin
from ledger.models import (
    CommissionAuditLog,
    CommissionRule,
    FirstSessionCommissionWaiver,
    PayoutAuditLog,
    PlatformCommissionConfig,
    TeacherCommissionOverride,
    TeacherPayableLedgerEntry,
    TeacherTaxIdentity,
)


@admin.register(CommissionRule)
class CommissionRuleAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "product_type",
        "rate_percentage",
        "fixed_fee_toman",
        "effective_from",
        "effective_to",
        "priority",
        "is_active",
    ]
    list_filter = ["product_type", "is_active"]
    search_fields = ["name", "description"]
    ordering = ["-priority", "-effective_from"]


@admin.register(TeacherPayableLedgerEntry)
class TeacherPayableLedgerEntryAdmin(admin.ModelAdmin):
    list_display = [
        "reference_code",
        "teacher",
        "entry_type",
        "amount_toman",
        "gross_amount_toman",
        "commission_amount_toman",
        "net_amount_toman",
        "is_matured",
        "dispute_window_ends_at",
        "created_at",
    ]
    list_filter = ["entry_type", "is_matured"]
    search_fields = ["reference_code", "teacher__email", "description"]
    readonly_fields = [
        "reference_code",
        "teacher",
        "entry_type",
        "amount_toman",
        "booking",
        "payout_request",
        "commission_rule",
        "gross_amount_toman",
        "commission_amount_toman",
        "net_amount_toman",
        "dispute_window_ends_at",
        "is_matured",
        "created_at",
    ]
    ordering = ["-created_at"]


@admin.register(TeacherTaxIdentity)
class TeacherTaxIdentityAdmin(admin.ModelAdmin):
    list_display = [
        "teacher",
        "national_id_masked",
        "tax_file_number",
        "bank_shaba_number",
        "is_tax_exempt",
        "is_verified",
        "verified_at",
    ]
    list_filter = ["is_verified", "is_tax_exempt"]
    search_fields = ["teacher__email", "national_id_masked", "tax_file_number"]


@admin.register(PayoutAuditLog)
class PayoutAuditLogAdmin(admin.ModelAdmin):
    list_display = [
        "payout_request",
        "performed_by",
        "action",
        "bank_transfer_reference",
        "transfer_date",
        "created_at",
    ]
    list_filter = ["action"]
    search_fields = ["bank_transfer_reference", "notes", "performed_by__email"]
    readonly_fields = fields = [
        "payout_request",
        "performed_by",
        "action",
        "bank_transfer_reference",
        "transfer_date",
        "notes",
        "created_at",
    ]
    ordering = ["-created_at"]


@admin.register(PlatformCommissionConfig)
class PlatformCommissionConfigAdmin(admin.ModelAdmin):
    list_display = [
        "singleton_key",
        "default_commission_rate_percent",
        "first_session_waiver_enabled",
        "dispute_window_hours",
        "minimum_payout_toman",
        "split_payment_enabled",
        "updated_at",
    ]


@admin.register(TeacherCommissionOverride)
class TeacherCommissionOverrideAdmin(admin.ModelAdmin):
    list_display = [
        "teacher",
        "rate_percentage",
        "fixed_fee_toman",
        "effective_from",
        "effective_to",
        "is_active",
        "created_at",
    ]
    list_filter = ["is_active"]
    search_fields = ["teacher__email", "reason"]


@admin.register(FirstSessionCommissionWaiver)
class FirstSessionCommissionWaiverAdmin(admin.ModelAdmin):
    list_display = [
        "teacher",
        "learner",
        "booking",
        "status",
        "waived_commission_toman",
        "created_at",
    ]
    list_filter = ["status"]
    search_fields = ["teacher__email", "learner__email"]


@admin.register(CommissionAuditLog)
class CommissionAuditLogAdmin(admin.ModelAdmin):
    list_display = ["target_type", "action", "actor", "target_id", "created_at"]
    list_filter = ["target_type", "action"]
    readonly_fields = [
        "actor",
        "target_type",
        "target_id",
        "action",
        "previous_value",
        "new_value",
        "reason",
        "created_at",
    ]


from ledger.models import TeacherInviteCode, TeacherLearnerAttribution


@admin.register(TeacherInviteCode)
class TeacherInviteCodeAdmin(admin.ModelAdmin):
    list_display = ["code", "teacher", "is_active", "created_at"]
    list_filter = ["is_active"]
    search_fields = ["code", "teacher__email"]


@admin.register(TeacherLearnerAttribution)
class TeacherLearnerAttributionAdmin(admin.ModelAdmin):
    list_display = ["teacher", "learner", "channel", "invite_code_used", "locked_at"]
    list_filter = ["channel"]
    search_fields = ["teacher__email", "learner__email", "invite_code_used"]
    readonly_fields = ["teacher", "learner", "channel", "invite_code_used", "locked_at"]
