from django.db import models
from emp.models.emp_Empleado import emp_Empleado

class nbi_Beneficio(models.Model):
    BeneficioID = models.AutoField(primary_key=True)
    Tipo = models.CharField(max_length=50)
    Fecha = models.DateField()
    Monto = models.DecimalField(max_digits=10, decimal_places=2)
    Descripcion = models.TextField()
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='beneficios')

    def __str__(self):
        return f"{self.Tipo} - {self.Monto}"
    
    class Meta:
        db_table = 'nbi_Beneficio'