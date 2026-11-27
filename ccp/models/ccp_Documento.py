import os
from django.db import models
from emp.models.emp_Empleado import emp_Empleado

def path_and_rename(instance, filename):
    ext = filename.split('.')[-1]
    # Utilizar la abreviatura y el nombre del empleado para el nombre del archivo
    filename = f'{instance.Abreviatura}_{instance.Empleado.NombrePila}.{ext}'
    return os.path.join('documentos/', filename)

class ccp_Documento(models.Model):
    DocumentoID = models.AutoField(primary_key=True)
    Descripcion = models.TextField()
    Tipo = models.CharField(max_length=50)
    Archivo = models.FileField(upload_to=path_and_rename)
    Abreviatura = models.CharField(max_length=10)
    Empleado = models.ForeignKey(emp_Empleado, on_delete=models.CASCADE, related_name='documentos')

    def __str__(self):
        return self.Descripcion
    
    class Meta:
        db_table = 'ccp_Documento'
