from rest_framework import serializers
from ccp.models.ccp_Tarea import ccp_Tarea

class TareaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_Tarea
        fields = '__all__'