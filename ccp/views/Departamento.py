from rest_framework import viewsets
from ccp.models.ccp_Departamento import ccp_Departamento
from ccp.serializers.DepartamentoSerializer import DepartamentoSerializer

class DepartamentoViewSet(viewsets.ModelViewSet):
    queryset = ccp_Departamento.objects.all()
    serializer_class = DepartamentoSerializer