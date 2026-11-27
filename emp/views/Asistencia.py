from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from emp.models.emp_Asistencia import emp_Asistencia
from emp.serializers.AsistenciaSerializer import AsistenciaSerializer
from datetime import datetime, date

class AsistenciaViewSet(viewsets.ModelViewSet):
    queryset = emp_Asistencia.objects.all()
    serializer_class = AsistenciaSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        empleado_id = self.request.query_params.get('Empleado')
        if empleado_id:
            queryset = queryset.filter(Empleado_id=empleado_id)
        return queryset

    @action(detail=False, methods=['post'])
    def registrar_entrada(self, request):
        empleado_id = request.data.get('Empleado_id')
        if not empleado_id:
            return Response({'error': 'Empleado_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        today = date.today()
        existing_entry = emp_Asistencia.objects.filter(Fecha=today, Empleado_id=empleado_id).first()
        
        if existing_entry:
            return Response({'error': 'Entry already exists for today'}, status=status.HTTP_400_BAD_REQUEST)
        
        asistencia = emp_Asistencia(
            Fecha=today,
            HoraLlegada=datetime.now().time(),
            Empleado_id=empleado_id
        )
        asistencia.save()
        serializer = AsistenciaSerializer(asistencia)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'])
    def registrar_salida(self, request):
        empleado_id = request.data.get('Empleado_id')
        if not empleado_id:
            return Response({'error': 'Empleado_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        today = date.today()
        asistencia = emp_Asistencia.objects.filter(Fecha=today, Empleado_id=empleado_id).first()
        
        if not asistencia:
            return Response({'error': 'No entry found for today'}, status=status.HTTP_404_NOT_FOUND)
        
        if asistencia.HoraSalida:
            return Response({'error': 'Exit time already recorded'}, status=status.HTTP_400_BAD_REQUEST)
        
        asistencia.HoraSalida = datetime.now().time()
        asistencia.save()
        serializer = AsistenciaSerializer(asistencia)
        return Response(serializer.data, status=status.HTTP_200_OK)
