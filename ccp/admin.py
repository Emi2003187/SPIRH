from django.contrib import admin
from .models.ccp_AreaTrabajo import ccp_AreaTrabajo
from .models.ccp_Departamento import ccp_Departamento
from .models.ccp_Proyecto import ccp_Proyecto
from .models.ccp_Puesto import ccp_Puesto
from .models.ccp_Tarea import ccp_Tarea
from .models.ccp_Contratacion import ccp_Contratacion
from .models.ccp_Capacitacion import ccp_Capacitacion
from .models.ccp_Documento import ccp_Documento
from .models.ccp_Evaluacion import ccp_Evaluacion
from .models.ccp_EmpleadoCapacitacion import ccp_EmpleadoCapacitacion
from .models.ccp_EmpleadoProyecto import ccp_EmpleadoProyecto

# Register your models here.
admin.site.register(ccp_AreaTrabajo)
admin.site.register(ccp_Departamento)
admin.site.register(ccp_Proyecto)
admin.site.register(ccp_Puesto)
admin.site.register(ccp_Tarea)
admin.site.register(ccp_Contratacion)
admin.site.register(ccp_Capacitacion)
admin.site.register(ccp_Documento)
admin.site.register(ccp_Evaluacion)
admin.site.register(ccp_EmpleadoCapacitacion)
admin.site.register(ccp_EmpleadoProyecto)
