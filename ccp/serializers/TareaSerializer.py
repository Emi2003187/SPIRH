from rest_framework import serializers
from ccp.models.ccp_Tarea import ccp_Tarea

class TareaSerializer(serializers.ModelSerializer):
    def validate_Progreso(self, value):
        if not 0 <= value <= 100:
            raise serializers.ValidationError('El progreso debe estar entre 0 y 100.')
        return value

    class Meta:
        model = ccp_Tarea
        fields = '__all__'
