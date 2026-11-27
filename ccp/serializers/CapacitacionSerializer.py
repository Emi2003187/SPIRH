from rest_framework import serializers
from ccp.models.ccp_Capacitacion import ccp_Capacitacion

class CapacitacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_Capacitacion
        fields = '__all__'