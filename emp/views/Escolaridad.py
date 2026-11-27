from rest_framework import viewsets
from emp.models.emp_Escolaridad import emp_Escolaridad
from emp.serializers.EscolaridadSerializer import EscolaridadSerializer


class EscolaridadViewSet(viewsets.ModelViewSet):
    queryset = emp_Escolaridad.objects.all()
    serializer_class = EscolaridadSerializer