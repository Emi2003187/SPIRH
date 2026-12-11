from rest_framework import viewsets, status
from rest_framework.response import Response
from ccp.serializers.TareaSerializer import TareaSerializer
from ccp.models.ccp_Tarea import ccp_Tarea
from ccp.models.ccp_Proyecto import ccp_Proyecto

class TareaViewSet(viewsets.ModelViewSet):
    queryset = ccp_Tarea.objects.all()
    serializer_class = TareaSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        # Recalcular progreso del proyecto
        tarea = serializer.instance
        proyecto = tarea.ProyectoID
        self.actualizar_progreso_proyecto(proyecto)

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        proyecto_anterior = instance.ProyectoID
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        # Recalcular progreso del proyecto
        tarea = serializer.instance
        proyecto = tarea.ProyectoID
        self.actualizar_progreso_proyecto(proyecto)
        if proyecto_anterior.ProyectoID != proyecto.ProyectoID:
            self.actualizar_progreso_proyecto(proyecto_anterior)

        if getattr(instance, '_prefetched_objects_cache', None):
            instance._prefetched_objects_cache = {}

        return Response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        proyecto = instance.ProyectoID
        self.perform_destroy(instance)
        
        # Recalcular progreso del proyecto
        self.actualizar_progreso_proyecto(proyecto)

        return Response(status=status.HTTP_204_NO_CONTENT)

    def actualizar_progreso_proyecto(self, proyecto):
        tareas = ccp_Tarea.objects.filter(ProyectoID=proyecto)
        total_tareas = tareas.count()
        if total_tareas == 0:
            proyecto.Progreso = 0
        else:
            proyecto.Progreso = round(sum(tarea.Progreso for tarea in tareas) / total_tareas)
        proyecto.save()
