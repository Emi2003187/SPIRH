from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Notificacion
from .serializers import NotificacionSerializer
from .services import generate_for_employee


class NotificacionViewSet(viewsets.ModelViewSet):
    serializer_class = NotificacionSerializer
    queryset = Notificacion.objects.all()
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_queryset(self):
        employee_id = self.request.query_params.get('empleado')
        if employee_id:
            generate_for_employee(employee_id)
            return self.queryset.filter(Empleado_id=employee_id)
        return self.queryset.none()

    @action(detail=True, methods=['post'])
    def leer(self, request, pk=None):
        notification = self.get_object()
        notification.Leida = True
        notification.FechaLectura = timezone.now()
        notification.save(update_fields=['Leida', 'FechaLectura'])
        return Response(NotificacionSerializer(notification).data)

    @action(detail=False, methods=['post'])
    def leer_todas(self, request):
        employee_id = request.data.get('Empleado') or request.query_params.get('empleado')
        if not employee_id:
            return Response({'detail': 'Empleado es requerido.'}, status=status.HTTP_400_BAD_REQUEST)
        Notificacion.objects.filter(Empleado_id=employee_id, Leida=False).update(Leida=True, FechaLectura=timezone.now())
        return Response({'detail': 'Notificaciones marcadas como leídas.'})
