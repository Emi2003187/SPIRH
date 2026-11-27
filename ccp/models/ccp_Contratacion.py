from django.db import models
from emp.models.emp_Empleado import emp_Empleado
from ccp.models.ccp_AreaTrabajo import ccp_AreaTrabajo

class ccp_Contratacion(models.Model):
    TIPO_CHOICES = [
        ('Obra o labor', 'Obra o labor'),
        ('Termino fijo', 'Termino fijo'),
        ('Termino indefinido', 'Termino indefinido'),
        ('Aprendizaje', 'Aprendizaje'),
        ('Temporal', 'Temporal'),
    ]

    ContratacionID = models.AutoField(primary_key=True)
    FechaContratacion = models.DateField()
    SalarioInicial = models.DecimalField(max_digits=10, decimal_places=2)
    TipoContrato = models.CharField(max_length=50, choices=TIPO_CHOICES)
    DuracionAnios = models.IntegerField()
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE)
    AreaTrabajo = models.ForeignKey(ccp_AreaTrabajo, on_delete=models.CASCADE, related_name='areas_trabajo')

    def __str__(self):
        return f"{self.FechaContratacion} - {self.Empleado}"
    
    class Meta:
        db_table = 'ccp_Contratacion'