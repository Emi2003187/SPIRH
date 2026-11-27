from django.db import models
from emp.models.emp_Empleado import emp_Empleado

class ccp_Evaluacion(models.Model):
    EvaluacionID = models.AutoField(primary_key=True)
    Fecha = models.DateField()
    Hora = models.TimeField()
    Descripcion = models.TextField()
    Calificacion = models.DecimalField(max_digits=5, decimal_places=2)
    Comentarios = models.TextField()
    Estado = models.CharField(max_length=50)
    EmpleadoID = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='empleado_evaluaciones')
    EvaluadorID = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='evaluador_evaluaciones')

    def __str__(self):
        return f"{self.Fecha} - {self.Empleado}"
    
    class Meta:
        db_table = 'ccp_Evaluacion'