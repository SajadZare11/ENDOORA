from decimal import Decimal, InvalidOperation
from django.core.exceptions import PermissionDenied, ValidationError
from django.db.models import Count, Q, Sum
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from accounts.models import User
from ledger.models import (
    CommissionAuditLog,
    CommissionProductType,
    CommissionRule,
    FirstSessionCommissionWaiver,
    FirstSessionWaiverStatus,
    PlatformCommissionConfig,
    TeacherCommissionOverride,
    TeacherPayableLedgerEntry,
    TeacherTaxIdentity,
)
from ledger.payouts import (
    compute_teacher_ledger_balances,
    generate_reconciliation_report,
    generate_teacher_statement,
    get_platform_commission_config,
    hash_national_id,
    mask_national_id,
    mask_sheba,
    process_admin_payout_dual_control,
    record_commission_audit,
    request_payout_with_ledger,
    resolve_commission_for_booking,
)
from ledger.serializers import (
    AdminPayoutActionInputSerializer,
    CommissionAuditLogSerializer,
    CommissionRuleSerializer,
    FirstSessionCommissionWaiverSerializer,
    LedgerPayoutRequestSerializer,
    PlatformCommissionConfigSerializer,
    TeacherCommissionOverrideSerializer,
    TeacherPayableLedgerEntrySerializer,
    TeacherTaxIdentitySerializer,
)
from marketplace.models import TeacherPayoutRequest


class TeacherLedgerBalanceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != User.Role.TEACHER:
            return Response(
                {"detail": "تنها مدرسان مجاز به دسترسی به حساب مالی تدریس هستند."},
                status=status.HTTP_403_FORBIDDEN,
            )
        balances = compute_teacher_ledger_balances(request.user)
        return Response(balances)


class TeacherStatementView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != User.Role.TEACHER:
            return Response(
                {"detail": "تنها مدرسان مجاز به دسترسی به صورت‌حساب مالی هستند."},
                status=status.HTTP_403_FORBIDDEN,
            )

        from_date = request.query_params.get("from_date")
        to_date = request.query_params.get("to_date")
        statement = generate_teacher_statement(
            teacher=request.user,
            from_date=from_date,
            to_date=to_date,
        )
        return Response(statement)


class TeacherPayoutListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != User.Role.TEACHER:
            return Response(
                {"detail": "تنها مدرسان به تاریخچه تسویه حساب دسترسی دارند."},
                status=status.HTTP_403_FORBIDDEN,
            )
        payouts = TeacherPayoutRequest.objects.filter(teacher=request.user).order_by("-created_at")
        serializer = LedgerPayoutRequestSerializer(payouts, many=True)
        return Response(serializer.data)

    def post(self, request):
        if request.user.role != User.Role.TEACHER:
            return Response(
                {"detail": "تنها مدرسان مجاز به ثبت درخواست تسویه هستند."},
                status=status.HTTP_403_FORBIDDEN,
            )

        amount_toman = request.data.get("amount_toman")
        bank_shaba_number = request.data.get("bank_shaba_number", "")
        account_holder_name = request.data.get("account_holder_name", "")
        bank_name = request.data.get("bank_name", "")

        if not amount_toman or not bank_shaba_number:
            return Response(
                {"detail": "مبلغ تسویه و شماره شبا الزامی هستند."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            payout = request_payout_with_ledger(
                teacher=request.user,
                amount_toman=amount_toman,
                bank_shaba_number=bank_shaba_number,
                account_holder_name=account_holder_name,
                bank_name=bank_name,
            )
            serializer = LedgerPayoutRequestSerializer(payout)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except (ValidationError, PermissionDenied) as exc:
            msg = exc.message if hasattr(exc, "message") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)


class TeacherTaxIdentityView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != User.Role.TEACHER:
            return Response(
                {"detail": "تنها مدرسان مجاز به مشاهده اطلاعات مالیاتی هستند."},
                status=status.HTTP_403_FORBIDDEN,
            )
        identity, _ = TeacherTaxIdentity.objects.get_or_create(teacher=request.user)
        serializer = TeacherTaxIdentitySerializer(identity)
        return Response(serializer.data)

    def put(self, request):
        if request.user.role != User.Role.TEACHER:
            return Response(
                {"detail": "تنها مدرسان مجاز به به‌روزرسانی اطلاعات مالیاتی هستند."},
                status=status.HTTP_403_FORBIDDEN,
            )
        identity, _ = TeacherTaxIdentity.objects.get_or_create(teacher=request.user)

        national_id = request.data.get("national_id", "")
        if national_id:
            identity.national_id_masked = mask_national_id(national_id)
            identity.national_id_hash = hash_national_id(national_id)

        if "tax_file_number" in request.data:
            identity.tax_file_number = request.data["tax_file_number"].strip()
        if "is_tax_exempt" in request.data:
            identity.is_tax_exempt = bool(request.data["is_tax_exempt"])
        if "bank_shaba_number" in request.data:
            identity.bank_shaba_number = request.data["bank_shaba_number"].strip().upper()
        if "bank_name" in request.data:
            identity.bank_name = request.data["bank_name"].strip()
        if "account_holder_name" in request.data:
            identity.account_holder_name = request.data["account_holder_name"].strip()

        identity.save()
        serializer = TeacherTaxIdentitySerializer(identity)
        return Response(serializer.data)


# ---------------------------------------------------------------------------
# Admin Treasury & Financial Operations Endpoints
# ---------------------------------------------------------------------------

class AdminReconciliationView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        from_date = request.query_params.get("from_date")
        to_date = request.query_params.get("to_date")
        report = generate_reconciliation_report(from_date=from_date, to_date=to_date)
        return Response(report)


class AdminPayoutQueueView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        status_filter = request.query_params.get("status")
        qs = TeacherPayoutRequest.objects.all().order_by("-created_at")
        if status_filter:
            qs = qs.filter(status=status_filter)
        serializer = LedgerPayoutRequestSerializer(qs[:100], many=True)
        return Response(serializer.data)


class AdminPayoutActionView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, payout_id):
        input_serializer = AdminPayoutActionInputSerializer(data=request.data)
        if not input_serializer.is_valid():
            return Response(input_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = input_serializer.validated_data
        try:
            payout = process_admin_payout_dual_control(
                admin_user=request.user,
                payout_id=payout_id,
                action=data["action"],
                bank_transfer_reference=data.get("bank_transfer_reference", ""),
                transfer_date=data.get("transfer_date"),
                notes=data.get("notes", ""),
                rejection_reason=data.get("rejection_reason", ""),
            )
            serializer = LedgerPayoutRequestSerializer(payout)
            return Response(serializer.data)
        except (ValidationError, PermissionDenied) as exc:
            msg = exc.message if hasattr(exc, "message") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)


class AdminCommissionRuleViewSet(ModelViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = CommissionRuleSerializer
    queryset = CommissionRule.objects.all().order_by("-priority", "-effective_from")

    def _snapshot(self, rule: CommissionRule) -> dict:
        return {
            "name": rule.name,
            "product_type": rule.product_type,
            "rate_percentage": str(rule.rate_percentage),
            "fixed_fee_toman": int(rule.fixed_fee_toman),
            "priority": rule.priority,
            "is_active": rule.is_active,
            "effective_from": rule.effective_from.isoformat() if rule.effective_from else None,
            "effective_to": rule.effective_to.isoformat() if rule.effective_to else None,
        }

    def perform_create(self, serializer):
        rule = serializer.save()
        record_commission_audit(
            actor=self.request.user,
            target_type="commission_rule",
            target_id=str(rule.id),
            action="created",
            previous_value={},
            new_value=self._snapshot(rule),
            reason=rule.description,
        )

    def perform_update(self, serializer):
        prev = self._snapshot(serializer.instance)
        rule = serializer.save()
        new_val = self._snapshot(rule)
        action = "toggled" if prev["is_active"] != new_val["is_active"] and prev["rate_percentage"] == new_val["rate_percentage"] else "updated"
        record_commission_audit(
            actor=self.request.user,
            target_type="commission_rule",
            target_id=str(rule.id),
            action=action,
            previous_value=prev,
            new_value=new_val,
            reason=self.request.data.get("reason", "") or rule.description,
        )

    def perform_destroy(self, instance):
        prev = self._snapshot(instance)
        rule_id = str(instance.id)
        instance.delete()
        record_commission_audit(
            actor=self.request.user,
            target_type="commission_rule",
            target_id=rule_id,
            action="deleted",
            previous_value=prev,
            new_value={},
            reason="حذف قانون کارمزد از پنل ادمین",
        )


class AdminCommissionConfigView(APIView):
    permission_classes = [IsAdminUser]

    def _snapshot(self, cfg: PlatformCommissionConfig) -> dict:
        return {
            "default_commission_rate_percent": str(cfg.default_commission_rate_percent),
            "first_session_waiver_enabled": cfg.first_session_waiver_enabled,
            "max_teacher_cancel_waiver_releases": cfg.max_teacher_cancel_waiver_releases,
            "dispute_window_hours": cfg.dispute_window_hours,
            "minimum_payout_toman": int(cfg.minimum_payout_toman),
            "split_payment_enabled": cfg.split_payment_enabled,
            "split_payment_provider": cfg.split_payment_provider,
        }

    def get(self, request):
        cfg = get_platform_commission_config()
        return Response(PlatformCommissionConfigSerializer(cfg).data)

    def patch(self, request):
        cfg = get_platform_commission_config()
        prev = self._snapshot(cfg)
        serializer = PlatformCommissionConfigSerializer(cfg, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        updated_cfg = serializer.save(updated_by=request.user)

        # Keep fallback general rule (priority 0) synced with platform default if present
        CommissionRule.objects.filter(
            name="قانون پایه کارمزد مارکت‌پلیس",
            product_type=CommissionProductType.GENERAL,
            priority=0,
        ).update(rate_percentage=updated_cfg.default_commission_rate_percent)

        record_commission_audit(
            actor=request.user,
            target_type="platform_config",
            target_id="default",
            action="updated",
            previous_value=prev,
            new_value=self._snapshot(updated_cfg),
            reason=str(request.data.get("reason", "")).strip(),
        )
        return Response(PlatformCommissionConfigSerializer(updated_cfg).data)


class AdminCommissionQuickAdjustView(APIView):
    """
    Quickly increment/decrement or set the platform default commission rate from Admin (+/- controls).
    """
    permission_classes = [IsAdminUser]

    def post(self, request):
        cfg = get_platform_commission_config()
        prev_rate = cfg.default_commission_rate_percent

        raw_delta = request.data.get("delta")
        raw_rate = request.data.get("rate_percentage")
        reason = str(request.data.get("reason", "")).strip()

        try:
            if raw_rate is not None and raw_rate != "":
                new_rate = Decimal(str(raw_rate))
            elif raw_delta is not None and raw_delta != "":
                new_rate = prev_rate + Decimal(str(raw_delta))
            else:
                return Response(
                    {"detail": "مقدار delta یا rate_percentage الزامی است."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        except (InvalidOperation, ValueError):
            return Response({"detail": "عدد واردشده معتبر نیست."}, status=status.HTTP_400_BAD_REQUEST)

        new_rate = max(Decimal("0.00"), min(Decimal("100.00"), new_rate.quantize(Decimal("0.01"))))

        cfg.default_commission_rate_percent = new_rate
        cfg.updated_by = request.user
        cfg.save(update_fields=["default_commission_rate_percent", "updated_by", "updated_at"])

        CommissionRule.objects.filter(
            name="قانون پایه کارمزد مارکت‌پلیس",
            product_type=CommissionProductType.GENERAL,
            priority=0,
        ).update(rate_percentage=new_rate)

        record_commission_audit(
            actor=request.user,
            target_type="platform_config",
            target_id="default",
            action="quick_adjusted",
            previous_value={"default_commission_rate_percent": str(prev_rate)},
            new_value={"default_commission_rate_percent": str(new_rate)},
            reason=reason or f"تغییر سریع نرخ پایه از {prev_rate}٪ به {new_rate}٪",
        )
        return Response(PlatformCommissionConfigSerializer(cfg).data)


class AdminTeacherCommissionOverrideViewSet(ModelViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = TeacherCommissionOverrideSerializer
    queryset = TeacherCommissionOverride.objects.select_related("teacher", "created_by").order_by("-created_at")

    def _snapshot(self, obj: TeacherCommissionOverride) -> dict:
        return {
            "teacher_id": str(obj.teacher_id),
            "teacher_email": obj.teacher.email,
            "rate_percentage": str(obj.rate_percentage),
            "fixed_fee_toman": int(obj.fixed_fee_toman),
            "is_active": obj.is_active,
            "effective_from": obj.effective_from.isoformat() if obj.effective_from else None,
            "effective_to": obj.effective_to.isoformat() if obj.effective_to else None,
        }

    def perform_create(self, serializer):
        obj = serializer.save(created_by=self.request.user)
        record_commission_audit(
            actor=self.request.user,
            target_type="teacher_override",
            target_id=str(obj.id),
            action="created",
            previous_value={},
            new_value=self._snapshot(obj),
            reason=obj.reason,
        )

    def perform_update(self, serializer):
        prev = self._snapshot(serializer.instance)
        obj = serializer.save()
        record_commission_audit(
            actor=self.request.user,
            target_type="teacher_override",
            target_id=str(obj.id),
            action="updated",
            previous_value=prev,
            new_value=self._snapshot(obj),
            reason=obj.reason,
        )

    def perform_destroy(self, instance):
        prev = self._snapshot(instance)
        oid = str(instance.id)
        instance.delete()
        record_commission_audit(
            actor=self.request.user,
            target_type="teacher_override",
            target_id=oid,
            action="deleted",
            previous_value=prev,
            new_value={},
            reason="حذف نرخ اختصاصی مدرس",
        )


class AdminCommissionAuditLogListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        logs = CommissionAuditLog.objects.select_related("actor").order_by("-created_at")[:100]
        return Response(CommissionAuditLogSerializer(logs, many=True).data)


class AdminFirstSessionWaiverListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        status_filter = request.query_params.get("status")
        qs = FirstSessionCommissionWaiver.objects.select_related("teacher", "learner", "booking").order_by("-created_at")

        agg = FirstSessionCommissionWaiver.objects.aggregate(
            total_waived_toman=Sum("waived_commission_toman"),
        )
        summary = {
            "total_count": FirstSessionCommissionWaiver.objects.count(),
            "active_count": FirstSessionCommissionWaiver.objects.filter(status=FirstSessionWaiverStatus.ACTIVE).count(),
            "consumed_count": FirstSessionCommissionWaiver.objects.filter(status=FirstSessionWaiverStatus.CONSUMED).count(),
            "released_count": FirstSessionCommissionWaiver.objects.filter(
                status=FirstSessionWaiverStatus.RELEASED_BY_TEACHER_CANCEL
            ).count(),
            "total_waived_toman": int(agg["total_waived_toman"] or 0),
            "flagged_pairs_count": (
                FirstSessionCommissionWaiver.objects.filter(
                    status=FirstSessionWaiverStatus.RELEASED_BY_TEACHER_CANCEL
                )
                .values("teacher_id", "learner_id")
                .annotate(c=Count("id"))
                .filter(c__gte=1)
                .count()
            ),
        }

        if status_filter and status_filter != "all":
            qs = qs.filter(status=status_filter)

        return Response(
            {
                "summary": summary,
                "items": FirstSessionCommissionWaiverSerializer(qs[:100], many=True).data,
            }
        )


class AdminTeacherLookupView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        q = (request.query_params.get("q") or "").strip()
        qs = User.objects.filter(role=User.Role.TEACHER).order_by("-date_joined")
        if q:
            qs = qs.filter(
                Q(email__icontains=q) | Q(first_name__icontains=q) | Q(last_name__icontains=q)
            )
        results = [
            {
                "id": str(u.id),
                "name": u.get_full_name() or u.email,
                "email": u.email,
            }
            for u in qs[:50]
        ]
        return Response(results)


class TeacherCommissionPreviewView(APIView):
    """
    Live commission calculator & transparency endpoint for teachers.
    Shows effective commission rate, whether 0% first-session waiver applies for a given learner,
    net earnings, and split-payment Shaba readiness.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != User.Role.TEACHER and not request.user.is_staff:
            return Response(
                {"detail": "تنها مدرسان به پیش‌نمایش کارمزد تدریس دسترسی دارند."},
                status=status.HTTP_403_FORBIDDEN,
            )

        raw_gross = request.query_params.get("gross_toman", "500000")
        product_type = request.query_params.get("product_type", CommissionProductType.SESSION_1ON1)
        learner_id = request.query_params.get("learner_id")
        request_id = request.query_params.get("request_id")

        try:
            gross = max(Decimal("0"), Decimal(str(raw_gross)))
        except (InvalidOperation, ValueError):
            gross = Decimal("500000")

        learner = None
        if learner_id:
            learner = User.objects.filter(id=learner_id).first()
        elif request_id:
            from marketplace.models import MarketplaceRequest
            mkt_req = MarketplaceRequest.objects.select_related("learner").filter(id=request_id).first()
            if mkt_req:
                learner = mkt_req.learner

        resolved = resolve_commission_for_booking(
            teacher=request.user,
            learner=learner,
            product_type=product_type,
            gross_amount_toman=gross,
            claim_first_session_waiver=False,
        )

        source_labels = {
            "first_session_waiver": "معافیت ۰٪ اولین جلسه با این زبان‌آموز",
            "teacher_override": "نرخ اختصاصی مدرس",
            "teacher_invite": "شاگرد دعوت‌شده با لینک اختصاصی شما (۳٪)",
            "platform_lead_tier1": "شاگرد ایندورا — پله ۱ (جلسه ۱ و ۲: ۲۰٪)",
            "platform_lead_tier2": "شاگرد ایندورا — پله ۲ (جلسه ۳ تا ۸: ۱۵٪)",
            "platform_lead_tier3": "شاگرد ایندورا — پله ۳ (جلسه ۹ به بعد: ۱۰٪)",
            "product_rule": "تعرفه نوع کلاس",
            "general_rule": "نرخ عمومی پلتفرم",
            "platform_default": "نرخ پایه پلتفرم",
        }

        return Response(
            {
                "gross_toman": int(resolved["gross_amount_toman"]),
                "rate_percentage": float(resolved["rate_percentage"]),
                "standard_rate_percentage": float(resolved["standard_rate_percentage"]),
                "fixed_fee_toman": int(resolved["fixed_fee_toman"]),
                "commission_toman": int(resolved["commission_toman"]),
                "teacher_net_toman": int(resolved["teacher_net_toman"]),
                "commission_source": resolved["commission_source"],
                "commission_source_label": source_labels.get(resolved["commission_source"], "نرخ استاندارد"),
                "acquisition_channel": resolved.get("acquisition_channel", "platform_lead"),
                "completed_sessions_count": resolved.get("completed_sessions_count", 0),
                "is_first_session_waiver": resolved["is_first_session_waiver"],
                "waived_commission_toman": int(resolved["waived_commission_toman"]),
                "first_session_waiver_enabled": resolved["first_session_waiver_enabled"],
                "tiered_commission_enabled": resolved.get("tiered_commission_enabled", True),
                "dispute_window_hours": resolved["dispute_window_hours"],
                "split_payment_metadata": resolved["split_payment_metadata"],
            }
        )


class TeacherInviteLinkView(APIView):
    """
    GET /api/ledger/teacher/invite-link/
    Returns the teacher's permanent 3% invite code, shareable URL path, and attribution stats.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from ledger.models import AcquisitionChannel, TeacherLearnerAttribution
        from ledger.payouts import get_or_create_teacher_invite_code

        if request.user.role != User.Role.TEACHER and not request.user.is_staff:
            return Response(
                {"detail": "فقط مدرسان به لینک دعوت اختصاصی دسترسی دارند."},
                status=status.HTTP_403_FORBIDDEN,
            )

        invite_obj = get_or_create_teacher_invite_code(request.user)
        cfg = get_platform_commission_config()
        invited_count = TeacherLearnerAttribution.objects.filter(
            teacher=request.user,
            channel=AcquisitionChannel.TEACHER_INVITE,
        ).count()
        platform_count = TeacherLearnerAttribution.objects.filter(
            teacher=request.user,
            channel=AcquisitionChannel.PLATFORM_LEAD,
        ).count()

        return Response(
            {
                "code": invite_obj.code,
                "teacher_id": str(request.user.id),
                "share_path": f"/teachers/{request.user.id}?invite={invite_obj.code}",
                "register_path": f"/auth/register?teacher_invite={invite_obj.code}&next=/teachers/{request.user.id}",
                "invited_learners_count": invited_count,
                "platform_learners_count": platform_count,
                "rates": {
                    "teacher_invite_percent": float(cfg.teacher_invite_rate_percent),
                    "tier1_percent": float(cfg.tier1_rate_percent),
                    "tier2_percent": float(cfg.tier2_rate_percent),
                    "tier3_percent": float(cfg.tier3_rate_percent),
                    "tiered_commission_enabled": cfg.tiered_commission_enabled,
                },
            }
        )


class ClaimTeacherInviteView(APIView):
    """
    POST /api/ledger/teacher/invite-link/claim/
    Locks the authenticated learner to the teacher's 3% invite channel (anti-gaming first-touch lock).
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        from ledger.payouts import claim_teacher_invite_attribution

        invite_code = str(request.data.get("invite_code") or request.data.get("code") or "").strip()
        try:
            res = claim_teacher_invite_attribution(learner=request.user, invite_code=invite_code)
            return Response(
                {
                    "channel": res["channel"],
                    "teacher_id": res["teacher_id"],
                    "teacher_name": res["teacher_name"],
                    "commission_rate_percent": res["commission_rate_percent"],
                    "created": res["created"],
                    "anti_gaming_blocked": res["anti_gaming_blocked"],
                    "message": res["message"],
                }
            )
        except ValidationError as exc:
            msg = exc.message if hasattr(exc, "message") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)
