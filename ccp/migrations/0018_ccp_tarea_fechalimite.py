from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('ccp', '0017_ccp_tarea_progreso'),
    ]

    operations = [
        migrations.AddField(
            model_name='ccp_tarea',
            name='FechaLimite',
            field=models.DateField(blank=True, null=True),
        ),
    ]
