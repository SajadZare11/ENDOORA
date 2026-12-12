from rest_framework import serializers


class FieldDefinition(serializers.Serializer):
    id = serializers.RegexField(r"^[A-Za-z0-9_-]+$", max_length=80)
    type = serializers.ChoiceField(choices=(
        "text", "textarea", "radio", "checkbox", "select", "rating",
        "voice_recording", "file_upload", "phone", "email", "date",
    ))
    label = serializers.CharField(max_length=500)
    placeholder = serializers.CharField(required=False, allow_blank=True, max_length=500)
    helpText = serializers.CharField(required=False, allow_blank=True, max_length=2000)
    isRequired = serializers.BooleanField(default=False)
    options = serializers.ListField(child=serializers.CharField(max_length=300), max_length=100, required=False)
    defaultValue = serializers.CharField(required=False, allow_blank=True, max_length=500)
    maxFileSizeMb = serializers.IntegerField(min_value=1, max_value=20, required=False)
    maxRecordingSeconds = serializers.IntegerField(min_value=1, max_value=900, required=False)

    def validate(self, attrs):
        if attrs["type"] in ("select", "radio", "checkbox") and not attrs.get("options"):
            raise serializers.ValidationError("گزینه‌های این فیلد را وارد کنید.")
        return attrs


class AutomationSettings(serializers.Serializer):
    telegramEnabled = serializers.BooleanField(default=False)
    telegramChatId = serializers.CharField(default="", allow_blank=True, max_length=200)
    smsEnabled = serializers.BooleanField(default=False)
    smsTemplate = serializers.CharField(default="", allow_blank=True, max_length=500)
    webhookEnabled = serializers.BooleanField(default=False)
    webhookUrl = serializers.URLField(default="", allow_blank=True, max_length=1000)


class FormDefinition(serializers.Serializer):
    id = serializers.RegexField(r"^[A-Za-z0-9_-]+$", max_length=80, required=False)
    slug = serializers.SlugField(max_length=150, allow_unicode=True)
    status = serializers.ChoiceField(choices=("published", "draft", "closed"), default="draft")
    titleFa = serializers.CharField(max_length=300)
    titleEn = serializers.CharField(default="", allow_blank=True, max_length=300)
    descriptionFa = serializers.CharField(default="", allow_blank=True, max_length=6000)
    coverBannerUrl = serializers.CharField(required=False, allow_blank=True, max_length=1000)
    successMessageFa = serializers.CharField(default="پاسخ شما با موفقیت ثبت شد.", max_length=1000)
    redirectUrl = serializers.CharField(required=False, allow_blank=True, max_length=1000)
    fields = FieldDefinition(many=True, max_length=80)
    maxSubmissions = serializers.IntegerField(required=False, allow_null=True, min_value=1)
    deadlineIso = serializers.DateTimeField(required=False, allow_null=True)
    automations = AutomationSettings(required=False)

    def validate_fields(self, fields):
        if len({field["id"] for field in fields}) != len(fields):
            raise serializers.ValidationError("شناسه فیلدها باید متفاوت باشد.")
        return fields
