from rest_framework import serializers
from nbi.models.nbi_Vacaciones import nbi_Vacaciones

class VacacionesSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_Vacaciones
        fields = '__all__'