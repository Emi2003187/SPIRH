from django.contrib import admin
from .models.emp_Ciudad import emp_Ciudad
from .models.emp_Estado import emp_Estado
from .models.emp_Pais import emp_Pais
from .models.emp_Rol import emp_Rol
from .models.emp_Credenciales import emp_Credenciales
from .models.emp_Horario import emp_Horario
from .models.emp_Escolaridad import emp_Escolaridad
from .models.emp_Empleado import emp_Empleado
from .models.emp_Asistencia import emp_Asistencia

# Register your models here.
admin.site.register(emp_Ciudad)
admin.site.register(emp_Estado)
admin.site.register(emp_Pais)
admin.site.register(emp_Rol)
admin.site.register(emp_Credenciales)
admin.site.register(emp_Horario)
admin.site.register(emp_Escolaridad)
admin.site.register(emp_Empleado)
admin.site.register(emp_Asistencia)
