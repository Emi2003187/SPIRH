from rest_framework import serializers
from ccp.models.ccp_EmpleadoProyecto import ccp_EmpleadoProyecto
from emp.models.emp_Empleado import emp_Empleado

# class EmpleadoSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = emp_Empleado
#         fields = ['EmpleadoID', 'NombrePila', 'ApellidoPat']

class EmpleadoProyectoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ccp_EmpleadoProyecto
        fields = '__all__'

# class EmpleadoProyectoSerializer(serializers.ModelSerializer):
#     Empleado = EmpleadoSerializer(read_only=True)

#     class Meta:
#         model = ccp_EmpleadoProyecto
#         fields = ['id', 'Empleado', 'Proyecto']