from rest_framework import viewsets
from nbi.models.nbi_Permiso import nbi_Permiso
from nbi.serializers.PermisoSerializer import PermisoSerializer

class PermisoViewSet(viewsets.ModelViewSet):
    queryset = nbi_Permiso.objects.all()
    serializer_class = PermisoSerializer