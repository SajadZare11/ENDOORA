from django.db import migrations


# Keep the existing public links and field IDs. Sample responses and counters
# from the former web demo are deliberately excluded.
TEMPLATES = [
    {
        "id": "frm_01",
        "slug": "ielts-placement-oral",
        "status": "published",
        "definition": {
            "titleFa": "آزمون تعیین سطح گفتاری و ارزیابی لهجه آیلتس",
            "titleEn": "IELTS Speaking Diagnostic & Audio Assessment",
            "descriptionFa": "لطفاً اطلاعات خود را وارد کنید و پاسخ بخش گفتاری را ضبط کنید.",
            "fields": [
                {
                    "id": "f_name",
                    "type": "text",
                    "label": "نام و نام خانوادگی",
                    "placeholder": "مثال: سارا محمدی",
                    "isRequired": True
                },
                {
                    "id": "f_phone",
                    "type": "phone",
                    "label": "شماره همراه",
                    "placeholder": "09121234567",
                    "isRequired": True
                },
                {
                    "id": "f_target_band",
                    "type": "select",
                    "label": "نمره هدف شما در آزمون آیلتس (Target Band)",
                    "isRequired": True,
                    "options": [
                        "Band 6.0",
                        "Band 6.5",
                        "Band 7.0",
                        "Band 7.5",
                        "Band 8.0+"
                    ]
                },
                {
                    "id": "f_speaking_audio",
                    "type": "voice_recording",
                    "label": "ضبط پاسخ صوتی به تاپیک اسپیکینگ پارت ۲ (Cue Card: Describe a memorable journey)",
                    "helpText": "دکمه ضبط را فشرده و بین ۶۰ تا ۱۲۰ ثانیه به انگلیسی صحبت کنید.",
                    "isRequired": True,
                    "maxRecordingSeconds": 120
                },
                {
                    "id": "f_prev_trf",
                    "type": "file_upload",
                    "label": "آپلود کارنامه قبلی آزمون (اختیاری - PDF یا تصویر)",
                    "isRequired": False,
                    "maxFileSizeMb": 5
                }
            ],
            "successMessageFa": "پاسخ شما با موفقیت ثبت شد."
        },
        "max_submissions": None
    },
    {
        "id": "frm_02",
        "slug": "teacher-recruitment",
        "status": "published",
        "definition": {
            "titleFa": "فرم جذب، مصاحبه و همکاری اساتید زبان انگلیسی",
            "titleEn": "Teacher Application & Onboarding",
            "descriptionFa": "اگر دارای مدرک بین‌المللی تدریس (CELTA / DELTA / TESOL) یا نمره آیلتس بالای ۸ هستید، به خانواده مدرسین ایندورا بپیوندید.",
            "fields": [
                {
                    "id": "t_name",
                    "type": "text",
                    "label": "نام و نام خانوادگی",
                    "placeholder": "نام کامل",
                    "isRequired": True
                },
                {
                    "id": "t_email",
                    "type": "email",
                    "label": "ایمیل رسمی",
                    "placeholder": "teacher@example.com",
                    "isRequired": True
                },
                {
                    "id": "t_experience_years",
                    "type": "radio",
                    "label": "سابقه تدریس تخصصی زبان انگلیسی:",
                    "isRequired": True,
                    "options": [
                        "کمتر از ۳ سال",
                        "۳ تا ۵ سال",
                        "۵ تا ۱۰ سال",
                        "بیش از ۱۰ سال"
                    ]
                },
                {
                    "id": "t_resume_file",
                    "type": "file_upload",
                    "label": "رزومه تحصیلی و شغلی (فایل PDF)",
                    "isRequired": True,
                    "maxFileSizeMb": 10
                },
                {
                    "id": "t_bio",
                    "type": "textarea",
                    "label": "خلاصه‌ای از سبک تدریس و دستاوردهای شاگردان شما",
                    "placeholder": "توضیح متدولوژی و روش کار...",
                    "isRequired": False
                }
            ],
            "successMessageFa": "پاسخ شما با موفقیت ثبت شد."
        },
        "max_submissions": None
    },
    {
        "id": "frm_03",
        "slug": "student-satisfaction-1403",
        "status": "published",
        "definition": {
            "titleFa": "نظرسنجی کیفیت دوره‌ها و ارزیابی رضایت زبان‌آموزان",
            "titleEn": "Student Course Satisfaction & NPS Survey",
            "descriptionFa": "دیدگاه‌های شما در بهبود کیفیت آموزش و قابلیت‌های هوش مصنوعی ایندورا تاثیر مستقیم دارد.",
            "fields": [
                {
                    "id": "s_overall_rating",
                    "type": "rating",
                    "label": "میزان رضایت کلی شما از پلتفرم ایندورا (از ۱ تا ۵ ستاره):",
                    "isRequired": True,
                    "defaultValue": 5
                },
                {
                    "id": "s_ai_feedback",
                    "type": "radio",
                    "label": "دقت بازخورد هوش مصنوعی در تصحیح اسپیکینگ و رایتینگ:",
                    "isRequired": True,
                    "options": [
                        "عالی و فراتر از انتظار",
                        "خوب و کاربردی",
                        "متوسط",
                        "نیاز به بهبود دارد"
                    ]
                },
                {
                    "id": "s_comments",
                    "type": "textarea",
                    "label": "چه ویژگی یا کلاسی مایلید به سایت اضافه شود؟",
                    "placeholder": "انتقادات و پیشنهادات شما...",
                    "isRequired": False
                }
            ],
            "successMessageFa": "پاسخ شما با موفقیت ثبت شد."
        },
        "max_submissions": None
    },
    {
        "id": "frm_04",
        "slug": "corporate-training-request",
        "status": "published",
        "definition": {
            "titleFa": "درخواست آموزش سازمانی و دوره‌های شرکتی",
            "titleEn": "Corporate Business English Training Inquiry",
            "descriptionFa": "ارتقای مهارت زبان تخصصی، مکاتبات بین‌المللی و مذاکره برای مدیران و پرسنل سازمان‌ها.",
            "fields": [
                {
                    "id": "c_org_name",
                    "type": "text",
                    "label": "نام شرکت یا سازمان",
                    "placeholder": "مثال: هلدینگ فناوری پیشرو",
                    "isRequired": True
                },
                {
                    "id": "c_contact_person",
                    "type": "text",
                    "label": "نام و سمت متقاضی",
                    "placeholder": "مثال: مدیر منابع انسانی",
                    "isRequired": True
                },
                {
                    "id": "c_phone",
                    "type": "phone",
                    "label": "تلفن تماس مستقیم",
                    "placeholder": "02188888888",
                    "isRequired": True
                },
                {
                    "id": "c_employee_count",
                    "type": "select",
                    "label": "تعداد پرسنل متقاضی آموزش:",
                    "isRequired": True,
                    "options": [
                        "۱۰ تا ۲۵ نفر",
                        "۲۵ تا ۵۰ نفر",
                        "۵۰ تا ۱۰۰ نفر",
                        "بیش از ۱۰۰ نفر"
                    ]
                }
            ],
            "successMessageFa": "پاسخ شما با موفقیت ثبت شد."
        },
        "max_submissions": None
    }
]


def seed_templates(apps, schema_editor):
    forms = apps.get_model("admin_dashboard", "CustomForm").objects.using(schema_editor.connection.alias)
    for template in TEMPLATES:
        forms.get_or_create(id=template["id"], defaults={**template, "created_by": "Endoora"})


class Migration(migrations.Migration):
    dependencies = [("admin_dashboard", "0002_custom_forms")]
    operations = [migrations.RunPython(seed_templates, migrations.RunPython.noop)]
