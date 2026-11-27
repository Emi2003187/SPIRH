from rest_framework import serializers
from nbi.models.nbi_Prenomina import nbi_Prenomina

class PrenominaSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_Prenomina
        fields = '__all__'