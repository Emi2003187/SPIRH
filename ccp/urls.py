from django.urls import path, include
from rest_framework import routers
from ccp.views.AreaTrabajo import AreaTrabajoViewSet
from ccp.views.Capacitacion import CapacitacionViewSet
from ccp.views.Contratacion import ContratacionViewSet
from ccp.views.Departamento import DepartamentoViewSet
from ccp.views.Documento import DocumentoViewSet
from ccp.views.EmpleadoCapacitacion import EmpleadoCapacitacionViewSet
from ccp.views.EmpleadoProyecto import EmpleadoProyectoViewSet
from ccp.views.Evaluacion import EvaluacionViewSet
from ccp.views.Proyecto import ProyectoViewSet
from ccp.views.Puesto import PuestoViewSet
from ccp.views.Tarea import TareaViewSet

router = routers.DefaultRouter()
router.register(r'areatrabajo', AreaTrabajoViewSet)
router.register(r'capacitacion', CapacitacionViewSet)
router.register(r'contratacion', ContratacionViewSet)
router.register(r'departamento', DepartamentoViewSet)
router.register(r'documento', DocumentoViewSet)
router.register(r'empleadocapacitacion', EmpleadoCapacitacionViewSet)
router.register(r'empleadoproyecto', EmpleadoProyectoViewSet)
router.register(r'evaluacion', EvaluacionViewSet)
router.register(r'proyecto', ProyectoViewSet)
router.register(r'puesto', PuestoViewSet)
router.register(r'tarea', TareaViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
