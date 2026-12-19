from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework import serializers
from rest_framework.pagination import PageNumberPagination

from support.records import recent_records
from support.models import FAQCategory, FAQItem, SupportTicket, TicketStatus
from support.services import support_coverage, FAQService, TicketService, TicketConflict, can_handle_tickets, check_record, visible_tickets
from support.serializers import (
    FAQCategorySerializer,
    FAQItemSerializer,
    SupportTicketListSerializer,
    SupportTicketDetailSerializer,
    SupportTicketCreateSerializer,
    TicketMessageSerializer,
)


class CoverageView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(support_coverage(), headers={"Cache-Control": "no-store"})


class FAQListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        categories = FAQService.list_categories()
        serializer = FAQCategorySerializer(categories, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class FAQSearchView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        q = request.query_params.get("q", "")
        faqs = FAQService.search_faqs(q)
        serializer = FAQItemSerializer(faqs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class FAQHelpfulVoteView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        success = FAQService.vote_helpful(pk)
        if success:
            return Response({"detail": "Vote recorded."}, status=status.HTTP_200_OK)
        return Response({"error": "FAQ item not found."}, status=status.HTTP_404_NOT_FOUND)


class TicketView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def handle_exception(self, exc):
        if isinstance(exc, (SupportTicket.DoesNotExist, PermissionError)):
            return Response({"detail": "Ticket unavailable."}, status=404)
        if isinstance(exc, TicketConflict):
            return Response({"detail": str(exc)}, status=409)
        return super().handle_exception(exc)

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response["Cache-Control"] = "private, no-store"
        return response


class SupportTicketListCreateView(TicketView):
    def get(self, request):
        tickets = SupportTicket.objects.filter(user=request.user).order_by("-updated_at")
        return Response(SupportTicketListSerializer(tickets, many=True).data)

    def post(self, request):
        serializer = SupportTicketCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        ticket = TicketService.create_ticket(
            user=request.user,
            category=serializer.validated_data["category"],
            title=serializer.validated_data["title"],
            description=serializer.validated_data["description"],
            attachments=serializer.validated_data.get("attachments", []),
            reference=serializer.validated_data["reference"],
        )
        detail_serializer = SupportTicketDetailSerializer(ticket, context={"request": request})
        return Response(detail_serializer.data, status=status.HTTP_201_CREATED)


class SupportTicketDetailView(TicketView):
    def get(self, request, pk):
        ticket = visible_tickets(request.user).get(pk=pk)
        return Response(SupportTicketDetailSerializer(ticket, context={"request": request}).data)


class TicketReply(serializers.Serializer):
    body = serializers.CharField(max_length=10000)
    is_internal = serializers.BooleanField(default=False)


class SupportTicketMessageCreateView(TicketView):
    def post(self, request, pk):
        reply = TicketReply(data=request.data)
        reply.is_valid(raise_exception=True)
        msg = TicketService.add_message(ticket_id=pk, sender_user=request.user, **reply.validated_data)
        return Response(TicketMessageSerializer(msg).data, status=201)


class Escalation(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True, max_length=255)


class SupportTicketEscalateView(TicketView):
    def post(self, request, pk):
        payload = Escalation(data=request.data)
        payload.is_valid(raise_exception=True)
        ticket = TicketService.escalate_to_human(ticket_id=pk, user=request.user, **payload.validated_data)
        return Response(SupportTicketDetailSerializer(ticket, context={"request": request}).data)


class TicketQueueView(TicketView):
    def get(self, request):
        if not can_handle_tickets(request.user):
            return Response(status=403)
        tickets = visible_tickets(request.user).exclude(user=request.user).exclude(
            status__in=[TicketStatus.RESOLVED, TicketStatus.CLOSED]
        ).order_by("-escalated_to_human", "updated_at", "pk")
        paginator = PageNumberPagination()
        paginator.page_size = 30
        page = paginator.paginate_queryset(tickets, request)
        rows = SupportTicketListSerializer(page, many=True).data
        for ticket, row in zip(page, rows):
            row["assignment"] = ("mine" if ticket.assigned_to_id == request.user.pk
                                 else "other" if ticket.assigned_to_id else "free")
        return paginator.get_paginated_response(rows)


class RecentRecordsView(TicketView):
    def get(self, request, category):
        return Response(recent_records(request.user, category))


class CheckRecordView(TicketView):
    def post(self, request, pk):
        result = check_record(pk, request.user)
        return Response(result) if result else Response(status=204)


class TicketActionView(TicketView):
    def post(self, request, pk):
        if not can_handle_tickets(request.user):
            return Response(status=403)
        payload = TicketAction(data=request.data)
        payload.is_valid(raise_exception=True)
        TicketService.handle(pk, request.user, payload.validated_data["action"])
        return Response(status=204)


class TicketAction(serializers.Serializer):
    action = serializers.ChoiceField(choices=["claim", "release", "close"])
