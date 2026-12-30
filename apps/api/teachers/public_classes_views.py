from __future__ import annotations

from django.shortcuts import get_object_or_404
from rest_framework import serializers, status
from rest_framework.authentication import SessionAuthentication
from rest_framework.response import Response
from rest_framework.views import APIView

from teachers.models import TeacherClass
from teachers.public_classes_service import (
    admin_list_public_classes,
    admin_review_public_class,
    enroll_in_public_class,
    join_public_class_waitlist,
    leave_public_class_waitlist,
    list_my_enrolled_public_classes,
    list_public_catalog_classes,
    teacher_public_class_action,
)
from teachers.serializers import PublicClassWaitlistSerializer, TeacherClassSerializer
from teachers.views import require_authenticated, require_teacher


def _require_admin(request) -> Response | None:
    auth_err = require_authenticated(request)
    if auth_err is not None:
        return auth_err
    user = request.user
    if not (
        getattr(user, "is_staff", False)
        or getattr(user, "is_superuser", False)
        or getattr(user, "role", "") == "administrator"
    ):
        return Response(
            {
                "detail": "دسترسی فقط برای مدیران مجاز است.",
                "code": "admin_required",
            },
            status=status.HTTP_403_FORBIDDEN,
        )
    return None


class PublicEnrollInputSerializer(serializers.Serializer):
    student_notes = serializers.CharField(required=False, default="", allow_blank=True, max_length=1500)
    gateway_provider = serializers.ChoiceField(
        choices=("zarinpal", "sandbox", "wallet"),
        required=False,
        default="zarinpal",
    )
    callback_url = serializers.CharField(required=False, default="/checkout/callback", allow_blank=True, max_length=500)
    idempotency_key = serializers.CharField(required=False, default="", allow_blank=True, max_length=128)


class PublicWaitlistInputSerializer(serializers.Serializer):
    student_notes = serializers.CharField(required=False, default="", allow_blank=True, max_length=1000)


class TeacherPublicActionInputSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=("submit_review", "close", "reopen"))


class AdminPublicReviewInputSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=("approve", "request_changes", "reject", "suspend"))
    feedback = serializers.CharField(required=False, default="", allow_blank=True, max_length=2000)


class PublicClassCatalogView(APIView):
    """Public live catalog of admin-approved courses from 3-stage verified teachers (/classes)."""
    authentication_classes = [SessionAuthentication]
    permission_classes = []

    def get(self, request):
        category = request.query_params.get("category")
        class_format = request.query_params.get("format")
        search_query = request.query_params.get("q") or request.query_params.get("search")
        payload = list_public_catalog_classes(
            user=request.user if getattr(request.user, "is_authenticated", False) else None,
            category=category,
            class_format=class_format,
            search_query=search_query,
        )
        return Response(payload)


class MyPublicEnrollmentsView(APIView):
    """Returns active public class enrollments for the currently signed-in learner."""
    authentication_classes = [SessionAuthentication]
    permission_classes = []

    def get(self, request):
        if not request.user or not getattr(request.user, "is_authenticated", False):
            return Response({"authenticated": False, "enrollments": []})
        enrollments = list_my_enrolled_public_classes(request.user)
        return Response({"authenticated": True, "enrollments": enrollments})


class PublicClassEnrollView(APIView):
    """Seat reservation & payment initiation (or instant enrollment for free courses)."""
    authentication_classes = [SessionAuthentication]
    permission_classes = []

    def post(self, request, pk):
        auth_err = require_authenticated(request)
        if auth_err is not None:
            return auth_err

        ser = PublicEnrollInputSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data

        result = enroll_in_public_class(
            learner=request.user,
            class_id=str(pk),
            student_notes=data.get("student_notes", ""),
            gateway_provider=data.get("gateway_provider", "zarinpal"),
            callback_url=data.get("callback_url", "/checkout/callback"),
            idempotency_key=data.get("idempotency_key", ""),
        )
        return Response(result, status=status.HTTP_200_OK)


class PublicClassWaitlistView(APIView):
    """Join or leave the waitlist for a full public course."""
    authentication_classes = [SessionAuthentication]
    permission_classes = []

    def post(self, request, pk):
        auth_err = require_authenticated(request)
        if auth_err is not None:
            return auth_err

        ser = PublicWaitlistInputSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        entry = join_public_class_waitlist(
            learner=request.user,
            class_id=str(pk),
            student_notes=ser.validated_data.get("student_notes", ""),
        )
        return Response(
            {
                "waitlisted": True,
                "entry": PublicClassWaitlistSerializer(entry).data,
                "message_fa": "شما با موفقیت در لیست انتظار این دوره ثبت شدید.",
            },
            status=status.HTTP_201_CREATED,
        )

    def delete(self, request, pk):
        auth_err = require_authenticated(request)
        if auth_err is not None:
            return auth_err
        removed = leave_public_class_waitlist(learner=request.user, class_id=str(pk))
        return Response({"removed": removed})


class TeacherClassWaitlistView(APIView):
    """Allows the owning teacher to inspect learners waiting for a seat in their public class."""
    authentication_classes = [SessionAuthentication]
    permission_classes = []

    def get(self, request, pk):
        err = require_teacher(request)
        if err is not None:
            return err

        cls = get_object_or_404(
            TeacherClass.objects.prefetch_related("waitlist_entries__learner"),
            id=pk,
            teacher=request.user,
        )
        entries = PublicClassWaitlistSerializer(cls.waitlist_entries.all(), many=True).data
        return Response({"class_id": str(cls.id), "count": len(entries), "waitlist": entries})


class TeacherClassPublicActionView(APIView):
    """Allows teacher to submit draft for review, close registration, or reopen a closed public course."""
    authentication_classes = [SessionAuthentication]
    permission_classes = []

    def post(self, request, pk):
        err = require_teacher(request)
        if err is not None:
            return err

        ser = TeacherPublicActionInputSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        cls = teacher_public_class_action(
            teacher=request.user,
            class_id=str(pk),
            action=ser.validated_data["action"],
        )
        return Response(TeacherClassSerializer(cls).data)


class AdminPublicClassListView(APIView):
    """Admin moderation queue for public teacher courses (/admin/marketplace)."""
    authentication_classes = [SessionAuthentication]
    permission_classes = []

    def get(self, request):
        err = _require_admin(request)
        if err is not None:
            return err

        status_filter = request.query_params.get("status")
        search_query = request.query_params.get("q") or request.query_params.get("search")
        payload = admin_list_public_classes(
            admin_user=request.user,
            status_filter=status_filter,
            search_query=search_query,
        )
        return Response(payload)


class AdminPublicClassReviewView(APIView):
    """Admin approves, requests changes, rejects, or suspends a teacher's public course."""
    authentication_classes = [SessionAuthentication]
    permission_classes = []

    def post(self, request, pk):
        err = _require_admin(request)
        if err is not None:
            return err

        ser = AdminPublicReviewInputSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        cls = admin_review_public_class(
            admin_user=request.user,
            class_id=str(pk),
            action=ser.validated_data["action"],
            feedback=ser.validated_data.get("feedback", ""),
        )
        return Response(
            {
                "course": TeacherClassSerializer(cls).data,
                "message_fa": f"وضعیت دوره به «{cls.get_public_status_display()}» به‌روزرسانی شد.",
            }
        )
