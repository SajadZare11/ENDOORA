"""One database-backed maintenance state for all web and API replicas."""
from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe

from audit.models import AuditEvent
from core.models.settings import FeatureFlag

KEY = "maintenance_mode"


def maintenance_state():
    return FeatureFlag.objects.filter(key=KEY).values_list("enabled", flat=True).first() or False


@never_cache
@require_safe
def maintenance_status(request):
    return JsonResponse({"success": True, "isEnabled": maintenance_state()})


@transaction.atomic
def set_maintenance(enabled, *, reason, request=None):
    """The emergency shell command and staff panel use the same audited change."""
    flag, _ = FeatureFlag.objects.select_for_update().get_or_create(
        key=KEY,
        defaults={
            "owner": "Operations",
            "environments": ["production", "staging"],
            "rationale": "Temporarily pause new registrations, bookings, payments and assessments.",
            "kill_switch_behavior": FeatureFlag.KillSwitchBehavior.RETRY_LATER,
        },
    )
    before = flag.enabled
    if before != enabled:
        flag.enabled = enabled
        flag.rollout_percentage = 100 if enabled else 0
        flag.save(update_fields=["enabled", "rollout_percentage", "updated_at"])
        AuditEvent.objects.create(
            actor=request.user if request else None,
            action=AuditEvent.Action.UPDATE,
            target_app="core",
            target_model="FeatureFlag",
            target_pk=KEY,
            before_summary={"enabled": before},
            after_summary={"enabled": enabled},
            reason=reason,
            request_method=request.method if request else "CLI",
            request_path=request.path if request else "set_maintenance_mode",
        )
    return flag.enabled


class AssessmentPaused(Exception):
    """An existing attempt can continue, but a new attempt cannot start."""


def require_assessment_start():
    if maintenance_state():
        raise AssessmentPaused


def paused_response():
    response = JsonResponse({
        "code": "maintenance",
        "detail": "New requests are temporarily paused. Please try again later.",
    }, status=503)
    response["Retry-After"] = "60"
    response["Cache-Control"] = "no-store"
    return response


class MaintenanceMiddleware:
    """Only pause new workflows. Keep reads, saves, sign-in and gateway returns available."""

    paused_views = frozenset({"register", "marketplace_bookings", "marketplace_booking_create_direct",
                              "marketplace_offer_accept", "marketplace_checkout_initiate"})

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_view(self, request, view_func, view_args, view_kwargs):
        if (request.method == "POST" and request.resolver_match.url_name in self.paused_views
                and maintenance_state()):
            return paused_response()
        return None
