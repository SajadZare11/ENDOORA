from datetime import timedelta
from decimal import Decimal

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from ledger.models import (
    AcquisitionChannel,
    PlatformCommissionConfig,
    TeacherLearnerAttribution,
)
from ledger.payouts import (
    claim_teacher_invite_attribution,
    get_or_create_teacher_invite_code,
    resolve_commission_for_booking,
)
from marketplace.models import (
    BookingStatus,
    RequestSkill,
    SessionBooking,
    SessionFormat,
)


class Phase4DecliningCommissionAndInviteTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.teacher = User.objects.create_user(
            email="p4_teacher@endoora.com",
            password="TeacherPassword123!",
            role=User.Role.TEACHER,
            first_name="Sara",
            last_name="Mentor",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.learner_platform = User.objects.create_user(
            email="p4_learner_platform@endoora.com",
            password="LearnerPassword123!",
            role=User.Role.LEARNER,
            first_name="Reza",
            last_name="Platform",
        )
        self.learner_invited = User.objects.create_user(
            email="p4_learner_invited@endoora.com",
            password="LearnerPassword123!",
            role=User.Role.LEARNER,
            first_name="Neda",
            last_name="Invited",
        )

    def _create_completed_session(self, learner, offset_hours: int):
        now = timezone.now() - timedelta(hours=offset_hours)
        return SessionBooking.objects.create(
            learner=learner,
            teacher=self.teacher,
            target_skill=RequestSkill.SPEAKING,
            online_format=SessionFormat.VIDEO,
            scheduled_start=now,
            scheduled_end=now + timedelta(minutes=45),
            rate_toman=Decimal("400000"),
            status=BookingStatus.COMPLETED,
            is_paid=True,
        )

    def test_default_config_enables_tiered_and_disables_first_session_waiver(self):
        cfg = PlatformCommissionConfig.get_solo()
        self.assertTrue(cfg.tiered_commission_enabled)
        self.assertFalse(cfg.first_session_waiver_enabled)
        self.assertEqual(cfg.tier1_rate_percent, Decimal("20.00"))
        self.assertEqual(cfg.tier2_rate_percent, Decimal("15.00"))
        self.assertEqual(cfg.tier3_rate_percent, Decimal("10.00"))
        self.assertEqual(cfg.teacher_invite_rate_percent, Decimal("3.00"))

    def test_platform_lead_declining_tiers_20_15_10(self):
        # Session 1 -> 20%
        r1 = resolve_commission_for_booking(
            teacher=self.teacher,
            learner=self.learner_platform,
            gross_amount_toman=Decimal("400000"),
        )
        self.assertEqual(r1["rate_percentage"], Decimal("20.00"))
        self.assertEqual(r1["commission_source"], "platform_lead_tier1")
        self.assertEqual(r1["commission_toman"], Decimal("80000"))
        self.assertEqual(r1["teacher_net_toman"], Decimal("320000"))

        # Complete 1 session -> Session 2 is STILL 20%
        self._create_completed_session(self.learner_platform, 24)
        r2 = resolve_commission_for_booking(
            teacher=self.teacher,
            learner=self.learner_platform,
            gross_amount_toman=Decimal("400000"),
        )
        self.assertEqual(r2["rate_percentage"], Decimal("20.00"))
        self.assertEqual(r2["commission_source"], "platform_lead_tier1")

        # Complete 2nd session -> Session 3 drops to 15%
        self._create_completed_session(self.learner_platform, 20)
        r3 = resolve_commission_for_booking(
            teacher=self.teacher,
            learner=self.learner_platform,
            gross_amount_toman=Decimal("400000"),
        )
        self.assertEqual(r3["rate_percentage"], Decimal("15.00"))
        self.assertEqual(r3["commission_source"], "platform_lead_tier2")
        self.assertEqual(r3["commission_toman"], Decimal("60000"))

        # Complete 6 more (total 8 completed) -> Session 9 drops to 10%
        for i in range(6):
            self._create_completed_session(self.learner_platform, 18 - i)
        r9 = resolve_commission_for_booking(
            teacher=self.teacher,
            learner=self.learner_platform,
            gross_amount_toman=Decimal("400000"),
        )
        self.assertEqual(r9["rate_percentage"], Decimal("10.00"))
        self.assertEqual(r9["commission_source"], "platform_lead_tier3")
        self.assertEqual(r9["commission_toman"], Decimal("40000"))
        self.assertEqual(r9["teacher_net_toman"], Decimal("360000"))

    def test_teacher_invite_gives_3_percent_and_blocks_post_booking_gaming(self):
        invite = get_or_create_teacher_invite_code(self.teacher)
        self.assertTrue(invite.code.startswith("TCH-"))

        # Clean learner claims teacher invite -> permanently locked at 3%
        res = claim_teacher_invite_attribution(self.learner_invited, invite.code)
        self.assertEqual(res["channel"], AcquisitionChannel.TEACHER_INVITE)
        self.assertFalse(res["anti_gaming_blocked"])

        r_inv = resolve_commission_for_booking(
            teacher=self.teacher,
            learner=self.learner_invited,
            gross_amount_toman=Decimal("400000"),
        )
        self.assertEqual(r_inv["rate_percentage"], Decimal("3.00"))
        self.assertEqual(r_inv["commission_source"], "teacher_invite")
        self.assertEqual(r_inv["commission_toman"], Decimal("12000"))
        self.assertEqual(r_inv["teacher_net_toman"], Decimal("388000"))

        # Anti-gaming: learner_platform already had a session with teacher -> cannot downgrade to 3%
        self._create_completed_session(self.learner_platform, 10)
        res_block = claim_teacher_invite_attribution(self.learner_platform, invite.code)
        self.assertEqual(res_block["channel"], AcquisitionChannel.PLATFORM_LEAD)
        self.assertTrue(res_block["anti_gaming_blocked"])

        attr = TeacherLearnerAttribution.objects.get(teacher=self.teacher, learner=self.learner_platform)
        self.assertEqual(attr.channel, AcquisitionChannel.PLATFORM_LEAD)

    def test_teacher_invite_link_and_claim_api_endpoints(self):
        self.client.force_authenticate(user=self.teacher)
        resp = self.client.get("/api/ledger/teacher/invite-link/")
        self.assertEqual(resp.status_code, 200)
        code = resp.data["code"]
        self.assertTrue(code.startswith("TCH-"))
        self.assertEqual(resp.data["rates"]["teacher_invite_percent"], 3.0)
        self.assertEqual(resp.data["rates"]["tier1_percent"], 20.0)

        self.client.force_authenticate(user=self.learner_invited)
        claim_resp = self.client.post("/api/ledger/teacher/invite-link/claim/", {"invite_code": code}, format="json")
        self.assertEqual(claim_resp.status_code, 200)
        self.assertEqual(claim_resp.data["channel"], AcquisitionChannel.TEACHER_INVITE)
        self.assertFalse(claim_resp.data["anti_gaming_blocked"])
