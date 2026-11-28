import base64
import io
import json
import os
from datetime import datetime, timedelta

import qrcode
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from emp.models.emp_Asistencia import emp_Asistencia
from emp.models.emp_AsistenciaQR import emp_AsistenciaQR
from emp.models.emp_Empleado import emp_Empleado
from emp.serializers.AsistenciaSerializer import AsistenciaSerializer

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
        
        now = timezone.localtime()
        today = now.date()
        existing_entry = emp_Asistencia.objects.filter(Fecha=today, Empleado_id=empleado_id).first()
        
        if existing_entry:
            return Response({'error': 'Entry already exists for today'}, status=status.HTTP_400_BAD_REQUEST)
        
        asistencia = emp_Asistencia(
            Fecha=today,
            HoraLlegada=now.time().replace(tzinfo=None),
            Estado='Presente',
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
        
        today = timezone.localdate()
        asistencia = emp_Asistencia.objects.filter(Fecha=today, Empleado_id=empleado_id).first()
        
        if not asistencia:
            return Response({'error': 'No entry found for today'}, status=status.HTTP_404_NOT_FOUND)
        
        if asistencia.HoraSalida:
            return Response({'error': 'Exit time already recorded'}, status=status.HTTP_400_BAD_REQUEST)
        
        asistencia.HoraSalida = datetime.now().time()
        asistencia.save()
        serializer = AsistenciaSerializer(asistencia)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='qr/generar')
    def generar_qr(self, request):
        """Genera un QR temporal de entrada o salida."""
        tipo = str(request.data.get('tipo', 'entrada')).lower().strip()
        if tipo not in (emp_AsistenciaQR.TIPO_ENTRADA, emp_AsistenciaQR.TIPO_SALIDA):
            return Response({'error': 'El tipo de QR debe ser entrada o salida'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            duracion = max(1, min(int(request.data.get('duracion_minutos', 5)), 60))
        except (TypeError, ValueError):
            duracion = 5

        now = timezone.now()
        qr_session = emp_AsistenciaQR.objects.create(
            Tipo=tipo,
            ExpiraEn=now + timedelta(minutes=duracion),
        )
        payload = {
            'tipo': 'asistencia',
            'accion': tipo,
            'token': str(qr_session.Token),
            'api': 'https://api-spirh.solucionesspi.com',
        }
        qr_data = json.dumps(payload, separators=(',', ':'))
        image = qrcode.make(qr_data)
        buffer = io.BytesIO()
        image.save(buffer, format='PNG')

        return Response({
            'qr_id': qr_session.QRID,
            'accion': tipo,
            'token': str(qr_session.Token),
            'qr_data': qr_data,
            'qr_image': f"data:image/png;base64,{base64.b64encode(buffer.getvalue()).decode('ascii')}",
            'creado_en': timezone.localtime(now).isoformat(),
            'expira_en': timezone.localtime(qr_session.ExpiraEn).isoformat(),
            'duracion_minutos': duracion,
        }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='qr/registrar')
    def registrar_por_qr(self, request):
        """Registra la acción indicada por el QR de entrada o salida."""
        token = request.data.get('token') or request.data.get('Token')
        empleado_id = request.data.get('Empleado_id') or request.data.get('Empleado')
        if not token or not empleado_id:
            return Response(
                {'error': 'Se requiere el token del QR y el empleado'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        qr_session = emp_AsistenciaQR.objects.filter(
            Token=token,
            Activo=True,
            ExpiraEn__gt=timezone.now(),
        ).first()
        if not qr_session:
            return Response({'error': 'El código QR no es válido o ya expiró'}, status=status.HTTP_400_BAD_REQUEST)

        empleado = get_object_or_404(emp_Empleado, pk=empleado_id)
        now = timezone.localtime()
        asistencia = emp_Asistencia.objects.filter(
            Fecha=now.date(),
            Empleado=empleado,
        ).first()

        if qr_session.Tipo == emp_AsistenciaQR.TIPO_ENTRADA:
            if asistencia is not None:
                return Response({'error': 'La entrada de hoy ya fue registrada'}, status=status.HTTP_400_BAD_REQUEST)

            estado = 'Presente'
            horario = empleado.Horario
            if horario and horario.HoraEntrada:
                entrada = datetime.combine(now.date(), horario.HoraEntrada)
                tolerancia = int(os.environ.get('ASISTENCIA_TOLERANCIA_MINUTOS', '10'))
                limite = entrada + timedelta(minutes=tolerancia)
                if now.replace(tzinfo=None) > limite:
                    estado = 'Tarde'

            asistencia = emp_Asistencia.objects.create(
                Fecha=now.date(),
                HoraLlegada=now.time().replace(tzinfo=None),
                Estado=estado,
                Empleado=empleado,
            )
            return Response({
                'tipo_registro': 'entrada',
                'mensaje': 'Entrada registrada correctamente',
                'estado': estado,
                'asistencia': AsistenciaSerializer(asistencia).data,
            }, status=status.HTTP_201_CREATED)

        if asistencia is None:
            return Response({'error': 'Primero debes registrar tu entrada'}, status=status.HTTP_400_BAD_REQUEST)
        if asistencia.HoraSalida:
            return Response({'error': 'La salida de hoy ya fue registrada'}, status=status.HTTP_400_BAD_REQUEST)

        asistencia.HoraSalida = now.time().replace(tzinfo=None)
        asistencia.save(update_fields=['HoraSalida'])
        return Response({
            'tipo_registro': 'salida',
            'mensaje': 'Salida registrada correctamente',
            'asistencia': AsistenciaSerializer(asistencia).data,
        }, status=status.HTTP_200_OK)
