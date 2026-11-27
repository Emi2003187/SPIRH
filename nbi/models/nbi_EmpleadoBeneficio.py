from django.db import models
from emp.models.emp_Empleado import emp_Empleado
from nbi.models.nbi_Beneficio import nbi_Beneficio

class nbi_EmpleadoBeneficio(models.Model):
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='empleado_obtiene_beneficio')
    Beneficio = models.ForeignKey(nbi_Beneficio, on_delete=models.CASCADE, related_name='beneficio_a_obtener')

    class Meta:
        unique_together = ('Empleado', 'Beneficio')
        db_table = 'nbi_EmpleadoBeneficio'

    def __str__(self):
        return f"{self.Empleado} - {self.Beneficio}"