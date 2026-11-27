from rest_framework import serializers
from emp.models.emp_Horario import emp_Horario

class HorarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = emp_Horario
        fields = '__all__'