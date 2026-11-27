from rest_framework import viewsets
from ccp.models.ccp_Puesto import ccp_Puesto
from ccp.serializers.PuestoSerializer import PuestoSerializer

class PuestoViewSet(viewsets.ModelViewSet):
    queryset = ccp_Puesto.objects.all()
    serializer_class = PuestoSerializer