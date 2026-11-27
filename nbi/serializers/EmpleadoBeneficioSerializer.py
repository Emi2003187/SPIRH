from rest_framework import serializers
from nbi.models.nbi_EmpleadoBeneficio import nbi_EmpleadoBeneficio

class EmpleadoBeneficioSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_EmpleadoBeneficio
        fields = '__all__'
