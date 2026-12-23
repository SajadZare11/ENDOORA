from django.conf import settings
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("api/", include("admin_dashboard.custom_form_urls")),
    path("ielts/reading/", include("reading_path.urls")),
    path("admin/", admin.site.urls),
    path(
        "api/placement/",
        include("placement.urls"),
    ),
    path("api/", include("core.urls")),
    path("api/waitlist/", include("waitlist.urls")),
    path("api/auth/", include("accounts.urls")),
    path("api/profiles/", include("profiles.urls")),
    path("api/dashboard/", include("dashboard.urls")),
    path("api/teachers/", include("teachers.urls")),

    path(
        "api/mistakes/",
        include("mistake_genome.urls")
    ),
    path("api/taxonomy/", include("taxonomy.urls")),
    path(
        "api/ai/",
        include("ai_gateway.urls")
    ),
    path(
        "api/exercises/",
        include("ai_gateway.urls")
    ),
    path("api/questions/", include("questions.urls")),
    path(
        "api/srs/",
        include("srs.urls")
    ),
    path("api/learner-twin/", include("learner_twin.urls")),
    path("api/path/", include("learner_twin.urls")),
    path(
        "api/missions/",
        include("missions.urls")
    ),
    path(
        "api/writing/",
        include("writing_mentor.urls")
    ),
    path(
        "api/writing-mentor/",
        include("writing_mentor.urls")
    ),
    path(
        "api/roleplay/",
        include("roleplay.urls")
    ),
    path(
        "api/voice/",
        include("voice_lab.urls")
    ),
    path(
        "api/speech/",
        include("speech.urls")
    ),
    path(
        "api/pronunciation/",
        include("pronunciation.urls")
    ),
    path(
        "api/evaluation/",
        include("evaluation.urls")
    ),
    path(
        "api/gamification/",
        include("gamification.urls")
    ),
    path(
        "api/content/",
        include("content.urls")
    ),
    path(
        "api/courses/",
        include("courses.urls")
    ),
    path(
        "api/community/",
        include("community.urls")
    ),
    path(
        "api/moderation/",
        include("moderation.urls")
    ),
    path(
        "api/search/",
        include("search.urls")
    ),
    path(
        "api/support/",
        include("support.urls")
    ),
    path(
        "api/marketplace/",
        include("marketplace.urls")
    ),
    path(
        "api/ledger/",
        include("ledger.urls")
    ),
    path(
        "api/ielts/",
        include("ielts.urls")
    ),
    path(
        "api/admin-ops/",
        include("admin_dashboard.urls")
    ),
    path(
        "api/admin-dashboard/",
        include("admin_dashboard.urls")
    ),
    path(
        "api/privacy/",
        include("data_protection.urls")
    ),
    path(
        "api/security/",
        include("security.urls")
    ),
    path(
        "api/dr/",
        include("disaster_recovery.urls")
    ),
    path(
        "api/observability/",
        include("observability.urls")
    ),
    path(
        "api/notifications/",
        include("notifications.urls")
    ),
    path(
        "api/analytics/",
        include("analytics.urls")
    ),
    path(
        "api/drafts/",
        include("offline_sync.urls")
    ),
    path(
        "api/incidents/",
        include("incident_response.urls")
    ),
    path(
        "api/launch/",
        include("production_launch.urls")
    ),
    path(
        "api/curriculum/",
        include("live_classes.curriculum_urls")
    ),
    path(
        "api/classes/",
        include("live_classes.urls")
    ),
    path(
        "api/teacher/classes/",
        include("live_classes.teacher_urls")
    ),
    path(
        "api/teacher/open-requests/",
        include("live_classes.teacher_urls")
    ),
    path(
        "api/teacher/sessions/log/",
        include("live_classes.teacher_urls")
    ),
    path(
        "api/learner/class-status/",
        include("live_classes.urls")
    ),
    path(
        "api/online-exams/",
        include("online_exams.urls")
    ),
    path(
        "api/live-classes/",
        include("live_classes.live_urls")
    ),
]


# Community publication stays closed on production until moderation is released.
if getattr(settings, "ENDOORA_COMMUNITY_CLOSED", False):
    urlpatterns = [pattern for pattern in urlpatterns if str(pattern.pattern) != "api/community/"]
