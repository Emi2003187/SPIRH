from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = [('emp', '0001_initial')]
    operations = [
        migrations.CreateModel(
            name='Notificacion',
            fields=[
                ('NotificacionID', models.AutoField(primary_key=True, serialize=False)),
                ('Titulo', models.CharField(max_length=180)),
                ('Mensaje', models.TextField()),
                ('Tipo', models.CharField(choices=[('tarea', 'Tarea'), ('proyecto', 'Proyecto'), ('capacitacion', 'Capacitación'), ('evaluacion', 'Evaluación'), ('contrato', 'Contrato')], max_length=30)),
                ('Prioridad', models.CharField(choices=[('alta', 'Alta'), ('media', 'Media'), ('baja', 'Baja')], default='media', max_length=20)),
                ('Url', models.CharField(blank=True, default='', max_length=255)),
                ('Clave', models.CharField(max_length=255)),
                ('Leida', models.BooleanField(default=False)),
                ('FechaCreacion', models.DateTimeField(auto_now_add=True)),
                ('FechaLectura', models.DateTimeField(blank=True, null=True)),
                ('Empleado', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='notificaciones', to='emp.emp_empleado')),
            ],
            options={'db_table': 'notificaciones_notificacion', 'ordering': ['Leida', '-FechaCreacion']},
        ),
        migrations.AddConstraint(
            model_name='notificacion',
            constraint=models.UniqueConstraint(fields=('Empleado', 'Clave'), name='unique_notificacion_empleado_clave'),
        ),
    ]
