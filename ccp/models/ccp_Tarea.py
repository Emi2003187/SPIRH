from django.db import models
from emp.models.emp_Empleado import emp_Empleado
from ccp.models.ccp_Proyecto import ccp_Proyecto

class ccp_Tarea(models.Model):
    TareaID = models.AutoField(primary_key=True)
    Descripcion = models.TextField()
    Estado = models.CharField(max_length=50)
    EmpleadoID = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE)
    ProyectoID = models.ForeignKey(ccp_Proyecto, on_delete=models.CASCADE, related_name='proyectos')

    def __str__(self):
        return self.Descripcion
    
    class Meta:
        db_table = 'ccp_Tarea'