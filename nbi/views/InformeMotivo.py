from rest_framework import viewsets
from nbi.models.nbi_InformeMotivo import nbi_InformeMotivo
from nbi.serializers.InformeMotivoSerializer import InformeMotivoSerializer

class InformeMotivoViewSet(viewsets.ModelViewSet):
    queryset = nbi_InformeMotivo.objects.all()
    serializer_class = InformeMotivoSerializer