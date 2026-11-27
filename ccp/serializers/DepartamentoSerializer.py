from rest_framework import serializers
from ccp.models.ccp_Departamento import ccp_Departamento

class DepartamentoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_Departamento
        fields = '__all__'