from django.db import models
from emp.models.emp_Pais import emp_Pais

class emp_Estado(models.Model):
    EstadoID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=100)
    Pais = models.ForeignKey(emp_Pais, on_delete=models.CASCADE, related_name='estados')

    def __str__(self):
        return self.Nombre
    
    class Meta:
        db_table = 'emp_Estado'