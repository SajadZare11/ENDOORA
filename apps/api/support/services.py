"""
Support and AI Triage Services.
Implements bounded AI support triage strictly citing approved FAQs,
automatic escalation for payments/account/security, and human handoff.
"""

from typing import Optional, List, Dict, Any
from django.db import models, transaction
from audit.admin_policy import GROUP_SUPPORT
from django.db.models import Q, F
from django.utils import timezone

from search.normalizer import normalize_text, tokenize
from support.records import resolve_reference, read_record_status
from support.models import (
    FAQCategory,
    FAQItem,
    SupportTicket,
    TicketMessage,
    TicketAttachment,
    TicketCategory,
    TicketStatus,
    SenderType,
)

# Mandatory escalation categories that MUST NEVER be handled by AI answers
SENSITIVE_CATEGORIES = {
    TicketCategory.PAYMENTS,
    TicketCategory.DRAFTS,
    TicketCategory.ACCOUNT,
    TicketCategory.SECURITY,
}


class FAQService:
    @staticmethod
    def list_categories() -> List[FAQCategory]:
        return list(
            FAQCategory.objects.prefetch_related(
                models.Prefetch("items", queryset=FAQItem.objects.filter(is_published=True).order_by("order", "-helpful_count"))
            ).order_by("order", "title")
        )

    @staticmethod
    def search_faqs(query: str) -> List[FAQItem]:
        clean_q = (query or "").strip()
        if not clean_q:
            return list(FAQItem.objects.filter(is_published=True).order_by("order", "-helpful_count")[:20])

        norm_q = normalize_text(clean_q)
        tokens = tokenize(clean_q)

        q_filter = (
            Q(normalized_question__icontains=norm_q)
            | Q(answer__icontains=clean_q)
        )
        for t in tokens:
            q_filter |= Q(normalized_question__icontains=t) | Q(answer__icontains=t)

        return list(FAQItem.objects.filter(is_published=True).filter(q_filter).distinct()[:20])

    @staticmethod
    def vote_helpful(faq_id: str) -> bool:
        updated = FAQItem.objects.filter(id=faq_id, is_published=True).update(
            helpful_count=F("helpful_count") + 1
        )
        return updated > 0


class AITriageService:
    @staticmethod
    def triage_ticket(ticket: SupportTicket) -> SupportTicket:
        """
        AI Support Triage Engine with Mandatory Safety Gates:
        1. If category is PAYMENTS, DRAFTS, ACCOUNT, or SECURITY:
           AI is strictly forbidden from drafting responses.
           Ticket is immediately escalated to human staff.
        2. For other categories:
           AI searches published FAQs only.
           If a high-confidence match is found, drafts response citing the FAQ.
           Otherwise, escalates to human agent.
        """
        # 1. Mandatory Human Escalation Safety Gate
        if ticket.category in SENSITIVE_CATEGORIES:
            ticket.status = TicketStatus.ESCALATED
            ticket.escalated_to_human = True
            ticket.escalation_reason = (
                "Mandatory safety policy: Payment, missing draft, account, and security issues require human staff review."
            )
            ticket.save(update_fields=["status", "escalated_to_human", "escalation_reason", "updated_at"])

            TicketMessage.objects.create(
                ticket=ticket,
                sender_type=SenderType.AI_AGENT,
                body=(
                    f"درخواست شما در بخش {ticket.get_category_display()} نیاز به بررسی انسانی دارد "
                    "و جهت حفظ امنیت شما، بلافاصله جهت بررسی به کارشناس پشتیبانی ارجاع گردید."
                ),
            )
            return ticket

        # 2. General Inquiry: Search approved published FAQs
        norm_title = normalize_text(ticket.title)
        norm_desc = normalize_text(ticket.description)
        combined_text = f"{norm_title} {norm_desc}"
        tokens = set(tokenize(combined_text))

        published_faqs = list(FAQItem.objects.filter(is_published=True))
        best_faq: Optional[FAQItem] = None
        best_score: float = 0.0

        for faq in published_faqs:
            faq_tokens = set(tokenize(f"{faq.normalized_question} {normalize_text(faq.answer)}"))
            if not faq_tokens:
                continue
            # Token overlap score
            overlap = tokens.intersection(faq_tokens)
            score = len(overlap) / max(1, len(tokens))

            # Bonus if question matches title directly
            if norm_title and (norm_title in faq.normalized_question or faq.normalized_question in norm_title):
                score += 0.5

            if score > best_score:
                best_score = score
                best_faq = faq

        # Confidence threshold for AI answer citing approved FAQ
        if best_faq and best_score >= 0.35:
            ticket.status = TicketStatus.AI_ANSWERED
            ticket.cited_faq = best_faq
            ticket.ai_confidence_score = min(1.0, round(best_score, 2))
            ticket.save(update_fields=["status", "cited_faq", "ai_confidence_score", "updated_at"])

            TicketMessage.objects.create(
                ticket=ticket,
                sender_type=SenderType.AI_AGENT,
                body=(
                    f"با سلام. راهنمای رسمی زیر ممکن است پاسخگوی درخواست شما باشد:\n\n"
                    f"📌 **سوال مرتبط:** {best_faq.question}\n\n"
                    f"💡 **پاسخ راهنما:**\n{best_faq.answer}\n\n"
                    f"---\n"
                    f"*این پاسخ به صورت خودکار بر اساس پایگاه دانش رسمی ایندورا پیشنهاد شده است. "
                    f"در صورتی که پاسخ شما کامل نیست، می‌توانید با زدن دکمه «ارجاع به پشتیبان انسانی» درخواست خود را به کارشناس بسپارید.*"
                ),
            )
        else:
            # Low confidence or no relevant FAQ: Escalate to human
            ticket.status = TicketStatus.ESCALATED
            ticket.escalated_to_human = True
            ticket.escalation_reason = "No high-confidence matching official FAQ entry found."
            ticket.save(update_fields=["status", "escalated_to_human", "escalation_reason", "updated_at"])

            TicketMessage.objects.create(
                ticket=ticket,
                sender_type=SenderType.AI_AGENT,
                body=(
                    "درخواست شما با موفقیت ثبت شد. پاسخ مستقیمی در سوالات متداول یافت نشد و تیکت جهت رسیدگی در صف کارشناسان پشتیبانی قرار گرفت."
                ),
            )

        return ticket


class TicketConflict(Exception):
    """The caller needs to refresh before attempting this action."""


def ensure_open(ticket):
    if ticket.status in {TicketStatus.CLOSED, TicketStatus.RESOLVED}:
        raise TicketConflict("This ticket is closed.")


def is_support_admin(user):
    return user.is_superuser or (user.is_staff and user.role == "administrator")


def can_handle_tickets(user):
    return user.is_active and (
        is_support_admin(user) or
        (user.is_staff and (user.role == "support" or user.groups.filter(name=GROUP_SUPPORT).exists()))
    )


def visible_tickets(user):
    tickets = SupportTicket.objects.all()
    if is_support_admin(user):
        return tickets
    if can_handle_tickets(user):
        return tickets.filter(Q(user=user) | Q(assigned_to=user) | Q(assigned_to__isnull=True))
    return tickets.filter(user=user)


def assigned_and_open(ticket, operator):
    return (
        operator.pk == ticket.assigned_to_id and operator.pk != ticket.user_id
        and ticket.status not in (TicketStatus.CLOSED, TicketStatus.RESOLVED)
        and can_handle_tickets(operator)
    )


def can_check_record(ticket, operator):
    return assigned_and_open(ticket, operator) and bool(
        ticket.payment_id or ticket.offline_draft_id or ticket.writing_draft_id
    )


@transaction.atomic
def check_record(ticket_id, operator):
    ticket = SupportTicket.objects.select_for_update().get(pk=ticket_id)
    if not assigned_and_open(ticket, operator):
        raise PermissionError
    result = read_record_status(ticket)
    if result:
        TicketMessage.objects.create(
            ticket=ticket, sender_type=SenderType.STAFF, sender_user=operator, is_internal=True,
            body="کارشناس وضعیت مورد انتخابی کاربر را بررسی کرد.",
        )
    return result


class TicketService:
    @staticmethod
    @transaction.atomic
    def create_ticket(
        user,
        category: str,
        title: str,
        description: str,
        attachments: Optional[List[Dict[str, Any]]] = None,
        reference: str = "",
    ) -> SupportTicket:
        ticket = SupportTicket.objects.create(
            **resolve_reference(user, category, reference),
            user=user,
            category=category,
            title=title.strip(),
            description=description.strip(),
            status=TicketStatus.NEW,
        )

        # Initial user message
        TicketMessage.objects.create(
            ticket=ticket,
            sender_type=SenderType.USER,
            sender_user=user,
            body=description.strip(),
        )

        # Attachments
        if attachments:
            for att in attachments:
                TicketAttachment.objects.create(
                    ticket=ticket,
                    file_name=att.get("file_name", "attachment"),
                    file_url=att.get("file_url", ""),
                    file_size=att.get("file_size", 0),
                    content_type=att.get("content_type", "application/octet-stream"),
                )

        # Run automated AI triage
        AITriageService.triage_ticket(ticket)
        return ticket

    @staticmethod
    @transaction.atomic
    def escalate_to_human(ticket_id: str, user, reason: str = "") -> SupportTicket:
        ticket = SupportTicket.objects.select_for_update().get(id=ticket_id)
        if ticket.user_id != user.pk:
            raise PermissionError("Only the requester can escalate a ticket.")
        ensure_open(ticket)
        if not ticket.escalated_to_human:
            ticket.status = TicketStatus.ESCALATED
            ticket.escalated_to_human = True
            ticket.escalation_reason = reason or "User explicitly requested human agent handoff."
            ticket.save(update_fields=["status", "escalated_to_human", "escalation_reason", "updated_at"])
            TicketMessage.objects.create(
                ticket=ticket, sender_type=SenderType.USER, sender_user=user,
                body="تیکت به صف بررسی کارشناسان انسانی منتقل شد.",
            )
        return ticket

    @staticmethod
    @transaction.atomic
    def handle(ticket_id, operator, action):
        if not can_handle_tickets(operator):
            raise PermissionError
        candidates = visible_tickets(operator).select_for_update().exclude(user=operator)
        ticket = candidates.get(pk=ticket_id)
        ensure_open(ticket)
        if action == "claim":
            if ticket.assigned_to_id == operator.pk:
                return ticket
            if ticket.assigned_to_id:
                raise TicketConflict("Already assigned.")
            ticket.assigned_to = operator
            body = "درخواست به کارشناس پشتیبانی واگذار شد."
        elif action == "release":
            if not ticket.assigned_to_id:
                return ticket
            if ticket.assigned_to_id != operator.pk and not is_support_admin(operator):
                raise PermissionError
            ticket.assigned_to = None
            body = "درخواست به صف پشتیبانی بازگشت."
        elif action == "close":
            if ticket.assigned_to_id != operator.pk:
                raise PermissionError
            last = ticket.messages.filter(is_internal=False).order_by("-created_at", "-pk").first()
            if not last or last.sender_type != SenderType.STAFF or last.sender_user_id != operator.pk:
                raise TicketConflict("Reply to the latest customer message before closing.")
            ticket.status = TicketStatus.CLOSED
            body = "این درخواست پس از پاسخ کارشناس بسته شد."
        else:
            raise ValueError("Unknown action.")
        ticket.save(update_fields=["assigned_to", "status", "updated_at"])
        TicketMessage.objects.create(
            ticket=ticket, sender_type=SenderType.STAFF, sender_user=operator,
            body=body, is_internal=action != "close",
        )
        return ticket

    @staticmethod
    @transaction.atomic
    def add_message(ticket_id: str, sender_user, body: str, is_internal: bool = False) -> TicketMessage:
        ticket = SupportTicket.objects.select_for_update().get(id=ticket_id)
        owner = ticket.user_id == sender_user.pk
        if owner:
            if is_internal:
                raise PermissionError
        elif not can_handle_tickets(sender_user) or ticket.assigned_to_id != sender_user.pk:
            raise PermissionError
        ensure_open(ticket)
        msg = TicketMessage.objects.create(
            ticket=ticket, sender_type=SenderType.USER if owner else SenderType.STAFF,
            sender_user=sender_user, body=body.strip(), is_internal=is_internal,
        )
        if not is_internal:
            ticket.status = TicketStatus.ESCALATED if owner else TicketStatus.TRIAGED
            ticket.escalated_to_human = True
        ticket.save(update_fields=["status", "escalated_to_human", "updated_at"])
        return msg


def support_coverage():
    from django.conf import settings
    from django.core.exceptions import ValidationError
    from django.core.validators import validate_email

    hours = settings.ENDOORA_SUPPORT_HOURS.strip()
    email = settings.ENDOORA_SUPPORT_ESCALATION_EMAIL.strip()
    if not hours or not email or len(hours) > 255:
        return None
    try:
        validate_email(email)
    except ValidationError:
        return None
    return {"hours": hours, "email": email}
