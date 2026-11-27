from django.db import models
from emp.models.emp_Empleado import emp_Empleado

class nbi_Prenomina(models.Model):
    PrenominaID = models.AutoField(primary_key=True)
    FechaPago = models.DateField()
    SalarioBase = models.DecimalField(max_digits=10, decimal_places=2)
    SalarioNeto = models.DecimalField(max_digits=10, decimal_places=2)
    OtrosPagos = models.DecimalField(max_digits=10, decimal_places=2)
    Deducciones = models.DecimalField(max_digits=10, decimal_places=2)
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='empleado_prenomina')

    def __str__(self):
        return f"{self.FechaPago} - {self.Empleado} (Neto: {self.SalarioNeto})"
    
    class Meta:
        db_table = 'nbi_Prenomina'