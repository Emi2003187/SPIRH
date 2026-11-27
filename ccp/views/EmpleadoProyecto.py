# from rest_framework import viewsets
# from ccp.models.ccp_EmpleadoProyecto import ccp_EmpleadoProyecto
# from ccp.serializers.EmpleadoProyectoSerializer import EmpleadoProyectoSerializer
# from rest_framework.decorators import action
# from rest_framework.response import Response

# class EmpleadoProyectoViewSet(viewsets.ModelViewSet):
#     queryset = ccp_EmpleadoProyecto.objects.all()
#     serializer_class = EmpleadoProyectoSerializer

#     @action(detail=False, methods=['delete'])
#     def remove_empleado(self, request):
#         proyecto_id = request.query_params.get('proyecto')
#         empleado_id = request.query_params.get('empleado')
#         ccp_EmpleadoProyecto.objects.filter(Proyecto_id=proyecto_id, Empleado_id=empleado_id).delete()
#         return Response(status=204)


from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework import status
from ccp.models.ccp_EmpleadoProyecto import ccp_EmpleadoProyecto
from ccp.serializers.EmpleadoProyectoSerializer import EmpleadoProyectoSerializer

class EmpleadoProyectoViewSet(viewsets.ModelViewSet):
    queryset = ccp_EmpleadoProyecto.objects.all()
    serializer_class = EmpleadoProyectoSerializer

    def get_queryset(self):
        proyecto_id = self.request.query_params.get('proyecto')
        empleado_id = self.request.query_params.get('empleado')
        if proyecto_id:
            return self.queryset.filter(Proyecto_id=proyecto_id)
        elif empleado_id:
            return self.queryset.filter(Empleado_id=empleado_id)
        return self.queryset

    @action(detail=False, methods=['delete'])
    def remove_empleado(self, request):
        proyecto_id = request.query_params.get('proyecto')
        empleado_id = request.query_params.get('empleado')

        if not proyecto_id or not empleado_id:
            return Response({"detail": "Proyecto ID and Empleado ID are required."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            empleado_proyecto = ccp_EmpleadoProyecto.objects.get(Proyecto_id=proyecto_id, Empleado_id=empleado_id)
            empleado_proyecto.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ccp_EmpleadoProyecto.DoesNotExist:
            return Response({"detail": "EmpleadoProyecto not found."}, status=status.HTTP_404_NOT_FOUND)
