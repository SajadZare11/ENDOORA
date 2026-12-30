from django.urls import include, path
from rest_framework.routers import DefaultRouter

from ledger.views import (
    AdminCommissionAuditLogListView,
    AdminCommissionConfigView,
    AdminCommissionQuickAdjustView,
    AdminCommissionRuleViewSet,
    AdminFirstSessionWaiverListView,
    AdminPayoutActionView,
    AdminPayoutQueueView,
    AdminReconciliationView,
    AdminTeacherCommissionOverrideViewSet,
    AdminTeacherLookupView,
    ClaimTeacherInviteView,
    TeacherCommissionPreviewView,
    TeacherInviteLinkView,
    TeacherLedgerBalanceView,
    TeacherPayoutListCreateView,
    TeacherStatementView,
    TeacherTaxIdentityView,
)

router = DefaultRouter()
router.register(r"admin/commission-rules", AdminCommissionRuleViewSet, basename="admin-commission-rules")
router.register(r"admin/teacher-overrides", AdminTeacherCommissionOverrideViewSet, basename="admin-teacher-overrides")

urlpatterns = [
    path("teacher/balance/", TeacherLedgerBalanceView.as_view(), name="ledger-teacher-balance"),
    path("teacher/statement/", TeacherStatementView.as_view(), name="ledger-teacher-statement"),
    path("teacher/payouts/", TeacherPayoutListCreateView.as_view(), name="ledger-teacher-payouts"),
    path("teacher/tax-identity/", TeacherTaxIdentityView.as_view(), name="ledger-teacher-tax-identity"),
    path("teacher/commission-preview/", TeacherCommissionPreviewView.as_view(), name="ledger-teacher-commission-preview"),
    path("teacher/invite-link/", TeacherInviteLinkView.as_view(), name="ledger-teacher-invite-link"),
    path("teacher/invite-link/claim/", ClaimTeacherInviteView.as_view(), name="ledger-teacher-invite-claim"),
    path("admin/reconciliation/", AdminReconciliationView.as_view(), name="ledger-admin-reconciliation"),
    path("admin/payouts/", AdminPayoutQueueView.as_view(), name="ledger-admin-payouts"),
    path("admin/payouts/<uuid:payout_id>/action/", AdminPayoutActionView.as_view(), name="ledger-admin-payout-action"),
    path("admin/config/", AdminCommissionConfigView.as_view(), name="ledger-admin-config"),
    path("admin/config/quick-adjust/", AdminCommissionQuickAdjustView.as_view(), name="ledger-admin-config-quick-adjust"),
    path("admin/audit-logs/", AdminCommissionAuditLogListView.as_view(), name="ledger-admin-audit-logs"),
    path("admin/waivers/", AdminFirstSessionWaiverListView.as_view(), name="ledger-admin-waivers"),
    path("admin/teachers-lookup/", AdminTeacherLookupView.as_view(), name="ledger-admin-teachers-lookup"),
    path("", include(router.urls)),
]
