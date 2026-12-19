from __future__ import annotations

from rest_framework import serializers
from .models import Report, ModerationAuditLog, ReportReason


class ReportCreateSerializer(serializers.Serializer):
    target_type = serializers.ChoiceField(choices=['post', 'comment'], default='post')
    target_id = serializers.UUIDField()
    reason = serializers.ChoiceField(choices=ReportReason.choices)
    description = serializers.CharField(required=False, allow_blank=True, default='', max_length=2000)


class ReportSerializer(serializers.ModelSerializer):
    is_sla_breached = serializers.BooleanField(read_only=True)
    reason_label = serializers.CharField(source='get_reason_display', read_only=True)

    class Meta:
        model = Report
        fields = [
            'id',
            'reason_label', 'appeal_text', 'appealed_at', 'appeal_decision', 'appeal_explanation',
            'target_type',
            'target_id',
            'target_author_id',
            'target_content_snapshot',
            'reason',
            'description',
            'sla_hours',
            'sla_deadline',
            'is_sla_breached',
            'status',
            'assigned_to',
            'resolved_by',
            'resolved_at',
            'action_taken',
            'resolution_notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = fields


class AuthorDecisionSerializer(serializers.ModelSerializer):
    reason_label = serializers.CharField(source='get_reason_display', read_only=True)
    preview = serializers.SerializerMethodField()

    def get_preview(self, report):
        # Keep the reporter, private annotations and moderation snapshot out of the author response.
        from community.models import CommunityPost, PostComment
        model = CommunityPost if report.target_type == 'post' else PostComment
        field = 'title_fa' if model == CommunityPost else 'content'
        value = model.objects.filter(pk=report.target_id, author_id=report.target_author_id).values_list(
            field, flat=True,
        ).first()
        return (value or '')[:150]

    class Meta:
        model = Report
        fields = ['id', 'target_type', 'target_id', 'preview', 'reason_label', 'resolved_at',
                  'appealed_at', 'appeal_text', 'appeal_decision', 'appeal_explanation', 'appeal_reviewed_at']
        read_only_fields = fields


class ModerationAuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModerationAuditLog
        fields = ['id', 'report', 'actor', 'action', 'target_type', 'target_id', 'details', 'created_at']
        read_only_fields = fields
