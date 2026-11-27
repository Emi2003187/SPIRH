from django.db import models
from ccp.models.ccp_Departamento import ccp_Departamento

class ccp_Puesto(models.Model):
    PuestoID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=100)
    Salario = models.DecimalField(max_digits=10, decimal_places=2)
    Descripcion = models.TextField()
    Departamento = models.ForeignKey(ccp_Departamento, on_delete=models.CASCADE, related_name='puestos')

    def __str__(self):
        return self.Nombre
    
    class Meta:
        db_table = 'ccp_Puesto'