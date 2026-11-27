from rest_framework import viewsets
from ccp.models.ccp_Proyecto import ccp_Proyecto
from ccp.serializers.ProyectoSerializer import ProyectoSerializer

class ProyectoViewSet(viewsets.ModelViewSet):
    queryset = ccp_Proyecto.objects.all()
    serializer_class = ProyectoSerializer