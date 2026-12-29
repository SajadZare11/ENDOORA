from __future__ import annotations

import json
import logging
from typing import Optional, List, Dict, Any
from django.conf import settings
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import connection, transaction
from django.db.models import Q, F, Count, Exists, OuterRef, Prefetch, Subquery
from django.utils import timezone

from .models import (
    CommunityPost,
    PostComment,
    PostReaction,
    UserBlock,
    PostType,
    PostStatus,
    PostAudience,
)

logger = logging.getLogger(__name__)


class CommunityService:
    @staticmethod
    def can_access_teacher_room(user) -> bool:
        if not user or not user.is_authenticated:
            return False
        role = getattr(user, 'role', None)
        return (
            role == 'teacher'
            or bool(getattr(user, 'is_superuser', False))
            or (bool(getattr(user, 'is_staff', False)) and role == 'administrator')
        )

    @staticmethod
    def hidden_authors(user):
        if not user or not user.is_authenticated:
            return set()
        hidden = UserBlock.objects.filter(blocker=user).values_list("blocked_user_id", flat=True)
        reverse = UserBlock.objects.filter(blocked_user=user, is_mute_only=False).values_list("blocker_id", flat=True)
        return set(hidden) | set(reverse)

    @staticmethod
    def visible_comments(post, user=None, *, hidden=None, with_author: bool = False):
        if hidden is None:
            hidden = CommunityService.hidden_authors(user)
        comments = PostComment.objects.filter(status=PostStatus.PUBLISHED).exclude(author_id__in=hidden)
        if with_author:
            comments = comments.select_related('author')
        if post is not None:
            comments = comments.filter(post=post)
        # A reply must not expose the context of a hidden parent.
        return comments.filter(Q(parent__isnull=True) | Q(parent__in=comments.filter(parent__isnull=True)))

    @staticmethod
    def with_feed_details(posts, user):
        # Batch visible previews and counts rather than issuing queries for each post.
        hidden = CommunityService.hidden_authors(user)
        comments = CommunityService.visible_comments(None, user, hidden=hidden)
        preview_qs = CommunityService.visible_comments(None, user, hidden=hidden, with_author=True)
        totals = comments.filter(post_id=OuterRef('pk')).order_by().values('post_id').annotate(n=Count('pk'))
        teacher_replies = comments.filter(
            post_id=OuterRef('pk'),
            author__role='teacher',
            author__is_teacher_verified=True,
        )
        posts = posts.annotate(
            visible_count=Subquery(totals.values('n')),
            has_teacher_reply=Exists(teacher_replies),
        ).prefetch_related(
            Prefetch('comments', queryset=preview_qs.order_by('created_at', 'pk')[:5], to_attr='preview_comments')
        )
        if user.is_authenticated:
            posts = posts.annotate(reacted=Exists(PostReaction.objects.filter(post_id=OuterRef('pk'), user=user)))
        return posts

    @staticmethod
    def are_comments_enabled() -> bool:
        return getattr(settings, 'COMMUNITY_COMMENTS_ENABLED', True)

    @staticmethod
    def list_posts(
        user: Optional[Any] = None,
        post_type: Optional[str] = None,
        audience: Optional[str] = None,
        tag: Optional[str] = None,
        query: Optional[str] = None,
        featured_only: bool = False,
        pinned_only: bool = False,
    ):
        """
        Lists community posts.
        Automatically excludes posts from blocked users if user is authenticated.
        The public feed never doubles as a staff review queue.
        """
        allowed = Q(audience=PostAudience.ALL)
        if user and user.is_authenticated:
            allowed |= Q(author=user)
            if CommunityService.can_access_teacher_room(user):
                allowed |= Q(audience=PostAudience.TEACHERS)
            if getattr(user, 'role', None) == 'learner':
                allowed |= Q(audience=PostAudience.LEARNERS)
        qs = CommunityPost.objects.filter(allowed, status=PostStatus.PUBLISHED).exclude(
            author_id__in=CommunityService.hidden_authors(user)
        )

        if post_type and post_type != 'all':
            qs = qs.filter(post_type=post_type)

        if audience and audience != 'all':
            if audience == PostAudience.TEACHERS:
                qs = qs.filter(audience=PostAudience.TEACHERS)
            else:
                qs = qs.filter(Q(audience=audience) | Q(audience=PostAudience.ALL))

        if featured_only:
            qs = qs.filter(is_monthly_featured=True)

        if pinned_only:
            qs = qs.filter(is_pinned=True)

        if tag and tag.strip():
            clean_tag = tag.strip()
            if connection.features.supports_json_field_contains:
                qs = qs.filter(tags__contains=[clean_tag])
            else:
                encoded_ascii = json.dumps(clean_tag, ensure_ascii=True)
                encoded_unicode = json.dumps(clean_tag, ensure_ascii=False)
                qs = qs.filter(
                    Q(tags__icontains=encoded_ascii) | Q(tags__icontains=encoded_unicode)
                )

        if query and query.strip():
            clean_q = query.strip()
            qs = qs.filter(
                Q(title_fa__icontains=clean_q) |
                Q(title_en__icontains=clean_q) |
                Q(content_fa__icontains=clean_q) |
                Q(content_en__icontains=clean_q) |
                Q(author_name__icontains=clean_q)
            )

        return qs.order_by('-is_pinned', '-created_at')

    @staticmethod
    def get_post_detail(post_id: str, user: Optional[Any] = None) -> CommunityPost:
        """Retrieve post detail with blocking and status permissions check."""
        try:
            post = CommunityService.list_posts(user=user).get(id=post_id)
        except CommunityPost.DoesNotExist:
            raise ValidationError({'post_id': 'پست مورد نظر یافت نشد.'})

        # Increment view count
        CommunityPost.objects.filter(id=post.id).update(view_count=F('view_count') + 1)
        post.refresh_from_db(fields=['view_count'])
        return post

    @staticmethod
    def create_post(user: Any, data: Dict[str, Any]) -> CommunityPost:
        """Create a community post with safety and verification checks."""
        if not user or not user.is_authenticated:
            raise PermissionDenied('برای ارسال پست باید وارد حساب کاربری خود شوید.')

        author_name = user.get_full_name() or 'کاربر ایندورا'
        author_role = getattr(user, 'role', 'learner')
        audience = data.get('audience', PostAudience.ALL)

        if audience == PostAudience.TEACHERS and not CommunityService.can_access_teacher_room(user):
            raise PermissionDenied('انتشار نوشته در اتاق اساتید فقط برای مدرسان مجاز است.')

        is_verified_teacher = author_role == 'teacher' and user.is_teacher_verified

        post = CommunityPost(
            author=user,
            author_name=author_name,
            author_role=author_role,
            is_verified_teacher=is_verified_teacher,
            post_type=data.get('post_type', PostType.LEARNER_POST),
            audience=audience,
            title_fa=data.get('title_fa', '').strip(),
            title_en=data.get('title_en', '').strip(),
            content_fa=data.get('content_fa', '').strip(),
            content_en=data.get('content_en', '').strip(),
            tags=data.get('tags', []),
            media_attachments=data.get('media_attachments', []),
            lesson_plan_metadata=data.get('lesson_plan_metadata', {}),
            is_suitable_for_minors=data.get('is_suitable_for_minors', True),
        )
        post.full_clean()
        post.save()
        return post

    @staticmethod
    @transaction.atomic
    def toggle_reaction(post_id: str, user: Any, reaction_type: str = 'like') -> Dict[str, Any]:
        """Toggles a reaction on a post. Updates counter atomically."""
        if not user or not user.is_authenticated:
            raise PermissionDenied('برای ثبت واکنش باید وارد حساب شوید.')

        post = CommunityService.list_posts(user=user).select_related(None).select_for_update().get(id=post_id)
        existing = PostReaction.objects.filter(post=post, user=user, reaction_type=reaction_type).first()

        if existing:
            existing.delete()
            action = 'removed'
        else:
            PostReaction.objects.create(post=post, user=user, reaction_type=reaction_type)
            action = 'added'

        new_count = PostReaction.objects.filter(post=post).count()
        CommunityPost.objects.filter(id=post.id).update(reactions_count=new_count)

        return {
            'action': action,
            'reaction_type': reaction_type,
            'reactions_count': new_count
        }

    @staticmethod
    @transaction.atomic
    def add_comment(post_id: str, user: Any, content: str, parent_id: Optional[str] = None) -> PostComment:
        """Adds a comment to a post, respecting the comments feature flag and PII scanner."""
        if not CommunityService.are_comments_enabled():
            raise PermissionDenied('امکان ارسال نظر در حال حاضر توسط سامانه غیرفعال شده است.')

        if not user or not user.is_authenticated:
            raise PermissionDenied('برای ثبت نظر باید وارد حساب شوید.')

        try:
            post = CommunityService.list_posts(user=user).select_for_update().get(id=post_id)
            parent = None
            if parent_id:
                parent = CommunityService.visible_comments(post, user).get(id=parent_id, parent__isnull=True)
        except (CommunityPost.DoesNotExist, PostComment.DoesNotExist):
            raise ValidationError({'post_id': 'نوشته یا دیدگاه در دسترس نیست.'})
        if not isinstance(content, str) or not content.strip() or len(content) > 5000:
            raise ValidationError({'content': 'متن دیدگاه باید بین ۱ تا ۵۰۰۰ نویسه باشد.'})
        author_name = user.get_full_name() or 'کاربر ایندورا'

        comment = PostComment(
            post=post,
            parent=parent,
            author=user,
            author_name=author_name,
            content=content.strip()
        )
        comment.full_clean()
        comment.save()

        # Update comments count
        count = PostComment.objects.filter(post=post, status=PostStatus.PUBLISHED).count()
        CommunityPost.objects.filter(id=post.id).update(comments_count=count)

        return comment

    @staticmethod
    def feature_post_editorial(post_id: str, editor_user: Any, editorial_note: str) -> CommunityPost:
        """
        Features a post for the month by editorial decision with reviewer notes.
        Requires staff / editorial permissions.
        Prevents automatic algorithm/popularity manipulation.
        """
        if not (editor_user and editor_user.is_authenticated and editor_user.is_staff and
                (editor_user.is_superuser or editor_user.role in ('administrator', 'editor'))):
            raise PermissionDenied('تنها تیم تحریریه و مدیران سامانه مجاز به انتخاب پست برگزیده ماه هستند.')

        if not editorial_note or not editorial_note.strip():
            raise ValidationError({'editorial_note': 'توضیحات و دلایل تحریریه برای انتخاب پست برگزیده الزامی است.'})

        try:
            post = CommunityService.list_posts(user=editor_user).get(id=post_id)
        except CommunityPost.DoesNotExist:
            raise ValidationError({'post_id': 'نوشته در دسترس نیست.'})
        post.is_monthly_featured = True
        post.featured_at = timezone.now()
        post.featured_by = editor_user
        post.editorial_review_notes = editorial_note.strip()
        post.save(update_fields=['is_monthly_featured', 'featured_at', 'featured_by', 'editorial_review_notes'])
        return post

    @staticmethod
    def block_user(blocker: Any, blocked_user: Any, reason: str = '', is_mute_only: bool = False) -> UserBlock:
        """Blocks or mutes a target user."""
        if not blocker or not blocker.is_authenticated:
            raise PermissionDenied('ورود به حساب کاربری الزامی است.')
        if blocker.id == blocked_user.id:
            raise ValidationError({'blocked_user': 'شما نمی‌توانید حساب خود را مسدود کنید.'})

        block, _ = UserBlock.objects.update_or_create(
            blocker=blocker,
            blocked_user=blocked_user,
            defaults={
                'reason': reason.strip(),
                'is_mute_only': is_mute_only
            }
        )
        return block

    @staticmethod
    def unblock_user(blocker: Any, blocked_user: Any) -> bool:
        """Unblocks a target user."""
        if not blocker or not blocker.is_authenticated:
            raise PermissionDenied('ورود به حساب کاربری الزامی است.')
        deleted_count, _ = UserBlock.objects.filter(blocker=blocker, blocked_user=blocked_user).delete()
        return deleted_count > 0

    @staticmethod
    def get_monthly_featured_post(user: Optional[Any] = None) -> Optional[CommunityPost]:
        """Returns the most recent editorially selected monthly featured post."""
        return CommunityService.list_posts(user=user, featured_only=True).filter(
            status=PostStatus.PUBLISHED
        ).order_by('-featured_at').first()
