from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from ccp.models.ccp_EmpleadoCapacitacion import ccp_EmpleadoCapacitacion
from ccp.serializers.EmpleadoCapacitacionSerializer import EmpleadoCapacitacionSerializer

class EmpleadoCapacitacionViewSet(viewsets.ModelViewSet):
    queryset = ccp_EmpleadoCapacitacion.objects.all()
    serializer_class = EmpleadoCapacitacionSerializer

    @action(detail=False, methods=['delete'])
    def remove_empleado(self, request):
        capacitacion_id = request.query_params.get('capacitacion')
        empleado_id = request.query_params.get('empleado')

        if not capacitacion_id or not empleado_id:
            return Response({"detail": "Capacitacion ID and Empleado ID are required."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            empleado_capacitacion = ccp_EmpleadoCapacitacion.objects.get(Capacitacion_id=capacitacion_id, Empleado_id=empleado_id)
            empleado_capacitacion.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ccp_EmpleadoCapacitacion.DoesNotExist:
            return Response({"detail": "EmpleadoCapacitacion not found."}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['put'])
    def update_empleado(self, request):
        capacitacion_id = request.query_params.get('capacitacion')
        empleado_id = request.query_params.get('empleado')

        if not capacitacion_id or not empleado_id:
            return Response({"detail": "Capacitacion ID and Empleado ID are required."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            empleado_capacitacion = ccp_EmpleadoCapacitacion.objects.get(Capacitacion_id=capacitacion_id, Empleado_id=empleado_id)
        except ccp_EmpleadoCapacitacion.DoesNotExist:
            return Response({"detail": "EmpleadoCapacitacion not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = EmpleadoCapacitacionSerializer(empleado_capacitacion, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get_queryset(self):
        queryset = ccp_EmpleadoCapacitacion.objects.all()
        capacitacion_id = self.request.query_params.get('capacitacion')
        empleado_id = self.request.query_params.get('empleado')
        
        if capacitacion_id is not None:
            queryset = queryset.filter(Capacitacion=capacitacion_id)
        if empleado_id is not None:
            queryset = queryset.filter(Empleado=empleado_id)
        
        return queryset
