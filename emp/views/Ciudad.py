from rest_framework import viewsets
from emp.models.emp_Ciudad import emp_Ciudad
from emp.serializers.CiudadSerializer import CiudadSerializer

class CiudadViewSet(viewsets.ModelViewSet):
    queryset = emp_Ciudad.objects.all()
    serializer_class = CiudadSerializer