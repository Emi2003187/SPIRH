from rest_framework import viewsets
from nbi.models.nbi_Prenomina import nbi_Prenomina
from nbi.serializers.PrenominaSerializer import PrenominaSerializer

class PrenominaViewSet(viewsets.ModelViewSet):
    queryset = nbi_Prenomina.objects.all()
    serializer_class = PrenominaSerializer