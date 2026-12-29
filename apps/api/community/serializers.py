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
    author_role = serializers.SerializerMethodField()
    is_verified_teacher = serializers.SerializerMethodField()

    class Meta:
        model = PostComment
        fields = [
            'id',
            'post',
            'parent',
            'author',
            'author_name',
            'author_avatar',
            'author_role',
            'is_verified_teacher',
            'content',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'author',
            'author_name',
            'author_role',
            'is_verified_teacher',
            'status',
            'created_at',
            'updated_at',
        ]

    def get_author_avatar(self, obj) -> str:
        return f"/avatars/{obj.author_id}.svg"

    def get_author_role(self, obj) -> str:
        return getattr(obj.author, 'role', 'learner')

    def get_is_verified_teacher(self, obj) -> bool:
        return (
            getattr(obj.author, 'role', '') == 'teacher'
            and bool(getattr(obj.author, 'is_teacher_verified', False))
        )


class CommunityPostSerializer(serializers.ModelSerializer):
    comments = serializers.SerializerMethodField()
    is_user_reacted = serializers.SerializerMethodField()
    comments_count = serializers.SerializerMethodField()
    has_verified_teacher_reply = serializers.SerializerMethodField()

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
            'editorial_review_notes',
            'view_count',
            'reactions_count',
            'comments_count',
            'has_verified_teacher_reply',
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
            'editorial_review_notes',
            'view_count',
            'reactions_count',
            'comments_count',
            'has_verified_teacher_reply',
            'created_at',
            'updated_at',
        ]

    def visible_comments(self, obj, *, with_author: bool = False):
        if 'hidden' not in self.context:
            request = self.context.get('request')
            self.context['hidden'] = CommunityService.hidden_authors(request.user if request else None)
        return CommunityService.visible_comments(obj, hidden=self.context['hidden'], with_author=with_author)

    def get_comments_count(self, obj):
        if hasattr(obj, 'visible_count'):
            return obj.visible_count or 0
        return self.visible_comments(obj).count()

    def get_has_verified_teacher_reply(self, obj) -> bool:
        if hasattr(obj, 'has_teacher_reply'):
            return bool(obj.has_teacher_reply)
        return self.visible_comments(obj).filter(
            author__role='teacher',
            author__is_teacher_verified=True,
        ).exists()

    def get_comments(self, obj) -> list:
        if hasattr(obj, 'preview_comments'):
            return PostCommentSerializer(obj.preview_comments, many=True).data
        comments = self.visible_comments(obj, with_author=True).order_by('created_at')[:5]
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
