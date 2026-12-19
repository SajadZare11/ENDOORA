from __future__ import annotations

from rest_framework import serializers
from .services import CommunityService
from .models import (
    CommunityPost,
    PostComment,
    PostReaction,
    UserBlock,
    PostType,
    PostAudience,
    LicenseType,
)


class PostCommentSerializer(serializers.ModelSerializer):
    author_avatar = serializers.SerializerMethodField()

    class Meta:
        model = PostComment
        fields = [
            'id',
            'post',
            'parent',
            'author',
            'author_name',
            'author_avatar',
            'content',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'author', 'author_name', 'status', 'created_at', 'updated_at']

    def get_author_avatar(self, obj) -> str:
        return f"/avatars/{obj.author_id}.svg"


class CommunityPostSerializer(serializers.ModelSerializer):
    comments = serializers.SerializerMethodField()
    is_user_reacted = serializers.SerializerMethodField()
    comments_count = serializers.SerializerMethodField()

    class Meta:
        model = CommunityPost
        fields = [
            'id',
            'author',
            'author_name',
            'author_role',
            'is_verified_teacher',
            'post_type',
            'audience',
            'status',
            'title_fa',
            'title_en',
            'content_fa',
            'content_en',
            'tags',
            'media_attachments',
            'lesson_plan_metadata',
            'is_monthly_featured',
            'featured_at',
            'view_count',
            'reactions_count',
            'comments_count',
            'is_suitable_for_minors',
            'is_pinned',
            'created_at',
            'updated_at',
            'comments',
            'is_user_reacted',
        ]
        read_only_fields = [
            'id',
            'author',
            'author_name',
            'author_role',
            'is_verified_teacher',
            'is_monthly_featured',
            'featured_at',
            'view_count',
            'reactions_count',
            'comments_count',
            'created_at',
            'updated_at',
        ]

    def visible_comments(self, obj):
        if 'hidden' not in self.context:
            request = self.context.get('request')
            self.context['hidden'] = CommunityService.hidden_authors(request.user if request else None)
        return CommunityService.visible_comments(obj, hidden=self.context['hidden'])

    def get_comments_count(self, obj):
        if hasattr(obj, 'visible_count'):
            return obj.visible_count or 0
        return self.visible_comments(obj).count()

    def get_comments(self, obj) -> list:
        if hasattr(obj, 'preview_comments'):
            return PostCommentSerializer(obj.preview_comments, many=True).data
        comments = self.visible_comments(obj).order_by('created_at')[:5]
        return PostCommentSerializer(comments, many=True).data

    def get_is_user_reacted(self, obj) -> bool:
        if hasattr(obj, 'reacted'):
            return obj.reacted
        request = self.context.get('request')
        if not request or not request.user or not request.user.is_authenticated:
            return False
        return obj.reactions.filter(user=request.user).exists()


class CommunityPostCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityPost
        fields = [
            'post_type',
            'audience',
            'title_fa',
            'title_en',
            'content_fa',
            'content_en',
            'tags',
            'media_attachments',
            'lesson_plan_metadata',
            'is_suitable_for_minors',
        ]


class BlockRequest(serializers.Serializer):
    target_user_id = serializers.UUIDField()
    reason = serializers.CharField(required=False, allow_blank=True, default="", max_length=255)
    is_mute = serializers.BooleanField(default=False)


class UserBlockSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()

    def get_display_name(self, obj):
        return obj.blocked_user.get_full_name() or "کاربر ایندورا"

    class Meta:
        model = UserBlock
        fields = ['id', 'blocked_user', 'display_name', 'reason', 'is_mute_only', 'created_at']
        read_only_fields = fields
