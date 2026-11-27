from rest_framework import serializers
from emp.models.emp_Escolaridad import emp_Escolaridad

class EscolaridadSerializer(serializers.ModelSerializer):
    class Meta:
        model = emp_Escolaridad
        fields = '__all__'