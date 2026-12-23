import json
import os
import uuid
from datetime import date
from http.client import HTTPException, HTTPSConnection
from time import monotonic
from urllib.parse import urlsplit

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.db.models import Count, F, Prefetch, Q
from django.http import HttpResponse
from django.utils import timezone
from django.utils.http import content_disposition_header
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from audit.models import AuditEvent
from security.malware import UploadSecurityError, scan_uploaded_file
from .custom_form_schema import AutomationSettings, FormDefinition
from .models import CustomForm, CustomFormAttachment, CustomFormSubmission
from .permissions import IsOperationsAdmin


def failure(message, status=400):
    return Response({"success": False, "error": message, "message": message}, status=status)


def form_data(form, private=False):
    data = {**form.definition, "id": form.pk, "slug": form.slug, "status": form.status,
            "deadlineIso": form.deadline, "maxSubmissions": form.max_submissions}
    if private:
        defaults = AutomationSettings(data={})
        defaults.is_valid(raise_exception=True)
        data.update(automations={**defaults.validated_data, **form.automations},
                    createdBy=form.created_by, createdAt=form.created_at, updatedAt=form.updated_at,
                    viewCount=form.view_count, submissionCount=form.total if hasattr(form, "total") else form.submissions.count())
    elif form.status == "published" and unavailable(form):
        data["status"] = "closed"
    return data


def unavailable(form):
    return (form.status != "published" or (form.deadline and form.deadline <= timezone.now())
            or (form.max_submissions and form.submissions.count() >= form.max_submissions))


class OperatorView(APIView):
    permission_classes = [IsOperationsAdmin]

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response["Cache-Control"] = "private, no-store"
        return response


def audit(request, form_id, action):
    AuditEvent.objects.create(actor=request.user, action=action, target_app="admin_dashboard",
                              target_model="CustomForm", target_pk=form_id, request_method=request.method,
                              request_path=request.path)


class OperatorForms(OperatorView):
    def get(self, request):
        forms = CustomForm.objects.annotate(total=Count("submissions")).order_by("-created_at", "pk")
        for lookup in ("id", "slug"):
            if value := request.query_params.get(lookup):
                form = forms.filter(**{lookup: value}).first()
                return Response({"success": True, "form": form_data(form, True)}) if form else failure("فرم یافت نشد.", 404)
        rows = [form_data(form, True) for form in forms]
        return Response({"success": True, "forms": rows, "count": len(rows)})

    def post(self, request):
        if not isinstance(request.data, dict):
            return failure("درخواست نامعتبر است.")
        if request.data.get("action") == "delete":
            with transaction.atomic():
                form = CustomForm.objects.select_for_update().filter(pk=request.data.get("id")).first()
                if not form:
                    return failure("فرم یافت نشد.", 404)
                audit(request, form.pk, "delete")
                form.delete()
            return Response({"success": True, "message": "فرم و پاسخ‌های آن حذف شد."})
        if request.data.get("action", "save") != "save":
            return failure("عملیات نامعتبر است.")
        schema = FormDefinition(data=request.data.get("form", {}))
        if not schema.is_valid():
            return failure("ساختار فرم نامعتبر است: " + ", ".join(schema.errors))
        data = dict(schema.validated_data)
        form_id = data.pop("id", None) or "frm_" + uuid.uuid4().hex
        try:
            with transaction.atomic():
                form = CustomForm.objects.select_for_update().filter(pk=form_id).first()
                creating = form is None
                if creating:
                    form = CustomForm(id=form_id, created_by=request.user.get_username())
                form.slug = data.pop("slug")
                form.status = data.pop("status")
                form.max_submissions = data.pop("maxSubmissions", None)
                form.deadline = data.pop("deadlineIso", None)
                form.automations = data.pop("automations", form.automations)
                form.definition = data
                form.save(force_insert=creating)
                audit(request, form.pk, "create" if creating else "update")
        except IntegrityError:
            return failure("این نامک یا شناسه قبلاً ثبت شده است.", 409)
        return Response({"success": True, "form": form_data(form, True), "message": "فرم ذخیره شد."})


def clean_submission(fields, answers, files):
    if not isinstance(answers, dict):
        raise ValueError("پاسخ‌های فرم نامعتبر است.")
    field_ids = {f["id"] for f in fields}
    upload_keys = {"attachment_" + f["id"] for f in fields if f["type"] in ("voice_recording", "file_upload")}
    if set(answers) - field_ids or set(files) - upload_keys:
        raise ValueError("فیلد ناشناخته در پاسخ وجود دارد.")
    if sum(f.size for _, group in files.lists() for f in group) > 20 * 1024 * 1024:
        raise ValueError("حجم کل فایل‌ها بیش از ۲۰ مگابایت است.")
    cleaned, uploads, contact = {}, {}, {}
    for field in fields:
        key, kind = field["id"], field["type"]
        value = answers.get(key)
        invalid = f"پاسخ معتبر برای «{field['label']}» وارد کنید."
        if kind in ("voice_recording", "file_upload"):
            group = files.getlist("attachment_" + key)
            if group:
                upload = group[0]
                max_bytes = field.get("maxFileSizeMb", 10) * 1024 * 1024
                if len(group) != 1 or not 0 < upload.size <= max_bytes:
                    raise ValueError(invalid)
                try:
                    scan_uploaded_file(upload, max_bytes=max_bytes)
                except UploadSecurityError as exc:
                    raise ValueError(exc.message_fa) from exc
                uploads[key] = upload
                cleaned[key] = upload.name
                continue
            if value:
                raise ValueError(invalid)
        if isinstance(value, str):
            value = value.strip()
        if value is None or value == "" or value == []:
            if field.get("isRequired"):
                raise ValueError(invalid)
            continue
        if kind == "checkbox":
            if not isinstance(value, list) or not all(v in field["options"] for v in value) or len(value) > len(field["options"]):
                raise ValueError(invalid)
        elif kind == "rating":
            if isinstance(value, bool) or str(value) not in ("1", "2", "3", "4", "5"):
                raise ValueError(invalid)
            value = int(value)
        elif not isinstance(value, str) or len(value) > 16000 or "\x00" in value:
            raise ValueError(invalid)
        elif kind in ("select", "radio") and value not in field["options"]:
            raise ValueError(invalid)
        elif kind == "email":
            try:
                validate_email(value)
            except ValidationError:
                raise ValueError(invalid) from None
            if len(value) > 254:
                raise ValueError(invalid)
            contact.setdefault("email", value)
        elif kind == "phone":
            if len(value) > 64:
                raise ValueError(invalid)
            contact.setdefault("phone", value)
        elif kind == "date":
            try:
                date.fromisoformat(value)
            except ValueError:
                raise ValueError(invalid) from None
        cleaned[key] = value
    return cleaned, uploads, contact


class PublicForm(APIView):
    permission_classes = [AllowAny]

    def get(self, request, slug):
        form = CustomForm.objects.exclude(status="draft").filter(slug=slug).first()
        if not form:
            return failure("فرم یافت نشد.", 404)
        CustomForm.objects.filter(pk=form.pk).update(view_count=F("view_count") + 1)
        return Response({"success": True, "form": form_data(form)}, headers={"Cache-Control": "no-store"})

    @transaction.atomic
    def post(self, request, slug):
        if not isinstance(request.data, dict):
            return failure("درخواست نامعتبر است.")
        form = CustomForm.objects.select_for_update().exclude(status="draft").filter(slug=slug).first()
        if not form:
            return failure("فرم یافت نشد.", 404)
        try:
            request_id = uuid.UUID(str(request.data["requestId"])) if "requestId" in request.data else None
        except (ValueError, TypeError):
            return failure("شناسه درخواست نامعتبر است.")
        prior = form.submissions.filter(request_id=request_id).first() if request_id else None
        if not prior:
            if unavailable(form):
                return failure("مهلت یا ظرفیت ثبت پاسخ به پایان رسیده است.", 409)
            answers = request.data.get("answers", {})
            try:
                if isinstance(answers, str):
                    answers = json.loads(answers)
                cleaned, uploads, contact = clean_submission(form.definition["fields"], answers, request.FILES)
            except ValueError as exc:
                return failure(str(exc))
            prior = form.submissions.create(request_id=request_id, answers=cleaned, **contact)
            for key, upload in uploads.items():
                prior.attachments.create(field_id=key, filename=upload.name, content=upload.read())
        return Response({"success": True, "submissionId": str(prior.pk), "message": form.definition["successMessageFa"]})


class OperatorSubmissions(OperatorView):
    def get(self, request):
        files = Prefetch("attachments", queryset=CustomFormAttachment.objects.defer("content"))
        rows = CustomFormSubmission.objects.select_related("form").prefetch_related(files).order_by("-submitted_at")
        key = request.query_params.get("formId")
        if key and key != "all":
            rows = rows.filter(Q(form_id=key) | Q(form__slug=key))
        data = [{"id": str(row.pk), "formId": row.form_id, "formSlug": row.form.slug,
                 "submittedAt": row.submitted_at, "respondentEmail": row.email, "respondentPhone": row.phone,
                 "answers": row.answers, "attachments": {a.field_id: str(a.pk) for a in row.attachments.all()},
                 "telegramStatus": "skipped", "webhookStatus": "skipped", "smsStatus": "skipped"}
                for row in rows]
        return Response({"success": True, "submissions": data, "count": len(data)})

    def post(self, request):
        return failure("ارسال خودکار پاسخ‌ها هنوز راه‌اندازی نشده است.", 503)


class OperatorAttachment(OperatorView):
    def get(self, request, attachment_id):
        attachment = CustomFormAttachment.objects.filter(pk=attachment_id).first()
        if not attachment:
            return failure("فایل یافت نشد.", 404)
        response = HttpResponse(bytes(attachment.content), content_type="application/octet-stream")
        response["Content-Disposition"] = content_disposition_header(True, attachment.filename)
        response["X-Content-Type-Options"] = "nosniff"
        return response


class OperatorWebhookTest(OperatorView):
    def post(self, request):
        target = os.environ.get("ENDOORA_FORM_TEST_WEBHOOK_URL", "")
        if not target.startswith("https://") or request.data.get("url") != target:
            return failure("مقصد آزمایشی وب‌هوک روی سرور پیکربندی نشده است.", 503)
        start = monotonic()
        destination = urlsplit(target)
        connection = HTTPSConnection(destination.hostname, destination.port, timeout=5)
        try:
            path = destination.path or "/"
            if destination.query:
                path += "?" + destination.query
            connection.request("POST", path, body=b'{"event":"form_submission.test"}',
                               headers={"Content-Type": "application/json", "X-Endoora-Webhook-Test": "true"})
            status = connection.getresponse().status
        except (OSError, HTTPException):
            status = 0
        finally:
            connection.close()
        ok = 200 <= status < 300
        return Response({"success": ok, "latencyMs": round((monotonic() - start) * 1000),
                         "statusCode": status, "message": "اتصال برقرار شد." if ok else "اتصال برقرار نشد."})
