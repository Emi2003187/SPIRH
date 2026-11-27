from rest_framework import viewsets
from nbi.models.nbi_Ascenso import nbi_Ascenso
from nbi.serializers.AscensoSerializer import AscensoSerializer

class AscensoViewSet(viewsets.ModelViewSet):
    queryset = nbi_Ascenso.objects.all()
    serializer_class = AscensoSerializer