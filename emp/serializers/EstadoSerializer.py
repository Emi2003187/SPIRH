from rest_framework import serializers
from emp.models.emp_Estado import emp_Estado

class EstadoSerializer(serializers.ModelSerializer):
    class Meta:
        model = emp_Estado
        fields = '__all__'
