from rest_framework import serializers
from ccp.models.ccp_AreaTrabajo import ccp_AreaTrabajo

class AreaTrabajoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_AreaTrabajo
        fields = '__all__'