from django.db import models
from ccp.models.ccp_AreaTrabajo import ccp_AreaTrabajo

class ccp_Proyecto(models.Model):
    ProyectoID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=100)
    Descripcion = models.TextField()
    FechaInicio = models.DateField()
    FechaFin = models.DateField()
    Progreso = models.IntegerField(default=0)
    AreaTrabajoID = models.ForeignKey(ccp_AreaTrabajo, on_delete=models.CASCADE, related_name='AreaTrabajo_Proyecto')

    def __str__(self):
        return self.Nombre

    def calcular_progreso(self):
        tareas = self.proyectos.all()
        total_tareas = tareas.count()
        if total_tareas == 0:
            return 0
        progreso = sum(tarea.Progreso for tarea in tareas) / total_tareas
        return round(progreso)
    
    def actualizar_progreso(self):
        self.Progreso = self.calcular_progreso()
        self.save()

    class Meta:
        db_table = 'ccp_Proyecto'
