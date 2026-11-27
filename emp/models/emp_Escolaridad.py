# File: emp/models/emp_Escolaridad.py

from django.db import models

class emp_Escolaridad(models.Model):
    EscolaridadID = models.AutoField(primary_key=True)
    Descripcion = models.TextField()

    class Meta:
        db_table = 'emp_escolaridad'  # Cambiado al nuevo nombre de la tabla
