from rest_framework import viewsets
from emp.models.emp_Horario import emp_Horario
from emp.serializers.HorarioSerializer import HorarioSerializer

class HorarioViewSet(viewsets.ModelViewSet):
    queryset = emp_Horario.objects.all()
    serializer_class = HorarioSerializer