from rest_framework import serializers
from ccp.models.ccp_EmpleadoCapacitacion import ccp_EmpleadoCapacitacion
from emp.models.emp_Empleado import emp_Empleado

# class EmpleadoSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = emp_Empleado
#         fields = ['EmpleadoID', 'NombrePila', 'ApellidoPat']

class EmpleadoCapacitacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_EmpleadoCapacitacion
        fields = '__all__'

# class EmpleadoCapacitacionSerializer(serializers.ModelSerializer):
#     Empleado = EmpleadoSerializer(read_only=True)

#     class Meta:
#         model = ccp_EmpleadoCapacitacion
#         fields = ['id', 'Empleado', 'Capacitacion', 'Conclusion', 'Certificacion']