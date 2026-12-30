from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from marketplace.entitlements import (
    FREE_AI_DAILY_LIMIT,
    IELTS_PRO_AI_DAILY_LIMIT,
    PLUS_AI_DAILY_LIMIT,
    SCOPE_ALL_ACCESS,
    SCOPE_HS_12,
    SCOPE_IELTS_PRO,
    SCOPE_SELF_STUDY,
    SCOPE_TAMRIN20_12,
    check_and_consume_ai_quota,
    consume_credit,
    generate_b2b_voucher_batch,
    get_ai_quota_status,
    get_credit_balance,
    get_or_create_referral_code,
    get_user_entitlement_snapshot,
    grant_admin_entitlement,
    redeem_entitlement_code,
    user_has_scope,
)
from marketplace.models import (
    CreditType,
    PaymentOrderType,
    PlatformPricingPlan,
    PromoVoucher,
    UserEntitlement,
    UserWallet,
    VoucherKind,
)
from marketplace.services import get_active_pricing_plans, initiate_checkout
from marketplace.subscriptions import record_confirmed_refund


@override_settings(ZARINPAL_SANDBOX=False, ENDOORA_SUBSCRIPTION_SALES_OPEN=True)
class MonetizationArchitectureTests(TestCase):
    def setUp(self):
        cache.clear()
        User = get_user_model()
        self.user = User.objects.create_user("learner@endoora.ir", "Pass!12345")
        self.friend = User.objects.create_user("friend@endoora.ir", "Pass!12345")
        self.admin = User.objects.create_superuser("admin@endoora.ir", "Admin!12345")
        self.plans = {p.code: p for p in get_active_pricing_plans()}
        UserWallet.objects.create(user=self.user, balance_toman=Decimal("5000000"))
        UserWallet.objects.create(user=self.friend, balance_toman=Decimal("5000000"))

    def test_catalog_replaces_buggy_golden_plans_with_four_motor_catalog(self):
        self.assertIn("hs_grade10_1405", self.plans)
        self.assertIn("hs_grade11_1405", self.plans)
        self.assertIn("hs_grade12_1405", self.plans)
        self.assertIn("plus_1m", self.plans)
        self.assertIn("plus_3m", self.plans)
        self.assertIn("plus_12m", self.plans)
        self.assertIn("ielts_pro_1m", self.plans)
        self.assertIn("ielts_pro_3m", self.plans)
        self.assertIn("ielts_mock_3", self.plans)
        self.assertIn("ielts_mock_6", self.plans)
        self.assertIn("all_access_3m", self.plans)
        self.assertNotIn("golden_6m", self.plans)

        # Verify monotonic monthly value for Plus plans
        p1 = self.plans["plus_1m"].price_toman / Decimal("1")
        p3 = self.plans["plus_3m"].price_toman / Decimal("3")
        p12 = self.plans["plus_12m"].price_toman / Decimal("12")
        self.assertGreater(p1, p3)
        self.assertGreater(p3, p12)

        # Verify Grade 12 presale effective price (390k while active)
        g12 = self.plans["hs_grade12_1405"]
        self.assertEqual(g12.price_toman, Decimal("490000"))
        self.assertIsNotNone(g12.fixed_expires_at)

    def test_high_school_one_time_pass_grants_scoped_access_only(self):
        g12 = self.plans["hs_grade12_1405"]
        res = initiate_checkout(
            user=self.user,
            order_type=PaymentOrderType.PRODUCT_PASS,
            order_id=g12.code,
            amount_toman=g12.effective_price_toman,
            gateway_provider="wallet",
            idempotency_key="hs12-buy-1",
        )
        self.assertTrue(res["paid_via_wallet"])
        self.assertTrue(user_has_scope(self.user, SCOPE_HS_12))
        self.assertTrue(user_has_scope(self.user, SCOPE_TAMRIN20_12))
        # Grade 12 pass must NOT unlock IELTS Pro or Self-Study Plus
        self.assertFalse(user_has_scope(self.user, SCOPE_IELTS_PRO))
        self.assertFalse(user_has_scope(self.user, SCOPE_SELF_STUDY))
        # Fixed expiry until Tir 1406
        ent = UserEntitlement.objects.filter(user=self.user, scope=SCOPE_HS_12).first()
        self.assertIsNotNone(ent)
        self.assertEqual(ent.ends_at.year, 2027)
        self.assertEqual(ent.ends_at.month, 7)

    def test_ielts_mock_credit_pack_grant_and_idempotent_consumption(self):
        pack = self.plans["ielts_mock_3"]
        initiate_checkout(
            user=self.user,
            order_type=PaymentOrderType.CREDIT_PACK,
            order_id=pack.code,
            amount_toman=pack.effective_price_toman,
            gateway_provider="wallet",
            idempotency_key="mock3-buy",
        )
        self.assertEqual(get_credit_balance(self.user, CreditType.IELTS_MOCK), 3)

        consume_credit(self.user, CreditType.IELTS_MOCK, "mock-attempt-1", "attempt:1")
        # Idempotent replay must not double-deduct
        consume_credit(self.user, CreditType.IELTS_MOCK, "mock-attempt-1", "attempt:1")
        self.assertEqual(get_credit_balance(self.user, CreditType.IELTS_MOCK), 2)

    def test_referral_code_discount_and_referrer_reward(self):
        ref_code = get_or_create_referral_code(self.user)
        self.assertTrue(ref_code.startswith("REF-"))

        plus_3m = self.plans["plus_3m"]
        # 10% off 490,000 = 49,000 discount -> 441,000 final
        res = initiate_checkout(
            user=self.friend,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            order_id=plus_3m.code,
            amount_toman=Decimal("441000"),
            gateway_provider="wallet",
            idempotency_key="friend-ref-buy",
            voucher_code=ref_code,
        )
        self.assertEqual(res["discount_toman"], 49000)
        self.assertEqual(res["amount_toman"], 441000)
        self.assertTrue(user_has_scope(self.friend, SCOPE_SELF_STUDY))
        # Referrer gets 7 days of Self-Study Plus
        self.assertTrue(user_has_scope(self.user, SCOPE_SELF_STUDY))

        # Cannot use own referral code
        with self.assertRaises(ValidationError):
            initiate_checkout(
                user=self.user,
                order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
                order_id=plus_3m.code,
                gateway_provider="wallet",
                idempotency_key="self-ref-attempt",
                voucher_code=ref_code,
            )

    def test_b2b_school_bulk_voucher_batch_and_single_use_redemption(self):
        batch, codes = generate_b2b_voucher_batch(
            admin_user=self.admin,
            name="دبیرستان نمونه دولتی",
            organization_name="دبیرستان علامه",
            plan_code="hs_grade12_1405",
            count=5,
            prefix="ALLAMEH",
        )
        self.assertEqual(len(codes), 5)
        self.assertEqual(batch.total_codes, 5)

        result = redeem_entitlement_code(self.user, codes[0])
        self.assertIn(SCOPE_HS_12, result["granted_scopes"])
        self.assertTrue(user_has_scope(self.user, SCOPE_TAMRIN20_12))
        self.assertTrue(self.user.is_premium)

        # Second user cannot reuse the same single-use seat code
        with self.assertRaises(ValidationError):
            redeem_entitlement_code(self.friend, codes[0])

    def test_admin_grant_activates_is_premium_and_all_access(self):
        self.assertFalse(self.user.is_premium)
        grant_admin_entitlement(self.user, scopes=[SCOPE_ALL_ACCESS], duration_days=30)
        self.assertTrue(self.user.is_premium)
        self.assertTrue(user_has_scope(self.user, SCOPE_HS_12))
        self.assertTrue(user_has_scope(self.user, SCOPE_IELTS_PRO))
        self.assertTrue(user_has_scope(self.user, SCOPE_SELF_STUDY))

    def test_ai_daily_quota_tiers_and_enforcement(self):
        # Free user gets 2/day
        self.assertEqual(get_ai_quota_status(self.user)["daily_limit"], FREE_AI_DAILY_LIMIT)
        check_and_consume_ai_quota(self.user, "writing_mentor")
        check_and_consume_ai_quota(self.user, "roleplay")
        with self.assertRaises(ValidationError):
            check_and_consume_ai_quota(self.user, "ai_exercise")

        # Upgrade to Plus -> 20/day immediately unlocks
        grant_admin_entitlement(self.user, scopes=[SCOPE_SELF_STUDY], duration_days=30, ai_daily_limit=PLUS_AI_DAILY_LIMIT)
        self.assertEqual(get_ai_quota_status(self.user)["daily_limit"], PLUS_AI_DAILY_LIMIT)
        q = check_and_consume_ai_quota(self.user, "ai_exercise")
        self.assertEqual(q["remaining_today"], PLUS_AI_DAILY_LIMIT - 3)

        # Upgrade to IELTS Pro -> 40/day
        grant_admin_entitlement(self.user, scopes=[SCOPE_IELTS_PRO], duration_days=30, ai_daily_limit=IELTS_PRO_AI_DAILY_LIMIT)
        self.assertEqual(get_ai_quota_status(self.user)["daily_limit"], IELTS_PRO_AI_DAILY_LIMIT)

    def test_refund_revokes_user_entitlements(self):
        plus_1m = self.plans["plus_1m"]
        res = initiate_checkout(
            user=self.user,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            order_id=plus_1m.code,
            amount_toman=plus_1m.price_toman,
            gateway_provider="wallet",
            idempotency_key="refund-test",
        )
        self.assertTrue(user_has_scope(self.user, SCOPE_SELF_STUDY))
        record_confirmed_refund(res["transaction_id"], "REF-12345")
        self.assertFalse(user_has_scope(self.user, SCOPE_SELF_STUDY))
        self.assertFalse(self.user.is_premium)

    def test_entitlements_api_endpoint_and_coupon_validation(self):
        PromoVoucher.objects.create(
            code="NOROOZ20",
            voucher_kind=VoucherKind.DISCOUNT_COUPON,
            discount_percent=20,
            max_uses=100,
        )
        self.client.force_login(self.user)
        snap = self.client.get("/api/marketplace/entitlements/me/").json()
        self.assertTrue(snap["is_authenticated"])
        self.assertEqual(snap["ai_quota"]["daily_limit"], FREE_AI_DAILY_LIMIT)
        self.assertEqual(snap["limits"]["tamrin20_free_questions_per_skill"], 10)
        self.assertEqual(snap["limits"]["leitner_card_limit"], 30)

        val = self.client.post(
            "/api/marketplace/vouchers/validate/",
            {"code": "norooz20", "plan_id": "plus_3m"},
            format="json",
        )
        self.assertEqual(val.status_code, 200)
        self.assertEqual(val.json()["discount_toman"], 98000)
        self.assertEqual(val.json()["final_amount_toman"], 392000)
