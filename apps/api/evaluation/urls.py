from django.urls import path

from .views import (
    EvaluationHealthView,
    PublicSpeakingEvaluationView,
    PublicWritingEvaluationView,
)

urlpatterns = [
    path("health/", EvaluationHealthView.as_view(), name="evaluation-health"),
    path("speaking/", PublicSpeakingEvaluationView.as_view(), name="evaluation-speaking"),
    path("writing/", PublicWritingEvaluationView.as_view(), name="evaluation-writing"),
]
