from django.urls import path, include
from rest_framework import routers
from nbi.views.Ascenso import AscensoViewSet
from nbi.views.Beneficio import BeneficioViewSet
from nbi.views.DerechoVacaciones import DerechoVacacionesViewSet
from nbi.views.EmpleadoBeneficio import EmpleadoBeneficioViewSet
from nbi.views.Informe import InformeViewSet
from nbi.views.InformeMotivo import InformeMotivoViewSet
from nbi.views.Permiso import PermisoViewSet
from nbi.views.Prenomina import PrenominaViewSet
from nbi.views.Vacaciones import VacacionesViewSet

router = routers.DefaultRouter()
router.register(r'ascenso', AscensoViewSet)
router.register(r'beneficio', BeneficioViewSet)
router.register(r'derechovacaciones', DerechoVacacionesViewSet)
router.register(r'empleadobeneficio', EmpleadoBeneficioViewSet)
router.register(r'informe', InformeViewSet)
router.register(r'informemotivo', InformeMotivoViewSet)
router.register(r'permiso', PermisoViewSet)
router.register(r'prenomina', PrenominaViewSet)
router.register(r'vacaciones', VacacionesViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
