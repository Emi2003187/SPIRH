import os
from django.db import models

# Otros modelos pueden seguir siendo importados directamente si no hay problemas de dependencia circular
from emp.models.emp_Ciudad import emp_Ciudad
from emp.models.emp_Horario import emp_Horario
from emp.models.emp_Credenciales import emp_Credenciales
from ccp.models.ccp_Puesto import ccp_Puesto

def path_and_rename(instance, filename):
    ext = filename.split('.')[-1]
    filename = f'{instance.NombrePila}.{ext}'
    return os.path.join('fotos_empleados/', filename)

class emp_Empleado(models.Model):
    EmpleadoID = models.AutoField(primary_key=True)
    NombrePila = models.CharField(max_length=100)
    ApellidoPat = models.CharField(max_length=100)
    ApellidoMat = models.CharField(max_length=100)
    FechaNacimiento = models.DateField()
    Genero = models.CharField(max_length=20)
    Foto = models.ImageField(upload_to=path_and_rename, blank=True, null=True)
    Direccion = models.TextField()
    FechaRegistro = models.DateTimeField()
    Puesto = models.ForeignKey(ccp_Puesto, on_delete=models.CASCADE, related_name='empleados')
    Horario = models.ForeignKey(emp_Horario, on_delete=models.CASCADE, related_name='empleados')
    Ciudad = models.ForeignKey(emp_Ciudad, on_delete=models.CASCADE, related_name='empleados')
    Credenciales = models.ForeignKey(emp_Credenciales, on_delete=models.CASCADE, related_name='empleados')
    Escolaridad = models.ForeignKey('emp_Escolaridad', on_delete=models.CASCADE, related_name='empleados')  # Usar cadena

    def __str__(self):
        return f"{self.NombrePila} {self.ApellidoPat} {self.ApellidoMat}"
    
    class Meta:
        db_table = 'emp_empleado'  # Cambiado al nuevo nombre de la tabla
