from rest_framework import viewsets
from ccp.models.ccp_Capacitacion import ccp_Capacitacion
from ccp.serializers.CapacitacionSerializer import CapacitacionSerializer

class CapacitacionViewSet(viewsets.ModelViewSet):
    queryset = ccp_Capacitacion.objects.all()
    serializer_class = CapacitacionSerializer