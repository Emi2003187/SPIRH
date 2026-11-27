from rest_framework import serializers
from nbi.models.nbi_DerechoVacaciones import nbi_DerechoVacaciones

class DerechoVacacionesSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_DerechoVacaciones
        fields = '__all__'