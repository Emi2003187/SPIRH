from django.db import models

class ccp_AreaTrabajo(models.Model):
    AreaTrabajoID = models.AutoField(primary_key=True)
    Nombre = models.CharField(max_length=100)
    Descripcion = models.TextField()

    def __str__(self):
        return self.Nombre
    
    class Meta:
        db_table = 'ccp_AreaTrabajo'