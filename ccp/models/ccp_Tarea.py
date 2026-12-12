from django.db import models
from emp.models.emp_Empleado import emp_Empleado

class ccp_Tarea(models.Model):
    TareaID = models.AutoField(primary_key=True)
    Descripcion = models.TextField()
    Estado = models.CharField(max_length=50)
    Progreso = models.PositiveSmallIntegerField(default=0)
    FechaLimite = models.DateField(null=True, blank=True)
    EmpleadoID = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE)
    ProyectoID = models.ForeignKey('ccp_Proyecto', on_delete=models.CASCADE, related_name='proyectos', null=True, blank=True)
    CapacitacionID = models.ForeignKey('ccp_Capacitacion', on_delete=models.CASCADE, related_name='tareas', null=True, blank=True)

    def save(self, *args, **kwargs):
        if self.Progreso <= 0:
            self.Estado = 'Por Hacer'
        elif self.Progreso >= 100:
            self.Estado = 'Terminado'
        else:
            self.Estado = 'En Proceso'
        super().save(*args, **kwargs)

    def __str__(self):
        return self.Descripcion
    
    class Meta:
        db_table = 'ccp_Tarea'
