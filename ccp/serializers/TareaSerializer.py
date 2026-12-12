from rest_framework import serializers
from ccp.models.ccp_Tarea import ccp_Tarea
from ccp.models.ccp_EmpleadoCapacitacion import ccp_EmpleadoCapacitacion

class TareaSerializer(serializers.ModelSerializer):
    def validate_Progreso(self, value):
        if not 0 <= value <= 100:
            raise serializers.ValidationError('El progreso debe estar entre 0 y 100.')
        return value

    def validate(self, attrs):
        proyecto = attrs.get('ProyectoID') or getattr(self.instance, 'ProyectoID', None)
        capacitacion = attrs.get('CapacitacionID') or getattr(self.instance, 'CapacitacionID', None)
        empleado = attrs.get('EmpleadoID') or getattr(self.instance, 'EmpleadoID', None)
        if bool(proyecto) == bool(capacitacion):
            raise serializers.ValidationError('La tarea debe pertenecer a un proyecto o a una capacitación, pero no a ambos.')
        if proyecto and empleado:
            asignado = proyecto.proyectos_realizados.filter(Empleado=empleado).exists()
            if not asignado:
                raise serializers.ValidationError({
                    'EmpleadoID': 'El empleado debe estar asignado al proyecto antes de recibir tareas.'
                })
        if capacitacion and empleado:
            inscrito = ccp_EmpleadoCapacitacion.objects.filter(Capacitacion=capacitacion, Empleado=empleado).exists()
            if not inscrito:
                raise serializers.ValidationError({
                    'EmpleadoID': 'El empleado debe estar inscrito en la capacitación antes de recibir tareas.'
                })
        return attrs

    class Meta:
        model = ccp_Tarea
        fields = '__all__'
