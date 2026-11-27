from django.db import models


class emp_Pais(models.Model):
    PaisID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=100)

    def __str__(self):
        return self.Nombre
    
    class Meta:
        db_table = 'emp_Pais'