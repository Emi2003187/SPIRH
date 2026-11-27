from rest_framework import serializers
from nbi.models.nbi_InformeMotivo import nbi_InformeMotivo

class InformeMotivoSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_InformeMotivo
        fields = '__all__'