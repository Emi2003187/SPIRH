from rest_framework import serializers
from nbi.models.nbi_Ascenso import nbi_Ascenso

class AscensoSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_Ascenso
        fields = '__all__'
