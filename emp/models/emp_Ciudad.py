from django.db import models
from emp.models.emp_Estado import emp_Estado
class emp_Ciudad(models.Model):
    CiudadID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=100)
    Estado = models.ForeignKey(emp_Estado, on_delete=models.CASCADE, related_name='ciudades')

    def __str__(self):
        return self.Nombre


    class Meta:
        db_table = 'emp_Ciudad'