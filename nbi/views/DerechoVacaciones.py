from rest_framework import viewsets
from nbi.models.nbi_DerechoVacaciones import nbi_DerechoVacaciones
from nbi.serializers.DerechoVacacionesSerializer import DerechoVacacionesSerializer

class DerechoVacacionesViewSet(viewsets.ModelViewSet):
    queryset = nbi_DerechoVacaciones.objects.all()
    serializer_class = DerechoVacacionesSerializer