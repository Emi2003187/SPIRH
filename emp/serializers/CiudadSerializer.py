from rest_framework import serializers
from emp.models.emp_Ciudad import emp_Ciudad

class CiudadSerializer(serializers.ModelSerializer):
    class Meta:
        model = emp_Ciudad
        fields = '__all__'
