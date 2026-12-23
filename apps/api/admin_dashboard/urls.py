from django.urls import path
from .views import (
    AdminAuditLogsListView,
    AdminUsersListView,
    AdminUserActionView,
    AdminDashboardStatsView,
    AdminFeatureFlagsListView,
    AdminFeatureFlagToggleView,
)
from .views_godmode import (
    AdminPinVerifyView,
    AdminPinChangeView,
    AdminCmsView,
    PublicSiteContentView,
    AdminMediaListView,
    AdminMediaDetailView,
    AdminImpersonateView,
    AdminImpersonateExitView,
    AdminKillSessionsView,
    AdminGrantSubscriptionView,
    AdminServerOpsTablesView,
    AdminServerOpsTableDataView,
    AdminServerOpsTableMutateView,
    AdminServerOpsSqlView,
    AdminServerOpsCacheView,
    AdminServerOpsMaintenanceView,
)
from .views_livekit_dispatcher import (
    AdminLiveDispatcherOverviewView,
    AdminLiveSupervisorTokenView,
    AdminLiveRoomActionView,
    AdminLiveRecordingStartView,
    AdminLiveRecordingStopView,
    AdminLiveAttendanceOverrideView,
    AdminLiveDisputesView,
    AdminLiveDisputeResolveView,
)
from .views_media_drm import (
    AdminMediaDrmOverviewView,
    AdminMediaSyncDryRunView,
    AdminMediaSyncExecuteView,
    AdminMediaHealthProbeView,
    AdminMediaDrmPolicyView,
    PublicMediaDrmPolicyView,
    AdminMediaSignUrlView,
)

urlpatterns = [
    # Core Admin Dashboard Stats & Flags
    path("stats/", AdminDashboardStatsView.as_view(), name="admin-stats"),
    path("flags/", AdminFeatureFlagsListView.as_view(), name="admin-flags-list"),
    path("flags/<slug:key>/toggle/", AdminFeatureFlagToggleView.as_view(), name="admin-flags-toggle"),
    path("audit/", AdminAuditLogsListView.as_view(), name="admin-audit-logs"),

    # Users Operations & Impersonation
    path("users/", AdminUsersListView.as_view(), name="admin-users-list"),
    path("users/action/", AdminUserActionView.as_view(), name="admin-user-action-general"),
    path("users/<uuid:user_id>/action/", AdminUserActionView.as_view(), name="admin-user-action"),
    path("users/<uuid:user_id>/impersonate/", AdminImpersonateView.as_view(), name="admin-user-impersonate"),
    path("users/impersonate/exit/", AdminImpersonateExitView.as_view(), name="admin-user-impersonate-exit"),
    path("users/<uuid:user_id>/kill-sessions/", AdminKillSessionsView.as_view(), name="admin-user-kill-sessions"),
    path("users/<uuid:user_id>/grant-subscription/", AdminGrantSubscriptionView.as_view(), name="admin-user-grant-subscription"),

    # Admin Security Master PIN
    path("security/pin/verify/", AdminPinVerifyView.as_view(), name="admin-pin-verify"),
    path("security/pin/change/", AdminPinChangeView.as_view(), name="admin-pin-change"),

    # Dynamic CMS & Public Site Delivery
    path("cms/", AdminCmsView.as_view(), name="admin-cms"),
    path("cms/public/", PublicSiteContentView.as_view(), name="admin-cms-public"),

    # Media & Asset Manager
    path("media/", AdminMediaListView.as_view(), name="admin-media-list"),
    path("media/<uuid:asset_id>/", AdminMediaDetailView.as_view(), name="admin-media-detail"),

    # Real Server Operations & God Mode
    path("server-ops/tables/", AdminServerOpsTablesView.as_view(), name="admin-server-tables"),
    path("server-ops/tables/<str:table_name>/rows/", AdminServerOpsTableDataView.as_view(), name="admin-server-table-rows"),
    path("server-ops/tables/<str:table_name>/mutate/", AdminServerOpsTableMutateView.as_view(), name="admin-server-table-mutate"),
    path("server-ops/sql/", AdminServerOpsSqlView.as_view(), name="admin-server-sql"),
    path("server-ops/cache/flush/", AdminServerOpsCacheView.as_view(), name="admin-server-cache-flush"),
    path("server-ops/maintenance/", AdminServerOpsMaintenanceView.as_view(), name="admin-server-maintenance"),

    # Live Classroom & LiveKit Dispatcher
    path("live-dispatcher/overview/", AdminLiveDispatcherOverviewView.as_view(), name="admin-live-dispatcher-overview"),
    path("live-dispatcher/rooms/<str:room_name>/supervisor-token/", AdminLiveSupervisorTokenView.as_view(), name="admin-live-supervisor-token"),
    path("live-dispatcher/rooms/<str:room_name>/action/", AdminLiveRoomActionView.as_view(), name="admin-live-room-action"),
    path("live-dispatcher/recordings/start/", AdminLiveRecordingStartView.as_view(), name="admin-live-recording-start"),
    path("live-dispatcher/recordings/<uuid:recording_id>/stop/", AdminLiveRecordingStopView.as_view(), name="admin-live-recording-stop"),
    path("live-dispatcher/attendance/override/", AdminLiveAttendanceOverrideView.as_view(), name="admin-live-attendance-override"),
    path("live-dispatcher/disputes/", AdminLiveDisputesView.as_view(), name="admin-live-disputes"),
    path("live-dispatcher/disputes/<uuid:dispute_id>/resolve/", AdminLiveDisputeResolveView.as_view(), name="admin-live-dispute-resolve"),

    # Media, S3 & Anti-Piracy DRM Studio
    path("media-drm/overview/", AdminMediaDrmOverviewView.as_view(), name="admin-media-drm-overview"),
    path("media-drm/sync/dry-run/", AdminMediaSyncDryRunView.as_view(), name="admin-media-sync-dry-run"),
    path("media-drm/sync/execute/", AdminMediaSyncExecuteView.as_view(), name="admin-media-sync-execute"),
    path("media-drm/health-probe/", AdminMediaHealthProbeView.as_view(), name="admin-media-health-probe"),
    path("media-drm/policy/", AdminMediaDrmPolicyView.as_view(), name="admin-media-drm-policy"),
    path("media-drm/policy/public/", PublicMediaDrmPolicyView.as_view(), name="public-media-drm-policy"),
    path("media-drm/sign-url/", AdminMediaSignUrlView.as_view(), name="admin-media-sign-url"),
]
