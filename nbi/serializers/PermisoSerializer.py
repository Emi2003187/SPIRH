from rest_framework import serializers
from nbi.models.nbi_Permiso import nbi_Permiso


class PermisoSerializer(serializers.ModelSerializer):
    class Meta:
        model = nbi_Permiso
        fields = '__all__'