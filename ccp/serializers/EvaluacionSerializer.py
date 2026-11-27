from rest_framework import serializers
from ccp.models.ccp_Evaluacion import ccp_Evaluacion

class EvaluacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_Evaluacion
        fields = '__all__'