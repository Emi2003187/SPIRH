from django.db import models
from emp.models.emp_Empleado import emp_Empleado
from nbi.models.nbi_DerechoVacaciones import nbi_DerechoVacaciones

class nbi_Vacaciones(models.Model):
    VacacionesID = models.AutoField(primary_key=True)
    FechaComienzo = models.DateField()
    FechaTermino = models.DateField()
    DiasTotales = models.IntegerField()
    Estado = models.CharField(max_length=50)
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='empleado_vacaciones')
    DerechoVacaciones = models.ForeignKey(nbi_DerechoVacaciones, on_delete=models.CASCADE, related_name='derecho_vacaciones')

    def __str__(self):
        return f"{self.FechaComienzo} - {self.FechaTermino} ({self.Empleado})"
    
    class Meta:
        db_table = 'nbi_Vacaciones'