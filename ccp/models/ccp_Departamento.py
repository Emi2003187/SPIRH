from django.db import models
from ccp.models.ccp_AreaTrabajo import ccp_AreaTrabajo

class ccp_Departamento(models.Model):
    DepartamentoID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=100)
    Descripcion = models.TextField()
    AreaTrabajo = models.ForeignKey(ccp_AreaTrabajo, on_delete=models.CASCADE, related_name='departamentos')

    def __str__(self):
        return self.Nombre
    
    class Meta:
        db_table = 'ccp_Departamento'