from rest_framework import viewsets
from emp.models.emp_Rol import emp_Rol
from emp.serializers.RolSerializer import RolSerializer

class RolViewSet(viewsets.ModelViewSet):
    queryset = emp_Rol.objects.all()
    serializer_class = RolSerializer