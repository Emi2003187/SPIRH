from django.db import models

class nbi_InformeMotivo(models.Model):
    InformeMotivoID = models.AutoField(primary_key=True)
    Descripcion = models.TextField()
    Ambito = models.CharField(max_length=50)

    def __str__(self):
        return self.Descripcion
    
    class Meta:
        db_table = 'nbi_InformeMotivo'