from django.db import models
from emp.models.emp_Empleado import emp_Empleado
from ccp.models.ccp_Proyecto import ccp_Proyecto

class ccp_EmpleadoProyecto(models.Model):
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='empleado_proyecto')
    Proyecto = models.ForeignKey(ccp_Proyecto, on_delete=models.CASCADE, related_name='proyectos_realizados')
    FechaAsignacion = models.DateField()

    class Meta:
        unique_together = ('Empleado', 'Proyecto')
        db_table = 'ccp_EmpleadoProyecto'

    def __str__(self):
        return f"{self.Empleado} - {self.Proyecto}"