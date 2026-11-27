from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from ccp.models.ccp_Contratacion import ccp_Contratacion
from ccp.serializers.ContratacionSerializer import ContratacionSerializer

class ContratacionViewSet(viewsets.ModelViewSet):
    queryset = ccp_Contratacion.objects.all()
    serializer_class = ContratacionSerializer

    @action(detail=False, methods=['get'])
    def by_empleado_area(self, request):
        empleado_id = request.query_params.get('Empleado')
        area_trabajo_id = request.query_params.get('AreaTrabajo')

        if empleado_id and area_trabajo_id:
            contratos = ccp_Contratacion.objects.filter(Empleado=empleado_id, AreaTrabajo=area_trabajo_id)
            serializer = ContratacionSerializer(contratos, many=True)
            return Response(serializer.data)
        return Response({"error": "Empleado and AreaTrabajo parameters are required."}, status=status.HTTP_400_BAD_REQUEST)