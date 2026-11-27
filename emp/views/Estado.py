from rest_framework import viewsets
from emp.models.emp_Estado import emp_Estado
from emp.serializers.EstadoSerializer import EstadoSerializer

class EstadoViewSet(viewsets.ModelViewSet):
    queryset = emp_Estado.objects.all()
    serializer_class = EstadoSerializer