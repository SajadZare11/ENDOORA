# Payment review before opening sales

Run the commands from the API directory inside the intended release environment. Use an authorized operator account and a restricted terminal. Record the environment, UTC time, image ID, statement period, review threshold, exception counts and reviewer in the release record. Keep statements, identifiers, card details and customer information out of shared logs.

## 1. Verify the sales settings

The production defaults for `ENDOORA_BOOKING_SALES_OPEN`, `ENDOORA_WALLET_TOPUPS_OPEN` and `ENDOORA_SUBSCRIPTION_SALES_OPEN` are all off. Inspect the effective settings on each deployed API instance. A changed environment file only takes effect when the instance is recreated with those settings.

```sh
python manage.py shell -c 'from django.conf import settings as s; print(s.ENDOORA_BOOKING_SALES_OPEN, s.ENDOORA_WALLET_TOPUPS_OPEN, s.ENDOORA_SUBSCRIPTION_SALES_OPEN)'
```

The three values appear in booking, wallet top-up and subscription order. Confirm that new paid sessions and checkout attempts are blocked while their switches are off. Check that history, free sessions and prepaid package use still work. Closing sales leaves previously initiated payments eligible for verification. Review those separately.

## 2. Find open payments

```sh
python manage.py review_payments --minutes 30 --check
python manage.py review_payments --sandbox --minutes 0
```

The first command covers live records. The second covers synthetic ones. The 30-minute value is a starting point for review. It has no effect on provider expiry or cancellation. Age is measured from checkout creation. Orders with missing, closed, changed or already paid bookings appear immediately. Use zero minutes to see every open order.

Output is one JSON object per line followed by totals. With `--check`, findings produce a nonzero exit code. Missing totals or an execution error mean the check did not finish. Capture both stdout and stderr separately. The command never contacts the provider, verifies a charge, moves money, grants access or changes a record.

## 3. Compare confirmed settlements

Obtain a provider statement for the intended environment. Prepare a UTF-8 CSV without a byte order mark. Include only confirmed gross payments. Exclude reversals, fees, refunds and failed attempts. Each authority must occur once. Keep IDs as text, preserving leading zeros. Use integer rials, ten times the amount shown in tomans. The following row is fictional.

```csv
authority,ref_id,amount_rial
example-001,0000076,500000
```

From a shell with input redirection, supply up to 10,000 settlements at a time.

```sh
python manage.py review_payments --statement --check < settlements.csv
```

For a rehearsal, add `--sandbox` and use synthetic data only. The first data row is row 2. Match findings to that file by row number and to the local database by payment ID. Each supplied settlement is checked against local gateway records. A missing CSV row cannot prove that an order failed. Compare local paid totals back to the complete statement for the same period separately, allowing for provider settlement delays. This check does not establish that a refund reached a bank account. The same transaction can appear in both the open-order and statement checks. Count distinct payment IDs before reporting affected customers.

## 4. Handle exceptions

| Finding | Operator action |
| --- | --- |
| `overdue` | Check the provider status and callback history. Keep an uncertain payment open. Avoid asking for a second payment. |
| `booking_closed`, `booking_missing`, `booking_changed`, `booking_already_paid` | Check cancellation time, amount, owner, payment history, escrow and any wallet refund. Prevent duplicate fulfilment. Refer any confirmed excess charge to finance. |
| `unknown_settlement` | Check environment and statement origin. Investigate any unmatched confirmed charge with finance. |
| `settlement_unconfirmed_locally` | Compare provider evidence with the application status and callback logs. Escalate discrepancies before granting access or refunding. |
| `amount_mismatch`, `reference_mismatch` | Check gross amount, currency conversion and receipt reference. Keep the affected offer closed until the difference is explained. |

For a paid subscription with missing access, also run `python manage.py reconcile_subscription unresolved`. Its separate legacy and refund actions change records. Use those only with verified evidence and finance authorization. Record the resolution once, verify the resulting balance and access, and rerun the review. Document any residual pending records requiring manual follow-up. A clean local test alone cannot authorize opening sales.
