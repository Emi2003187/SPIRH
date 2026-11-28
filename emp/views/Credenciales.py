from rest_framework import viewsets
from emp.models.emp_Credenciales import emp_Credenciales
from emp.models.emp_Rol import emp_Rol
from emp.models.emp_Empleado import emp_Empleado
from emp.serializers.CredencialesSerializer import CredencialesSerializer
from emp.serializers.EmpleadoSerializer import EmpleadoSerializer

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework import status
from django.utils import timezone
from django.db.models import Q
import bcrypt

class CredencialesViewSet(viewsets.ModelViewSet):
    queryset = emp_Credenciales.objects.all()
    serializer_class = CredencialesSerializer

# LOGIN de credenciales del empleado
@api_view(['POST'])
def login(request):
    identificador = request.data.get('Correo') or request.data.get('Usuario') or ''
    contrasena = request.data.get('Contrasena', '')
    credenciales = emp_Credenciales.objects.filter(
        Q(Correo__iexact=identificador) | Q(Usuario__iexact=identificador)
    )

    if not credenciales.exists() or not contrasena:
        return Response({'error': 'Correo o contraseña incorrectos'}, status=status.HTTP_401_UNAUTHORIZED)

    credencial = None
    for candidata in credenciales:
        try:
            if bcrypt.checkpw(contrasena.encode('utf-8'), candidata.Contrasena.encode('utf-8')):
                credencial = candidata
                break
        except (ValueError, TypeError):
            continue

    if not credencial:
        return Response({'error': 'Correo o contraseña incorrectos'}, status=status.HTTP_401_UNAUTHORIZED)

    employee = emp_Empleado.objects.filter(Credenciales=credencial).first()
    if not employee:
        return Response(
            {'error': 'No se encontró un empleado asociado a estas credenciales'},
            status=status.HTTP_400_BAD_REQUEST
        )

    credencial.Estado = 'Activo'
    credencial.UltimoInicioSesion = timezone.now()
    credencial.save()

    return Response({
        'employee': EmpleadoSerializer(employee).data,
        'credential': {
            'CredencialID': credencial.CredencialID,
            'Rol': credencial.Rol_id,
        }
    })

# REGISTRO de credenciales del empleado
@api_view(['POST'])
def register(request):
    data = request.data
    # Obtén la instancia de emp_Rol usando el ID proporcionado
    try:
        rol = emp_Rol.objects.get(pk=data['Rol'])
    except emp_Rol.DoesNotExist:
        return Response({"error": "Rol no válido"}, status=status.HTTP_400_BAD_REQUEST)

    # Asigna la instancia de emp_Rol a la data antes de la validación
    data['Rol'] = rol.pk
    serializer = CredencialesSerializer(data=data)

    if serializer.is_valid():
        # Establece el estado y la fecha del último inicio de sesión automáticamente
        serializer.validated_data['Estado'] = 'Activo'
        serializer.validated_data['UltimoInicioSesion'] = timezone.now()

        try:
            # Guarda el objeto sin encriptar la contraseña
            user = serializer.save()
            # Crea un token asociado al usuario
            token, created = Token.objects.get_or_create(user=user)
            return Response({"token": token.key, "user": serializer.data}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def profile(request):
    return Response({})
