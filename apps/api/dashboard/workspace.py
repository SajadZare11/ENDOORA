"""Private, unsubmitted learner work. Never publish or analyze on autosave."""
from django.db import transaction
from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import StudyCheckpoint
from .views import require_learner


class Card(serializers.Serializer):
    wordId = serializers.RegexField(r"^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,119}$")
    level = serializers.ChoiceField(choices=["A1", "A2", "B1", "B2", "C1", "C2"])
    boxLevel = serializers.IntegerField(min_value=1, max_value=5)
    intervalDays = serializers.IntegerField(min_value=0, max_value=3650)
    lastReviewedAt = serializers.DateTimeField(required=False)
    nextReviewAt = serializers.DateTimeField()
    addedAt = serializers.DateTimeField()
    consecutiveSuccesses = serializers.IntegerField(min_value=0)
    lapseCount = serializers.IntegerField(min_value=0)
    totalReviews = serializers.IntegerField(min_value=0)
    isMastered = serializers.BooleanField()


class Entry(serializers.Serializer):
    level = serializers.ChoiceField(choices=["A1", "A2", "B1", "B2", "C1", "C2"])
    wordId = serializers.RegexField(r"^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,119}$")
    updated = serializers.IntegerField(min_value=1, max_value=9999999999999)
    card = Card(allow_null=True)

    def validate(self, attrs):
        if attrs["card"] and any(attrs[k] != attrs["card"][k] for k in ("wordId", "level")):
            raise serializers.ValidationError("Card key mismatch")
        return attrs


class Workspace(serializers.Serializer):
    owner = serializers.CharField(max_length=80)
    cards = Entry(many=True, required=False, max_length=2500)
    prompt = serializers.ChoiceField(required=False, choices=[
        "prompt-a1-intro", "prompt-a2-invitation", "prompt-b1-travel", "prompt-b2-opinion",
        "prompt-ielts-task2-opinion", "prompt-ielts-task1-general",
    ])
    text = serializers.CharField(max_length=50000, trim_whitespace=False, allow_blank=True, required=False)
    revision = serializers.IntegerField(min_value=0, required=False)

    def validate(self, attrs):
        if ("cards" in attrs) == ("prompt" in attrs) or (
            "text" in attrs and ("prompt" not in attrs or "revision" not in attrs)
        ):
            raise serializers.ValidationError("Choose one exercise")
        return attrs


class ExerciseWorkspaceView(APIView):
    def post(self, request):
        denied = require_learner(request)
        if denied is not None:
            return denied
        form = Workspace(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.data
        if data["owner"] != str(request.user.pk):
            return Response({"code": "account_changed"}, status=409)
        result = {"owner": data["owner"]}
        with transaction.atomic():
            row, _ = StudyCheckpoint.objects.select_for_update().get_or_create(user=request.user)
            space = row.state.setdefault("workspace", {})
            changed = False
            if "prompt" in data:
                key = data["prompt"]
                draft = space.get(key, {"text": "", "revision": 0})
                if "text" in data and data["text"] != draft["text"]:
                    if draft["revision"] == data["revision"]:
                        draft = {"revision": draft["revision"] + 1, "text": data["text"]}
                        space[key] = draft
                        changed = True
                    else:
                        result["conflict"] = True
                result.update(draft)
            else:
                cards = space.setdefault("cards", {})
                for entry in data["cards"]:
                    key = entry["level"] + ":" + entry["wordId"]
                    if entry["updated"] > cards.get(key, {}).get("updated", 0):
                        cards[key] = entry
                        changed = True
                if len(cards) > 2500:
                    raise serializers.ValidationError("Too many cards")
                result["cards"] = list(cards.values())
            if changed:
                row.save(update_fields=["state"])
        return Response(result, headers={"Cache-Control": "private, no-store"})
