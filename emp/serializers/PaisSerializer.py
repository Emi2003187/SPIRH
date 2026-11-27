from rest_framework import serializers
from emp.models.emp_Pais import emp_Pais

class PaisSerializer(serializers.ModelSerializer):
    class Meta:
        model = emp_Pais
        fields = '__all__'