from django.db import models
from emp.models.emp_Empleado import emp_Empleado

class emp_Asistencia(models.Model):
    ESTADO_CHOICES = [
        ('Presente', 'Presente'),
        ('Ausente', 'Ausente'),
        ('Tarde', 'Tarde'),
        ('Justificado', 'Justificado'),
        ('Vacaciones', 'Vacaciones'),
    ]

    AsistenciaID = models.AutoField(primary_key=True)
    Fecha = models.DateField()
    HoraLlegada = models.TimeField(null=True, blank=True)
    HoraSalida = models.TimeField(null=True, blank=True)
    Estado = models.CharField(max_length=50, choices=ESTADO_CHOICES)
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='asistencias')

    def __str__(self):
        return f"{self.Fecha} - {self.EmpleadoID}"

    class Meta:
        db_table = 'emp_Asistencia'
