"""Only the existing password login handler and internal health probes."""
from django.urls import path

from accounts.views import LoginView
from core.views import health, liveness

urlpatterns = [
    path("api/auth/login/", LoginView.as_view(), name="login"),
    path("api/health/", health, name="health"),
    path("api/health/live/", liveness, name="liveness"),
]
