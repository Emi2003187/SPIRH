from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('ccp', '0018_ccp_tarea_fechalimite'),
    ]

    operations = [
        migrations.AlterField(
            model_name='ccp_tarea',
            name='ProyectoID',
            field=models.ForeignKey(blank=True, null=True, on_delete=models.deletion.CASCADE, related_name='proyectos', to='ccp.ccp_proyecto'),
        ),
        migrations.AddField(
            model_name='ccp_tarea',
            name='CapacitacionID',
            field=models.ForeignKey(blank=True, null=True, on_delete=models.deletion.CASCADE, related_name='tareas', to='ccp.ccp_capacitacion'),
        ),
    ]
