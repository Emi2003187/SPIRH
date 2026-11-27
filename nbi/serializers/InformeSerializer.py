from rest_framework import serializers
from nbi.models.nbi_Informe import nbi_Informe

class InformeSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_Informe
        fields = '__all__'