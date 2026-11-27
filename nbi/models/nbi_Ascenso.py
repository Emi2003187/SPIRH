from django.db import models
from emp.models.emp_Empleado import emp_Empleado


class nbi_Ascenso(models.Model):
    AscensoID = models.AutoField(primary_key=True)
    FechaAscenso = models.DateField()
    NuevoSalario = models.DecimalField(max_digits=10, decimal_places=2)
    Observaciones = models.TextField()
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='empleado_ascenso')
    Promotor = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='promotor_ascenso')

    def __str__(self):
        return f"{self.FechaAscenso} - {self.Empleado} (Promotor: {self.Promotor})"
    
    class Meta:
        db_table = 'nbi_Ascenso'