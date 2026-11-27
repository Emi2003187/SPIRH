from django.db import models

class nbi_DerechoVacaciones(models.Model):
    DerechoVacacionesID = models.AutoField(primary_key=True)
    AnosLaborados = models.IntegerField()
    DiasVacaciones = models.IntegerField()
    Estado = models.CharField(max_length=50)

    def __str__(self):
        return f"{self.AnosLaborados} años - {self.DiasVacaciones} días"
    
    class Meta:
        db_table = 'nbi_DerechoVacaciones'