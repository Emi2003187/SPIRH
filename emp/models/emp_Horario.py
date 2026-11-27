from django.db import models

class emp_Horario(models.Model):
    HorarioID = models.AutoField(primary_key=True)
    Dias = models.CharField(max_length=50)
    HoraEntrada = models.TimeField()
    HoraSalida = models.TimeField()

    def __str__(self):
        return f"{self.Dias}: {self.HoraEntrada} - {self.HoraSalida}"
    
    class Meta:
        db_table = 'emp_Horario'