from django.urls import path

from .maintenance import maintenance_status
from .views import health, liveness

urlpatterns = [
    path("public/maintenance/", maintenance_status, name="maintenance-status"),
    path("health/", health, name="health"),
    path("health/live/", liveness, name="liveness"),
]
