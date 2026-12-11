from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from emp.models.emp_Empleado import emp_Empleado
from emp.serializers.EmpleadoSerializer import EmpleadoSerializer
from ccp.models.ccp_EmpleadoProyecto import ccp_EmpleadoProyecto
from django.db.models import Q


class EmpleadoViewSet(viewsets.ModelViewSet):
    queryset = emp_Empleado.objects.all()
    serializer_class = EmpleadoSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        rol = self.request.query_params.get('rol', None)
        if rol:
            queryset = queryset.filter(Credenciales__Rol__Nombre=rol)
        return queryset
    
    @action(detail=False, methods=['get'])
    def by_area_trabajo_and_rol(self, request):
        area_trabajo_id = request.query_params.get('area_trabajo_id')
        rol_nombre = request.query_params.get('rol')
        
        if not area_trabajo_id or not rol_nombre:
            return Response({"error": "area_trabajo_id y rol son requeridos."}, status=status.HTTP_400_BAD_REQUEST)

        empleados = emp_Empleado.objects.filter(
            Puesto__Departamento__AreaTrabajo=area_trabajo_id,
            Credenciales__Rol__Nombre=rol_nombre
        )
        serializer = EmpleadoSerializer(empleados, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def by_area_trabajo(self, request):
        area_trabajo_id = request.query_params.get('area_trabajo_id')
        if not area_trabajo_id:
            return Response({"error": "area_trabajo_id es requerido."}, status=status.HTTP_400_BAD_REQUEST)

        empleados = emp_Empleado.objects.filter(
            Puesto__Departamento__AreaTrabajo=area_trabajo_id
        ).distinct()
        serializer = EmpleadoSerializer(empleados, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_proyecto(self, request):
        proyecto_id = request.query_params.get('proyecto_id')

        if not proyecto_id:
            return Response({"error": "proyecto_id es requerido."}, status=status.HTTP_400_BAD_REQUEST)

        empleado_proyectos = ccp_EmpleadoProyecto.objects.filter(Proyecto=proyecto_id)
        empleados = emp_Empleado.objects.filter(
            EmpleadoID__in=[ep.Empleado_id for ep in empleado_proyectos]
        )
        serializer = EmpleadoSerializer(empleados, many=True)
        return Response(serializer.data)



