import uuid

from django.db import models
from django.utils import timezone


class emp_AsistenciaQR(models.Model):
    QRID = models.AutoField(primary_key=True)
    Token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    CreadoEn = models.DateTimeField(auto_now_add=True)
    ExpiraEn = models.DateTimeField()
    Activo = models.BooleanField(default=True)

    def esta_vigente(self):
        return self.Activo and self.ExpiraEn > timezone.now()

    class Meta:
        db_table = 'emp_AsistenciaQR'
