from django.db import models
from emp.models.emp_Empleado import emp_Empleado


class Notificacion(models.Model):
    TIPO_CHOICES = [
        ('tarea', 'Tarea'),
        ('proyecto', 'Proyecto'),
        ('capacitacion', 'Capacitación'),
        ('evaluacion', 'Evaluación'),
        ('contrato', 'Contrato'),
        ('asistencia', 'Asistencia'),
        ('documento', 'Documento'),
        ('vacaciones', 'Vacaciones'),
        ('permiso', 'Permiso'),
        ('nomina', 'Nómina'),
        ('ascenso', 'Ascenso'),
        ('beneficio', 'Beneficio'),
        ('empleado', 'Empleado'),
        ('seguridad', 'Seguridad'),
    ]
    PRIORIDAD_CHOICES = [
        ('alta', 'Alta'),
        ('media', 'Media'),
        ('baja', 'Baja'),
    ]

    NotificacionID = models.AutoField(primary_key=True)
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='notificaciones')
    Titulo = models.CharField(max_length=180)
    Mensaje = models.TextField()
    Tipo = models.CharField(max_length=30, choices=TIPO_CHOICES)
    Prioridad = models.CharField(max_length=20, choices=PRIORIDAD_CHOICES, default='media')
    Url = models.CharField(max_length=255, blank=True, default='')
    Clave = models.CharField(max_length=255)
    Leida = models.BooleanField(default=False)
    FechaCreacion = models.DateTimeField(auto_now_add=True)
    FechaLectura = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'notificaciones_notificacion'
        constraints = [models.UniqueConstraint(fields=['Empleado', 'Clave'], name='unique_notificacion_empleado_clave')]
        ordering = ['Leida', '-FechaCreacion']
