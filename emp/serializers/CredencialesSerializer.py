from rest_framework import serializers
from emp.models.emp_Credenciales import emp_Credenciales

class CredencialesSerializer(serializers.ModelSerializer):
    Contrasena = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = emp_Credenciales
        fields = '__all__'

    Estado = serializers.CharField(required=False)
    UltimoInicioSesion = serializers.DateTimeField(required=False)
