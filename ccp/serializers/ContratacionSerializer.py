from rest_framework import serializers
from ccp.models.ccp_Contratacion import ccp_Contratacion

class ContratacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_Contratacion
        fields = '__all__'