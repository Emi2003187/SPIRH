from rest_framework import viewsets
from nbi.models.nbi_Informe import nbi_Informe
from nbi.serializers.InformeSerializer import InformeSerializer

class InformeViewSet(viewsets.ModelViewSet):
    queryset = nbi_Informe.objects.all()
    serializer_class = InformeSerializer