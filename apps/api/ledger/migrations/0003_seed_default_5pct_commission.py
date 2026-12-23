from decimal import Decimal
from django.db import migrations


def seed_default_5pct_commission(apps, schema_editor):
    PlatformCommissionConfig = apps.get_model("ledger", "PlatformCommissionConfig")
    CommissionRule = apps.get_model("ledger", "CommissionRule")

    PlatformCommissionConfig.objects.get_or_create(
        singleton_key="default",
        defaults={
            "default_commission_rate_percent": Decimal("5.00"),
            "first_session_waiver_enabled": True,
            "max_teacher_cancel_waiver_releases": 1,
            "dispute_window_hours": 24,
            "minimum_payout_toman": Decimal("50000"),
            "split_payment_enabled": False,
            "split_payment_provider": "zarinpal",
        },
    )

    # Update legacy auto-generated 15% fallback rule to 5% if present
    CommissionRule.objects.filter(
        name="قانون پایه کارمزد مارکت‌پلیس",
        product_type="general",
        rate_percentage=Decimal("15.00"),
        priority=0,
    ).update(rate_percentage=Decimal("5.00"))


def reverse_seed(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("ledger", "0002_alter_commissionrule_rate_percentage_and_more"),
    ]

    operations = [
        migrations.RunPython(seed_default_5pct_commission, reverse_seed),
    ]
