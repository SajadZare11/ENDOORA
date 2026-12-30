from django.urls import path
from .study import StudyCheckpointView
from .workspace import ExerciseWorkspaceView

from .views import (
    DashboardEventView,
    LearnerActivityListView,
    LearnerActivityRecordView,
    LearnerHomeView,
)


app_name = "dashboard"

urlpatterns = [
    path("study/workspace/", ExerciseWorkspaceView.as_view(), name="exercise-workspace"),
    path("study/", StudyCheckpointView.as_view(), name="study-checkpoint"),
    path("home/", LearnerHomeView.as_view(), name="learner-home"),
    path("events/", DashboardEventView.as_view(), name="events"),
    path("activities/", LearnerActivityListView.as_view(), name="activities"),
    path("activities/record/", LearnerActivityRecordView.as_view(), name="activities-record"),
]
