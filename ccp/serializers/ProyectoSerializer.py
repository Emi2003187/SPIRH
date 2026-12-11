from rest_framework import serializers
from ccp.models.ccp_Proyecto import ccp_Proyecto

class ProyectoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_Proyecto
        fields = '__all__'
        read_only_fields = ('Progreso',)
