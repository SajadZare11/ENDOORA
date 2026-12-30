from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("gamification", "0003_skill_games")]
    operations = [
        migrations.AddField(model_name="skillgameround", name="ranked", field=models.BooleanField(default=True)),
    ]
