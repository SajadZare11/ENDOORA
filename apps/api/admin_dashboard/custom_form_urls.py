from django.urls import re_path

from .custom_forms import OperatorAttachment, OperatorForms, OperatorSubmissions, OperatorWebhookTest, PublicForm

urlpatterns = [
    re_path(r"^public/forms/(?P<slug>[^/]+)/?$", PublicForm.as_view()),
    re_path(r"^admin/forms/?$", OperatorForms.as_view()),
    re_path(r"^admin/forms/submissions/?$", OperatorSubmissions.as_view()),
    re_path(r"^admin/forms/attachments/(?P<attachment_id>[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/?$", OperatorAttachment.as_view()),
    re_path(r"^admin/forms/test-webhook/?$", OperatorWebhookTest.as_view()),
]
