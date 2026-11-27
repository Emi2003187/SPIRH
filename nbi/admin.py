from django.contrib import admin
from .models.nbi_DerechoVacaciones import nbi_DerechoVacaciones
from .models.nbi_Beneficio import nbi_Beneficio
from .models.nbi_InformeMotivo import nbi_InformeMotivo
from .models.nbi_Informe import nbi_Informe
from .models.nbi_Permiso import nbi_Permiso
from .models.nbi_Vacaciones import nbi_Vacaciones
from .models.nbi_Ascenso import nbi_Ascenso
from .models.nbi_Prenomina import nbi_Prenomina
from .models.nbi_EmpleadoBeneficio import nbi_EmpleadoBeneficio

# Register your models here.
admin.site.register(nbi_DerechoVacaciones)
admin.site.register(nbi_Beneficio)
admin.site.register(nbi_InformeMotivo)
admin.site.register(nbi_Informe)
admin.site.register(nbi_Permiso)
admin.site.register(nbi_Vacaciones)
admin.site.register(nbi_Ascenso)
admin.site.register(nbi_Prenomina)
admin.site.register(nbi_EmpleadoBeneficio)

