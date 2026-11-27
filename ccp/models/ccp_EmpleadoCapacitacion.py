from django.db import models
from emp.models.emp_Empleado import emp_Empleado
from ccp.models.ccp_Capacitacion import ccp_Capacitacion

class ccp_EmpleadoCapacitacion(models.Model):
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='empleado_capacitaciones')
    Capacitacion = models.ForeignKey(ccp_Capacitacion, on_delete=models.CASCADE, related_name='capacitaciones_realizadas')
    Conclusion = models.TextField()
    Certificacion = models.CharField(max_length=100)

    class Meta:
        unique_together = ('Empleado', 'Capacitacion')
        db_table = 'ccp_EmpleadoCapacitacion'

    def __str__(self):
        return f"{self.Empleado} - {self.Capacitacion}"