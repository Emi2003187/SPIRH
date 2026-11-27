from rest_framework import viewsets
from nbi.models.nbi_Vacaciones import nbi_Vacaciones
from nbi.serializers.VacacionesSerializer import VacacionesSerializer

class VacacionesViewSet(viewsets.ModelViewSet):
    queryset = nbi_Vacaciones.objects.all()
    serializer_class = VacacionesSerializer