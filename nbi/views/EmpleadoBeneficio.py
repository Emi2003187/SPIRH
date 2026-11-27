from rest_framework import viewsets
from nbi.models.nbi_EmpleadoBeneficio import nbi_EmpleadoBeneficio
from nbi.serializers.EmpleadoBeneficioSerializer import EmpleadoBeneficioSerializer

class EmpleadoBeneficioViewSet(viewsets.ModelViewSet):
    queryset = nbi_EmpleadoBeneficio.objects.all()
    serializer_class = EmpleadoBeneficioSerializer