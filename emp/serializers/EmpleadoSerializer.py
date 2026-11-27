from rest_framework import serializers
from emp.models.emp_Empleado import emp_Empleado

class EmpleadoSerializer(serializers.ModelSerializer):
    class Meta:
        model = emp_Empleado
        fields = '__all__' 