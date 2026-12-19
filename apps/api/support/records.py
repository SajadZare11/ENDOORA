"""One optional, requester-selected record per ticket. Never accept an operator search key."""
from uuid import UUID

from rest_framework.exceptions import ValidationError

from marketplace.models import PaymentTransaction
from offline_sync.models import OfflineDraft
from support.models import TicketCategory
from writing_mentor.models import WritingDraft


def recent_records(user, category):
    if category == TicketCategory.PAYMENTS:
        payments = PaymentTransaction.objects.filter(user=user).only(
            "id", "order_type", "status", "amount_toman", "created_at"
        ).order_by("-created_at", "-pk")[:20]
        return [
            {"value": f"payment:{p.pk}", "at": p.created_at,
             "label": f"{p.get_order_type_display()} · {p.amount_toman:,} تومان · {p.get_status_display()}"}
            for p in payments
        ]
    if category != TicketCategory.DRAFTS:
        raise PermissionError
    offline = OfflineDraft.objects.filter(user=user).only(
        "id", "title", "server_updated_at", "server_version"
    ).order_by("-server_updated_at", "-pk")[:20]
    writing = WritingDraft.objects.filter(learner=user).only(
        "id", "prompt_title", "updated_at", "version"
    ).order_by("-updated_at", "-pk")[:20]
    choices = [
        {"value": f"offline:{d.pk}", "at": d.server_updated_at,
         "label": f"همگام‌سازی · {d.title[:80]} · نسخه {d.server_version}"} for d in offline
    ] + [
        {"value": f"writing:{d.pk}", "at": d.updated_at,
         "label": f"نگارش · {d.prompt_title[:80] or 'بدون عنوان'} · نسخه {d.version}"} for d in writing
    ]
    return sorted(choices, key=lambda row: row["at"], reverse=True)[:20]


def resolve_reference(user, category, reference):
    if not reference:
        return {}
    kind, _, key = reference.partition(":")
    try:
        if category == TicketCategory.PAYMENTS and kind == "payment":
            if PaymentTransaction.objects.filter(user=user, pk=UUID(key)).exists():
                return {"payment_id": UUID(key)}
        if category == TicketCategory.DRAFTS:
            if kind == "offline" and OfflineDraft.objects.filter(user=user, pk=UUID(key)).exists():
                return {"offline_draft_id": UUID(key)}
            if kind == "writing" and key.isascii() and key.isdecimal() and 0 < int(key) < 2**63:
                if WritingDraft.objects.filter(learner=user, pk=int(key)).exists():
                    return {"writing_draft_id": int(key)}
    except ValueError:
        pass
    raise ValidationError({"reference": "مورد انتخابی در دسترس نیست. دوباره انتخاب کنید."})


def read_record_status(ticket):
    # Recheck ownership even if the original link was valid. Read only status metadata.
    result = None
    if ticket.payment_id:
        payment = PaymentTransaction.objects.filter(pk=ticket.payment_id, user_id=ticket.user_id).only(
            "status", "updated_at"
        ).first()
        if payment:
            result = {"status": str(payment.get_status_display()), "updated_at": payment.updated_at}
    elif ticket.offline_draft_id:
        draft = OfflineDraft.objects.filter(pk=ticket.offline_draft_id, user_id=ticket.user_id).only(
            "is_archived", "is_conflict", "server_updated_at", "server_version"
        ).first()
        if draft:
            state = "بایگانی شده" if draft.is_archived else "تداخل نسخه‌ها" if draft.is_conflict else "همگام شده"
            result = {"status": state, "version": draft.server_version, "updated_at": draft.server_updated_at}
    elif ticket.writing_draft_id:
        draft = WritingDraft.objects.filter(pk=ticket.writing_draft_id, learner_id=ticket.user_id).only(
            "version", "updated_at"
        ).first()
        if draft:
            result = {"status": "ذخیره شده در بخش نگارش", "version": draft.version, "updated_at": draft.updated_at}
    return result
