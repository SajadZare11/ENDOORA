from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import override_settings
from rest_framework.test import APITestCase

from audit.admin_policy import GROUP_MODERATOR
from community.models import CommunityPost, PostComment, PostStatus
from moderation.models import ModerationAuditLog, Report
from moderation.services import ModerationService
from search.services import SearchIndexingService, SearchService


class ReviewJourneyTests(APITestCase):
    base = "/api/moderation/"
    feed = "/api/community/posts/"

    def setUp(self):
        create = get_user_model().objects.create_user
        self.author = create("author@example.invalid")
        self.reader = create("reader@example.invalid")
        self.staff = create("other@example.invalid", role="support", is_staff=True)
        self.mod = create("moderator@example.invalid", is_staff=True)
        self.mod.groups.add(Group.objects.get_or_create(name=GROUP_MODERATOR)[0])
        self.second = create("second@example.invalid", role="administrator", is_staff=True)
        self.post = CommunityPost.objects.create(
            author=self.author, author_name="Author", title_fa="Conversation", content_fa="Vocabulary practice",
        )
        self.detail = f"{self.feed}{self.post.pk}/"

    def as_user(self, user):
        self.client.force_authenticate(user=user)

    def send(self, path, data, code=200):
        response = self.client.post(path, data, format="json")
        self.assertEqual(response.status_code, code, response.data)
        return response.data

    def report(self, target=None):
        self.as_user(self.reader)
        receipt = self.send(self.base + "reports/", {
            "target_id": str((target or self.post).pk), "target_type": "comment" if target else "post",
            "reason": "spam_or_solicitation", "description": "Private report",
        }, 201)
        self.assertEqual(set(receipt), {"id", "status"})
        return f"{self.base}reports/{receipt['id']}/"

    def remove(self, path):
        self.as_user(self.mod)
        self.send(path + "resolve/", {"action": "content_removed", "notes": "Staff only"})

    def test_independent_appeal_and_visibility(self):
        path = self.report()
        self.assertEqual(path, self.report())
        self.assertEqual(Report.objects.count(), 1)
        self.as_user(self.staff)
        for url in ("queue/", "audit-logs/"):
            self.assertEqual(self.client.get(self.base + url).status_code, 403)
        self.send(path + "resolve/", {"action": "none", "notes": "OK"}, 403)
        self.as_user(self.mod)
        self.send(path + "resolve/", {"action": "user_suspended", "notes": "Not supported"}, 400)
        self.send(path + "resolve/", {"action": "none", "notes": "  "}, 400)
        self.assertEqual(len(self.client.get(self.base + "queue/").data), 1)
        self.remove(path)
        self.send(path + "resolve/", {"action": "none", "notes": "Replay"}, 400)
        self.as_user(self.reader)
        self.assertEqual(self.client.get(self.feed).data, [])
        self.assertEqual(self.client.get(self.base + "decisions/").data, [])
        self.send(path + "appeal/", {"text": "Not mine"}, 403)
        self.as_user(self.author)
        self.assertEqual(self.client.get(self.feed).data, [])
        decisions = self.client.get(self.base + "decisions/")
        self.assertIn("no-store", decisions["Cache-Control"])
        self.assertEqual(len(decisions.data), 1)
        for secret in ("Private report", "Staff only", str(self.reader.pk), str(self.mod.pk), "snapshot"):
            self.assertNotIn(secret, str(decisions.data))
        self.send(path + "appeal/", {"text": "Please reconsider"})
        self.send(path + "appeal/", {"text": "Duplicate"}, 400)
        self.as_user(self.mod)
        decision = {"decision": "restored", "message": "Restored after review"}
        self.assertEqual(self.client.get(self.base + "queue/?status=appeals").data, [])
        self.send(path + "review/", decision, 403)
        self.as_user(self.second)
        self.assertEqual(len(self.client.get(self.base + "queue/?status=appeals").data), 1)
        self.send(path + "review/", decision)
        self.send(path + "review/", decision, 400)
        self.assertEqual(list(ModerationAuditLog.objects.order_by("created_at").values_list("action", flat=True)),
                         ["content_removed", "appeal_submitted", "restored"])
        self.as_user(self.author)
        self.assertEqual(self.client.get(self.base + "decisions/").data[0]["appeal_explanation"], decision["message"])
        self.assertEqual(self.client.get(self.detail).status_code, 200)

    def test_comment_removal_upheld(self):
        comment = PostComment.objects.create(post=self.post, author=self.staff, author_name="Author", content="Practice")
        path = self.report(comment)
        self.remove(path)
        self.assertEqual(self.client.get(self.detail + "comments/").data["comments"], [])
        self.as_user(self.staff)
        self.send(path + "appeal/", {"text": "Review this"})
        self.as_user(self.second)
        self.send(path + "review/", {"decision": "upheld", "message": "Decision stands"})
        comment.refresh_from_db()
        self.assertEqual(comment.status, PostStatus.REMOVED)
        self.assertEqual(self.client.get(self.detail).data["comments_count"], 0)

    def test_failed_audit_rolls_back_removal(self):
        self.report()
        with patch("moderation.services.log_event", side_effect=RuntimeError):
            with self.assertRaises(RuntimeError):
                ModerationService.resolve_report(Report.objects.get().id, self.mod, "content_removed", "Check")
        self.post.refresh_from_db()
        self.assertEqual(self.post.status, PostStatus.PUBLISHED)
        self.assertEqual(Report.objects.get().status, "pending")

    def test_block_applies_to_posts_comments_and_search(self):
        other = CommunityPost.objects.create(author=self.staff, author_name="Other", title_fa="Study", content_fa="Quiz")
        comment = PostComment.objects.create(post=other, author=self.author, author_name="Author", content="Words")
        SearchIndexingService.index_community_post(self.post)
        self.as_user(self.reader)
        self.assertEqual(SearchService.search("Vocabulary", user=self.reader)["total_count"], 1)
        self.send("/api/community/users/block/", {"target_user_id": str(self.author.pk)}, 201)
        self.assertEqual(SearchService.search("Vocabulary", user=self.reader)["total_count"], 0)
        self.assertEqual(self.client.get(self.detail).status_code, 404)
        self.assertEqual(self.client.get(self.detail + "comments/").status_code, 404)
        self.send(self.detail + "reactions/", {}, 404)
        self.send(self.detail + "comments/", {"content": "Reply"}, 400)
        self.send(self.base + "reports/", {"target_id": str(self.post.pk), "reason": "other"}, 400)
        self.send(self.base + "reports/", {"target_id": str(comment.pk), "target_type": "comment", "reason": "other"}, 400)
        self.assertEqual(self.client.get(self.feed).data[0]["comments"], [])
        self.assertEqual(self.client.get(f"{self.feed}{other.pk}/comments/").data["comments"], [])
        self.send(f"/api/community/users/unblock/{self.author.pk}/", {})
        self.assertEqual(self.client.get(self.detail).status_code, 200)
        with override_settings(ENDOORA_COMMUNITY_CLOSED=True):
            self.assertEqual(SearchService.search("Vocabulary", user=self.reader)["total_count"], 0)
            self.send(self.base + "reports/", {"target_id": str(self.post.pk), "reason": "other"}, 403)
        self.remove(self.report())
        self.assertEqual(SearchService.search("Vocabulary", user=self.reader)["total_count"], 0)

    def test_feed_batches_previews_and_counts(self):
        self.as_user(self.reader)
        for n in range(6):
            PostComment.objects.create(post=self.post, author=self.reader, author_name="Reader", content=f"Reply {n}")
        for n in range(8):
            CommunityPost.objects.create(author=self.author, author_name="Author", title_fa=f"Topic {n}", content_fa="Study")
        with self.assertNumQueries(6):
            rows = self.client.get(self.feed).data
        self.assertEqual(len(rows), 9)
        original = next(row for row in rows if row["id"] == str(self.post.id))
        self.assertEqual(original["comments_count"], 6)
        self.assertEqual(len(original["comments"]), 5)

    def test_audience_and_verification(self):
        self.post.audience = "teachers"
        self.post.save()
        self.as_user(self.reader)
        self.assertEqual(self.client.get(self.detail).status_code, 404)
        payload = {"post_type": "teacher_experience", "content_fa": "Exam practice", "title_fa": "Tips"}
        self.reader.role = "teacher"
        self.reader.save()
        self.send(self.feed, payload, 400)
        self.reader.is_teacher_verified = True
        self.reader.save()
        self.assertTrue(self.send(self.feed, payload, 201)["is_verified_teacher"])
