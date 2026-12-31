"""Optional personal study bookmarks. These never award XP, grades or entitlements."""
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import StudyCheckpoint
from .views import require_learner


class PracticeSerializer(serializers.Serializer):
    skill = serializers.ChoiceField(choices=["all", "grammar", "reading", "vocabulary", "listening"])
    level = serializers.ChoiceField(choices=["adaptive", "A1", "A2", "B1", "B2", "C1", "C2"])
    size = serializers.ChoiceField(choices=[5, 10, 15])
    queue = serializers.ListField(child=serializers.IntegerField(min_value=0, max_value=9999), min_length=1, max_length=15)
    answers = serializers.ListField(child=serializers.BooleanField(), max_length=15)
    updated = serializers.IntegerField(min_value=1, max_value=9999999999999)

    def validate(self, data):
        if len(data["queue"]) > data["size"] or len(data["answers"]) > len(data["queue"]):
            raise serializers.ValidationError("Invalid practice cursor.")
        return data


class CheckpointSerializer(serializers.Serializer):
    owner = serializers.CharField(max_length=80)
    stages = serializers.DictField(child=serializers.IntegerField(min_value=1, max_value=3))
    # One timestamp per practiced stage, distinct from placement and test-out credit.
    lessons = serializers.DictField(
        child=serializers.IntegerField(min_value=1, max_value=9999999999999), default=dict,
    )
    goal = serializers.ChoiceField(choices=[5, 10, 15, 30])
    goal_updated = serializers.IntegerField(min_value=0, max_value=9999999999999)
    practice = PracticeSerializer(allow_null=True)
    days = serializers.DictField(child=serializers.ListField(
        child=serializers.ChoiceField(choices=["lesson", "practice", "words", "homework"]), max_length=4,
    ))

    def validate_stages(self, stages):
        if not set(stages).issubset({f"u{unit}-n{node}" for unit in range(1, 16) for node in range(1, 6)}):
            raise serializers.ValidationError("Invalid lesson.")
        return stages

    def validate_days(self, days):
        today = timezone.localdate()
        keep = {(today - timedelta(days=i)).isoformat() for i in range(-1, 14)}
        return {day: values for day, values in days.items() if day in keep}

    def validate(self, data):
        if not data["lessons"].keys() <= data["stages"].keys():
            raise serializers.ValidationError({"lessons": "Expected completed stages."})
        return data


class StudyCheckpointView(APIView):
    def post(self, request):
        denied = require_learner(request)
        if denied is not None:
            return denied
        form = CheckpointSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.validated_data
        if data["owner"] != str(request.user.pk):
            return Response({"code": "account_changed"}, status=409)

        # Monotone merges let a previously offline browser rejoin without
        # undoing completed lessons or replacing newer settings.
        with transaction.atomic():
            row, _ = StudyCheckpoint.objects.select_for_update().get_or_create(user=request.user)
            previous = row.state
            for key, stars in previous.get("stages", {}).items():
                data["stages"][key] = max(stars, data["stages"].get(key, 0))
            for key, timestamp in previous.get("lessons", {}).items():
                data["lessons"][key] = max(timestamp, data["lessons"].get(key, 0))
            for day, tasks in form.validate_days(previous.get("days", {})).items():
                data["days"][day] = sorted(set(tasks + data["days"].get(day, [])))
            if previous.get("goal_updated", -1) >= data["goal_updated"]:
                data["goal"] = previous["goal"]
                data["goal_updated"] = previous["goal_updated"]
            old = previous.get("practice")
            new = data["practice"]
            if old and (not new or old["updated"] >= new["updated"]):
                data["practice"] = old
            # Keep private exercise content out of the general progress response.
            if data != {k: v for k, v in previous.items() if k != "workspace"}:
                row.state = {**data, "workspace": previous.get("workspace", {})}
                row.save(update_fields=["state"])

        submitted = request.user.placement_results.filter(session__status="submitted")
        history = list(submitted.order_by("-created_at").values("cefr_level", "created_at")[:2])
        # A lower retest never removes previously credited stages.
        credit = submitted.order_by("-cefr_level").values_list("cefr_level", flat=True).first()
        return Response(
            {**data, "placement": history[0]["cefr_level"] if history else None,
             "placement_credit": credit,
             "assessments": history},
            headers={"Cache-Control": "private, no-store"},
        )
