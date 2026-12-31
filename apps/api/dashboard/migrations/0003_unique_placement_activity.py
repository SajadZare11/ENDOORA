from django.db import migrations, models
from django.db.models.fields.json import KeyTextTransform


def collapse_repeated_placements(apps, schema_editor):
    # Only the derived feed entries are duplicates. Keep the earliest event.
    rows = apps.get_model("dashboard", "LearnerActivity").objects.using(
        schema_editor.connection.alias
    ).filter(activity_type="placement_completed", metadata__has_key="placement_id")
    repeated = (
        rows.order_by().values("user_id", "metadata__placement_id")
        .annotate(total=models.Count("pk")).filter(total__gt=1)
    )
    for event in repeated:
        group = rows.filter(user_id=event["user_id"], metadata__placement_id=event["metadata__placement_id"])
        first = group.order_by("created_at", "pk").values_list("pk", flat=True).first()
        group.exclude(pk=first).delete()


class Migration(migrations.Migration):
    dependencies = [("dashboard", "0002_studycheckpoint")]

    operations = [
        migrations.RunPython(collapse_repeated_placements, migrations.RunPython.noop),
        migrations.AddConstraint(
            model_name="learneractivity",
            constraint=models.UniqueConstraint(
                "user", KeyTextTransform("placement_id", "metadata"),
                condition=models.Q(activity_type="placement_completed"),
                name="dashboard_unique_placement",
            ),
        ),
    ]
