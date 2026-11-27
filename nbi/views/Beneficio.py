from rest_framework import viewsets
from nbi.models.nbi_Beneficio import nbi_Beneficio
from nbi.serializers.BeneficioSerializer import BeneficioSerializer

class BeneficioViewSet(viewsets.ModelViewSet):
    queryset = nbi_Beneficio.objects.all()
    serializer_class = BeneficioSerializer