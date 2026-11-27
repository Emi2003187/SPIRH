from django.db import models

class emp_Rol(models.Model):
    ROL_CHOICES = [
        ('Administrador', 'Administrador'),
        ('Jefe de Departamento', 'Jefe de Departamento'),
        ('Capacitador', 'Capacitador'),
        ('Empleado', 'Empleado'),
        ('Evaluador', 'Evaluador')

    ]

    RolID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=50, choices=ROL_CHOICES)
    Descripcion = models.TextField()

    def __str__(self):
        return self.Nombre
    
    class Meta:
        db_table = 'emp_Rol'

       