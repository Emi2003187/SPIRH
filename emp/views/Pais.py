from rest_framework import viewsets
from emp.models.emp_Pais import emp_Pais
from emp.serializers.PaisSerializer import PaisSerializer

class PaisViewSet(viewsets.ModelViewSet):
    queryset = emp_Pais.objects.all()
    serializer_class = PaisSerializer