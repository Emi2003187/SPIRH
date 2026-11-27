from rest_framework import serializers
from nbi.models.nbi_Beneficio import nbi_Beneficio

class BeneficioSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_Beneficio
        fields = '__all__'