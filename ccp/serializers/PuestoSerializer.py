from rest_framework import serializers
from ccp.models.ccp_Puesto import ccp_Puesto

class PuestoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_Puesto
        fields = '__all__'