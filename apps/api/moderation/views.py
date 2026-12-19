from django.core.exceptions import ValidationError
from django.views.decorators.cache import never_cache
from rest_framework import permissions, serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import Report, ModerationAuditLog, ModerationAction, ModerationStatus
from .serializers import (
    ReportSerializer, ReportCreateSerializer, ModerationAuditLogSerializer, AuthorDecisionSerializer,
)
from .services import ModerationService, can_moderate


class IsModerator(permissions.BasePermission):
    def has_permission(self, request, view):
        return can_moderate(request.user)


class ReviewInput(serializers.Serializer):
    action = serializers.ChoiceField(choices=[ModerationAction.NONE, ModerationAction.CONTENT_REMOVED])
    notes = serializers.CharField(max_length=2000, source='resolution_notes')


class AppealInput(serializers.Serializer):
    text = serializers.CharField(max_length=2000)


class AppealReviewInput(serializers.Serializer):
    decision = serializers.ChoiceField(choices=[ModerationAction.RESTORED, ModerationAction.UPHELD])
    message = serializers.CharField(max_length=2000)


def apply_change(request, schema, method, *args):
    payload = schema(data=request.data)
    payload.is_valid(raise_exception=True)
    try:
        return method(*args, **payload.validated_data)
    except ValidationError as exc:
        raise serializers.ValidationError({"detail": exc.messages[0]}) from exc


@never_cache
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_report_view(request):
    report = apply_change(request, ReportCreateSerializer, ModerationService.submit_report, request.user)
    return Response({"id": report.pk, "status": report.status}, status=201)


@never_cache
@api_view(['GET'])
@permission_classes([IsModerator])
def moderation_queue_view(request):
    state = request.query_params.get("status", ModerationStatus.PENDING)
    if state == "appeals":
        reports = Report.objects.filter(
            appealed_at__isnull=False, appeal_reviewed_at__isnull=True,
        ).exclude(resolved_by=request.user).order_by("appealed_at", "pk")
    elif state in (*ModerationStatus.values, "all"):
        reports = ModerationService.get_moderation_queue(filter_status=state)
    else:
        raise serializers.ValidationError({"status": "وضعیت نامعتبر است."})
    reports = reports.exclude(reporter=request.user).exclude(target_author_id=request.user.pk)
    return Response(ReportSerializer(reports[:50], many=True).data)


@never_cache
@api_view(['POST'])
@permission_classes([IsModerator])
def resolve_report_view(request, report_id):
    report = apply_change(request, ReviewInput, ModerationService.resolve_report, report_id, request.user)
    return Response(ReportSerializer(report).data)


@never_cache
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def author_decisions_view(request):
    decisions = Report.objects.filter(
        target_author_id=request.user.pk, action_taken=ModerationAction.CONTENT_REMOVED,
    ).order_by("-resolved_at")
    return Response(AuthorDecisionSerializer(decisions, many=True).data)


@never_cache
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def appeal_view(request, report_id):
    report = apply_change(request, AppealInput, ModerationService.appeal, report_id, request.user)
    return Response(AuthorDecisionSerializer(report).data)


@never_cache
@api_view(['POST'])
@permission_classes([IsModerator])
def review_appeal_view(request, report_id):
    report = apply_change(request, AppealReviewInput, ModerationService.review_appeal, report_id, request.user)
    return Response(ReportSerializer(report).data)


@never_cache
@api_view(['GET'])
@permission_classes([IsModerator])
def moderation_audit_logs_view(request):
    logs = ModerationAuditLog.objects.select_related('actor', 'report')[:100]
    return Response(ModerationAuditLogSerializer(logs, many=True).data)
