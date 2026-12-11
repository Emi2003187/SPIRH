from django.db import migrations, models


def copiar_progreso_desde_estado(apps, schema_editor):
    Tarea = apps.get_model('ccp', 'ccp_Tarea')
    Proyecto = apps.get_model('ccp', 'ccp_Proyecto')

    Tarea.objects.filter(Estado='Terminado').update(Progreso=100)
    for proyecto in Proyecto.objects.all():
        tareas = Tarea.objects.filter(ProyectoID=proyecto.ProyectoID)
        total = tareas.count()
        proyecto.Progreso = round(sum(tarea.Progreso for tarea in tareas) / total) if total else 0
        proyecto.save(update_fields=['Progreso'])


class Migration(migrations.Migration):
    dependencies = [
        ('ccp', '0016_alter_ccp_proyecto_progreso'),
    ]

    operations = [
        migrations.AddField(
            model_name='ccp_tarea',
            name='Progreso',
            field=models.PositiveSmallIntegerField(default=0),
        ),
        migrations.RunPython(copiar_progreso_desde_estado, migrations.RunPython.noop),
    ]
