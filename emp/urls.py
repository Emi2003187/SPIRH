from django.urls import path, include, re_path
from rest_framework import routers
from emp.views.Ciudad import CiudadViewSet
from emp.views.Empleado import EmpleadoViewSet
from emp.views.Horario import HorarioViewSet
from emp.views.Credenciales import CredencialesViewSet, login, register, profile
from emp.views.Estado import EstadoViewSet 
from emp.views.Pais import PaisViewSet
from emp.views.Rol import RolViewSet
from emp.views.Asistencia import AsistenciaViewSet
from emp.views.Escolaridad import EscolaridadViewSet

router = routers.DefaultRouter()
router.register(r'ciudad', CiudadViewSet)
router.register(r'empleado', EmpleadoViewSet)
router.register(r'horario', HorarioViewSet)
router.register(r'credenciales', CredencialesViewSet)
router.register(r'escolaridad', EscolaridadViewSet)
router.register(r'estado', EstadoViewSet)
router.register(r'pais', PaisViewSet)
router.register(r'rol', RolViewSet)
router.register(r'asistencia', AsistenciaViewSet)


urlpatterns = [
    path('', include(router.urls)),
    re_path('login', login),
    re_path('register', register),
    re_path('profile', profile),
    path('asistencia/registrar_entrada/', AsistenciaViewSet.as_view({'post': 'registrar_entrada'}), name='registrar_entrada'),
    path('asistencia/registrar_salida/', AsistenciaViewSet.as_view({'post': 'registrar_salida'}), name='registrar_salida'),
    path('asistencia/qr/generar/', AsistenciaViewSet.as_view({'post': 'generar_qr'}), name='generar_qr'),
    path('asistencia/qr/registrar/', AsistenciaViewSet.as_view({'post': 'registrar_por_qr'}), name='registrar_por_qr'),
]

