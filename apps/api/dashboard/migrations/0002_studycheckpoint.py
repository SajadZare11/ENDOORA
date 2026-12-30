from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("dashboard", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]
    operations = [
        migrations.CreateModel(
            name="StudyCheckpoint",
            fields=[
                ("user", models.OneToOneField(primary_key=True, serialize=False, on_delete=models.CASCADE, to=settings.AUTH_USER_MODEL)),
                ("state", models.JSONField(default=dict)),
            ],
        ),
    ]
