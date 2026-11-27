from django.db import models
from emp.models.emp_Empleado import emp_Empleado

class ccp_Capacitacion(models.Model):
    CapacitacionID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=100)
    Descripcion = models.TextField()
    FechaInicio = models.DateField()
    FechaFin = models.DateField()
    Estado = models.CharField(max_length=50)
    Comentarios = models.TextField()
    Capacitador = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='capacitaciones')

    def __str__(self):
        return self.Nombre
    
    class Meta:
        db_table = 'ccp_Capacitacion'