from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('notificaciones', '0001_initial')]
    operations = [
        migrations.AlterField(
            model_name='notificacion',
            name='Tipo',
            field=models.CharField(
                choices=[
                    ('tarea', 'Tarea'), ('proyecto', 'Proyecto'), ('capacitacion', 'Capacitación'),
                    ('evaluacion', 'Evaluación'), ('contrato', 'Contrato'), ('asistencia', 'Asistencia'),
                    ('documento', 'Documento'), ('vacaciones', 'Vacaciones'), ('permiso', 'Permiso'),
                    ('nomina', 'Nómina'), ('ascenso', 'Ascenso'), ('beneficio', 'Beneficio'),
                    ('empleado', 'Empleado'), ('seguridad', 'Seguridad'),
                ],
                max_length=30,
            ),
        ),
    ]
