from rest_framework import serializers
from emp.models.emp_Rol import emp_Rol

class RolSerializer(serializers.ModelSerializer):
    class Meta:
        model = emp_Rol
        fields = '__all__'