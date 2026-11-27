from django.db import models
from emp.models.emp_Empleado import emp_Empleado
from nbi.models.nbi_InformeMotivo import nbi_InformeMotivo

class nbi_Informe(models.Model):
    InformeID = models.AutoField(primary_key=True)
    Fecha = models.DateField()
    Descripcion = models.TextField()
    Motivo = models.ForeignKey(nbi_InformeMotivo, on_delete=models.CASCADE, related_name='motivos')
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='empleado_informes')

    def __str__(self):
        return f"{self.Fecha} - {self.Motivo}"
    
    class Meta:
        db_table = 'nbi_Informe'