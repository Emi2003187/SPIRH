from rest_framework import serializers
from ccp.models.ccp_Documento import ccp_Documento

class DocumentoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_Documento
        fields = '__all__'

    def update(self, instance, validated_data):
        if 'Archivo' in validated_data and validated_data['Archivo'] != instance.Archivo:
            instance.Archivo.delete(save=False)
        return super().update(instance, validated_data)
