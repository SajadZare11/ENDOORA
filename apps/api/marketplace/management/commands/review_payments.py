"""Read-only review of unresolved checkouts and provider-confirmed settlements."""
import csv
import json
import sys
from datetime import timedelta

from django.core.management.base import BaseCommand, CommandError
from django.db.models import Case, F, Q, Value, When
from django.utils import timezone

from marketplace.models import (
    BookingStatus,
    PaymentGatewayProvider as Gateway,
    PaymentOrderType as Order,
    PaymentTransaction as Payment,
    PaymentTransactionStatus as Status,
)


class Command(BaseCommand):
    help = "List payment exceptions without contacting a provider or changing any records."

    def add_arguments(self, parser):
        parser.add_argument("--minutes", type=int, default=30, help="Age for overdue payments (default 30)")
        parser.add_argument("--sandbox", action="store_true", help="Review only synthetic payments")
        parser.add_argument("--statement", action="store_true", help="Read settled gateway rows from standard input")
        parser.add_argument("--check", action="store_true", help="Return a nonzero exit code for findings")

    def handle(self, *args, **options):
        minutes = options["minutes"]
        if not 0 <= minutes <= 525600:
            raise CommandError("Supply a review age from 0 to 525600 minutes.")
        sandbox = options["sandbox"]
        payments = Payment.objects.filter(is_sandbox=sandbox)
        if not sandbox:
            payments = payments.exclude(gateway_provider=Gateway.SANDBOX)
        # Validate the complete statement before emitting a partial report.
        statement = self.read_statement() if options["statement"] else {}
        cutoff = timezone.now() - timedelta(minutes=minutes)
        booking = Q(order_type=Order.BOOKING_SESSION)
        reason = Case(
            When(booking & Q(booking__isnull=True), then=Value("booking_missing")),
            When(booking & Q(booking__is_paid=True), then=Value("booking_already_paid")),
            When(booking & ~Q(booking__status__in=[BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED]),
                 then=Value("booking_closed")),
            When(booking & (~Q(booking__learner_id=F("user_id")) | ~Q(booking__rate_toman=F("amount_toman"))),
                 then=Value("booking_changed")),
            When(created_at__lte=cutoff, then=Value("overdue")),
        )
        open_orders = payments.filter(status__in=[Status.PENDING, Status.INITIATED]).annotate(
            reason=reason,
        ).exclude(reason__isnull=True)
        findings = 0

        def report(reason, payment=None, row=None):
            nonlocal findings
            findings += 1
            item = {"reason": reason, "sandbox": sandbox}
            if payment:
                item.update(payment_id=str(payment.pk), order_type=payment.order_type,
                            status=payment.status, created_at=payment.created_at.isoformat(),
                            amount_rial=int(payment.amount_rial))
            if row:
                item["statement_row"] = row
            self.stdout.write(json.dumps(item, sort_keys=True))

        for payment in open_orders.order_by("created_at", "pk").iterator():
            report(payment.reason, payment)

        if statement:
            # One direction only. A partial statement cannot prove that an absent payment failed.
            gateways = payments.exclude(gateway_provider=Gateway.WALLET)
            keys = list(statement)
            for offset in range(0, len(keys), 500):
                chunk = keys[offset:offset + 500]
                matched = gateways.in_bulk(chunk, field_name="authority")
                for authority in chunk:
                    row, reference, amount = statement[authority]
                    payment = matched.get(authority)
                    if payment is None:
                        report("unknown_settlement", row=row)
                    elif amount != payment.amount_rial or amount != payment.amount_toman * 10:
                        report("amount_mismatch", payment, row)
                    elif payment.status not in (Status.PAID, Status.REFUNDED):
                        report("settlement_unconfirmed_locally", payment, row)
                    elif payment.ref_id != reference:
                        report("reference_mismatch", payment, row)

        self.stdout.write(json.dumps({"findings": findings, "statement_rows": len(statement),
                                      "sandbox": sandbox, "minutes": minutes}, sort_keys=True))
        if findings and options["check"]:
            raise CommandError("Payment review required.")

    @staticmethod
    def read_statement():
        rows = {}
        reader = csv.reader(sys.stdin, strict=True)
        try:
            if next(reader, None) != ["authority", "ref_id", "amount_rial"]:
                raise CommandError("Expected CSV header authority,ref_id,amount_rial.")
            for index, fields in enumerate(reader, 2):
                if index > 10001:
                    raise CommandError("Split the statement into batches of at most 10000 payments.")
                if len(fields) != 3:
                    raise CommandError(f"Expected three fields at row {index}.")
                authority, reference, amount = (field.strip() for field in fields)
                if (not authority or not reference or len(authority) > 128 or len(reference) > 128
                        or not amount.isascii() or not amount.isdigit() or len(amount) > 14
                        or int(amount) <= 0):
                    raise CommandError(f"Invalid settlement at row {index}.")
                if authority in rows:
                    raise CommandError(f"Repeated authority at row {index}.")
                rows[authority] = (index, reference, int(amount))
        except (csv.Error, UnicodeError) as error:
            raise CommandError("Cannot read settlement CSV.") from error
        if not rows:
            raise CommandError("The statement contains no settlements.")
        return rows
