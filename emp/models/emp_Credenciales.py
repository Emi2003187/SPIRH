from django.db import models
from emp.models.emp_Rol import emp_Rol
from django.utils import timezone
import bcrypt

class emp_Credenciales(models.Model):
    CredencialID = models.AutoField(primary_key=True)
    Correo = models.CharField(max_length=100)
    Usuario = models.CharField(max_length=50)
    Contrasena = models.CharField(max_length=255)
    Telefono = models.CharField(max_length=20)
    Estado = models.CharField(max_length=50)
    UltimoInicioSesion = models.DateTimeField(default=timezone.now)
    Rol = models.ForeignKey(emp_Rol, on_delete=models.CASCADE, related_name='credenciales')

    def save(self, *args, **kwargs):
        # Hashea solo contraseñas nuevas en texto plano.
        if self.Contrasena and not self.Contrasena.startswith(('$2a$', '$2b$', '$2y$')):
            self.Contrasena = bcrypt.hashpw(self.Contrasena.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        super().save(*args, **kwargs)

    def __str__(self):
        return self.Usuario

    class Meta:
        db_table = 'emp_Credenciales'
