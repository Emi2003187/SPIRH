from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from ccp.models.ccp_AreaTrabajo import ccp_AreaTrabajo
from ccp.serializers.AreaTrabajoSerializer import AreaTrabajoSerializer
from emp.models.emp_Empleado import emp_Empleado

class AreaTrabajoViewSet(viewsets.ModelViewSet):
    queryset = ccp_AreaTrabajo.objects.all()
    serializer_class = AreaTrabajoSerializer

    @action(detail=False, methods=['get'], url_path='by-empleado/(?P<empleado_id>[^/.]+)')
    def by_empleado(self, request, empleado_id=None):
        try:
            empleado = emp_Empleado.objects.get(pk=empleado_id)
            puesto = empleado.Puesto
            departamento = puesto.Departamento
            area_trabajo = departamento.AreaTrabajo
            serializer = self.get_serializer(area_trabajo)
            return Response(serializer.data)
        except emp_Empleado.DoesNotExist:
            return Response({"detail": "Empleado no encontrado."}, status=404)
        except Exception as e:
            return Response({"detail": str(e)}, status=500)
