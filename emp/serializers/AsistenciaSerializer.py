from rest_framework import serializers
from emp.models.emp_Asistencia import emp_Asistencia

class AsistenciaSerializer(serializers.ModelSerializer):
    class Meta:
        model = emp_Asistencia
        fields = '__all__'
