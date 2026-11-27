from django.db import models
from emp.models.emp_Empleado import emp_Empleado

class nbi_Permiso(models.Model):
    PermisoID = models.AutoField(primary_key=True)
    Tipo = models.CharField(max_length=50)
    FechaInicio = models.DateField()
    FechaFin = models.DateField()
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='permisos')

    def __str__(self):
        return f"{self.Tipo} - {self.FechaInicio} a {self.FechaFin}"
    
    class Meta:
        db_table = 'nbi_Permiso'