"""Versioned private game cards and drafts, isolated from scores and rankings."""
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Max
from django.utils.dateparse import parse_datetime
from django.utils.timezone import is_aware
from rest_framework import serializers
from rest_framework.response import Response

from .models import SkillPracticeItem
from .skill_games import CAT, SKILLS, TIERS, GameThrottle, GameView
from .skill_replay import check

DRAFT_KEYS = {"draft:" + stage["case"] for levels in CAT.values() for stage in levels.values()}
INTERVALS = (1, 3, 7, 14, 30)
TEXT_FIELDS = {"categoryLabelFa", "sourceTitle", "originalMistake", "correctedText", "explanationFa"}
COUNTERS = {"totalReviews", "consecutiveSuccesses", "lapseCount"}
FIELDS = TEXT_FIELDS | COUNTERS | {
    "id", "category", "boxLevel", "intervalDays", "lastReviewedAt", "nextReviewAt", "createdAt", "isMastered",
}


def valid_text(value, limit):
    return isinstance(value, str) and len(value) <= limit and "\x00" not in value


def validate_item(key, value):
    if key in DRAFT_KEYS:
        check(value is None or valid_text(value, 12000))
        return
    parts = key.split(":", 4)
    check(len(parts) == 5 and parts[0] == "game" and parts[1] in TIERS and parts[2] in SKILLS)
    check(parts[3] in CAT[parts[1]] and parts[4].strip())
    if value is None:
        return
    check(isinstance(value, dict))
    check(value.keys() <= FIELDS and value.get("id") == key and value.get("category") == parts[2])
    check(all(valid_text(value.get(field), 3000) for field in TEXT_FIELDS))
    check(all(type(value.get(k)) is int and 0 <= value[k] <= 10000000 for k in COUNTERS))
    box = value.get("boxLevel")
    check(type(box) is int and 1 <= box <= 5 and value.get("intervalDays") == INTERVALS[box-1])
    check(value.get("isMastered") is (box == 5))
    for field in ("createdAt", "nextReviewAt", "lastReviewedAt"):
        if field == "lastReviewedAt" and field not in value:
            continue
        check(valid_text(value.get(field), 40))
        try:
            dt = parse_datetime(value[field])
        except (ValueError, OverflowError):
            dt = None
        check(dt and is_aware(dt))


class Change(serializers.Serializer):
    key = serializers.CharField(max_length=240, trim_whitespace=False)
    base = serializers.IntegerField(min_value=0)
    value = serializers.JSONField(allow_null=True)

    def validate(self, attrs):
        validate_item(attrs["key"], attrs["value"])
        return attrs


class SyncInput(serializers.Serializer):
    since = serializers.IntegerField(min_value=0)
    changes = Change(many=True, max_length=50)


class PracticeThrottle(GameThrottle):
    scope = "skill_practice"


class PracticeView(GameView):
    throttle_classes = [PracticeThrottle]

    def get(self, request):
        since = serializers.IntegerField(min_value=0).run_validation(request.query_params.get("since", 0))
        items = SkillPracticeItem.objects.filter(learner=request.user)
        # The newest revision is retained even on deletion (a tombstone).
        # A full restore can therefore derive its cursor from the very same read.
        rows = items.order_by("revision").values("revision", "key", "value")
        if since:
            cursor = items.aggregate(last=Max("revision"))["last"] or 0
            if since > cursor:
                since = 0
            # Keep the upper bound for incremental reads racing another device.
            changes = list(rows.filter(revision__gt=since, revision__lte=cursor)) if since < cursor else []
        else:
            changes = list(rows)
            cursor = changes[-1]["revision"] if changes else 0
        return Response({"owner": str(request.user.pk), "cursor": cursor, "conflicts": [],
                         "items": changes})


    @transaction.atomic
    def post(self, request):
        owner = str(request.user.pk)
        check(isinstance(request.data, dict) and request.data.get("owner") == owner, "account_changed")
        form = SyncInput(data=request.data)
        form.is_valid(raise_exception=True)
        since, changes = form.validated_data["since"], form.validated_data["changes"]
        keys = [c["key"] for c in changes]
        check(len(set(keys)) == len(keys))
        # Lock even on first insert so two devices cannot allocate the same revision.
        get_user_model().objects.select_for_update().only("pk").get(pk=owner)
        items = SkillPracticeItem.objects.filter(learner_id=owner)
        cursor = items.aggregate(last=Max("revision"))["last"] or 0
        if since > cursor:
            since = 0
        existing = {row.key: row for row in items.filter(key__in=keys)}
        conflicts = []
        new_count = sum(k not in existing for k in keys)
        if new_count:
            check(items.count() + new_count <= 10000, "practice_full")
        for change in changes:
            key, value = change["key"], change["value"]
            row = existing.get(key)
            if row and row.value == value:
                continue  # Lost response or an identical review.
            if row and row.revision != change["base"]:
                conflicts.append(key)
                continue
            cursor += 1
            if row is None:
                row = SkillPracticeItem(learner_id=owner, key=key)
            row.revision, row.value = cursor, value
            row.save()
        # Return conflicts and retries even if their revisions precede the sync cursor.
        rows = (items.filter(revision__gt=since) | items.filter(key__in=keys)).order_by("revision")
        return Response({"owner": owner, "cursor": cursor, "conflicts": conflicts,
                         "items": list(rows.values("revision", "key", "value"))})
