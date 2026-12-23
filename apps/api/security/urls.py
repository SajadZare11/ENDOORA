from __future__ import annotations
from django.urls import path
from security.views import (
    SecurityAuditView,
    SecurityHealthCheckView,
    SecurityPowChallengeView,
    SecurityScannerRunView,
    SecurityScannerStatusView,
)

urlpatterns = [
    path("audit/", SecurityAuditView.as_view(), name="security-audit"),
    path("health/", SecurityHealthCheckView.as_view(), name="security-health"),
    path("pow-challenge/", SecurityPowChallengeView.as_view(), name="security-pow-challenge"),
    path('scanner/status/', SecurityScannerStatusView.as_view(), name='security-scanner-status'),
    path('scanner/run/', SecurityScannerRunView.as_view(), name='security-scanner-run'),
]
