from django.urls import path
from support.views import (
    FAQListView,
    CoverageView,
    FAQSearchView,
    FAQHelpfulVoteView,
    SupportTicketListCreateView,
    SupportTicketDetailView,
    SupportTicketMessageCreateView,
    SupportTicketEscalateView,
    TicketQueueView,
    RecentRecordsView,
    CheckRecordView,
    TicketActionView,
)

app_name = "support"

urlpatterns = [
    path("coverage/", CoverageView.as_view(), name="coverage"),
    # FAQ Endpoints
    path("faq/", FAQListView.as_view(), name="faq_list"),
    path("faq/search/", FAQSearchView.as_view(), name="faq_search"),
    path("faq/<uuid:pk>/helpful/", FAQHelpfulVoteView.as_view(), name="faq_helpful_vote"),

    # Support Ticket Endpoints
    path("records/<str:category>/", RecentRecordsView.as_view(), name="recent_records"),
    path("queue/<uuid:pk>/record/", CheckRecordView.as_view(), name="check_record"),
    path("queue/", TicketQueueView.as_view(), name="ticket_queue"),
    path("queue/<uuid:pk>/", TicketActionView.as_view(), name="ticket_action"),
    path("tickets/", SupportTicketListCreateView.as_view(), name="ticket_list_create"),
    path("tickets/<uuid:pk>/", SupportTicketDetailView.as_view(), name="ticket_detail"),
    path("tickets/<uuid:pk>/messages/", SupportTicketMessageCreateView.as_view(), name="ticket_message_create"),
    path("tickets/<uuid:pk>/escalate/", SupportTicketEscalateView.as_view(), name="ticket_escalate"),
]
