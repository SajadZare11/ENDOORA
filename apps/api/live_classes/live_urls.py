from django.urls import path
from .views import (
    BigBlueButtonEndView,
    BigBlueButtonJoinView,
    BigBlueButtonRecordingsView,
    BigBlueButtonWebhookView,
    ClassroomProvidersStatusView,
    LiveClassQuizAnalyticsView,
    LiveClassQuizLaunchView,
    LiveClassQuizResponseView,
    LiveClassTokenView,
    LiveKitWebhookView,
    SessionAiRecapView,
    SessionAttendanceView,
    SessionWhiteboardExportView,
)

urlpatterns = [
    path("providers/", ClassroomProvidersStatusView.as_view(), name="classroom_providers_status"),
    path("token/", LiveClassTokenView.as_view(), name="live_class_token"),
    path("webhooks/livekit/", LiveKitWebhookView.as_view(), name="livekit_webhook"),
    path("bbb/join/", BigBlueButtonJoinView.as_view(), name="bbb_join"),
    path("bbb/end/", BigBlueButtonEndView.as_view(), name="bbb_end"),
    path("webhooks/bbb/", BigBlueButtonWebhookView.as_view(), name="bbb_webhook"),
    path("<str:session_id>/bbb/recordings/", BigBlueButtonRecordingsView.as_view(), name="bbb_recordings"),
    path("<str:session_id>/attendance/", SessionAttendanceView.as_view(), name="session_attendance"),
    path("quizzes/launch/", LiveClassQuizLaunchView.as_view(), name="quiz_launch"),
    path("quizzes/<uuid:quiz_id>/respond/", LiveClassQuizResponseView.as_view(), name="quiz_respond"),
    path("quizzes/<uuid:quiz_id>/analytics/", LiveClassQuizAnalyticsView.as_view(), name="quiz_analytics"),
    path("quizzes/<uuid:quiz_id>/publish/", LiveClassQuizAnalyticsView.as_view(), name="quiz_publish"),
    path("<str:session_id>/whiteboard-pdf/", SessionWhiteboardExportView.as_view(), name="whiteboard_pdf"),
    path("<str:session_id>/recap/", SessionAiRecapView.as_view(), name="session_recap"),
]
