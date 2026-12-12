from datetime import date, timedelta

from django.utils import timezone

from ccp.models.ccp_Tarea import ccp_Tarea
from ccp.models.ccp_Proyecto import ccp_Proyecto
from ccp.models.ccp_Capacitacion import ccp_Capacitacion
from ccp.models.ccp_Evaluacion import ccp_Evaluacion
from ccp.models.ccp_Contratacion import ccp_Contratacion
from ccp.models.ccp_Documento import ccp_Documento
from emp.models.emp_Asistencia import emp_Asistencia
from emp.models.emp_Empleado import emp_Empleado
from nbi.models.nbi_Vacaciones import nbi_Vacaciones
from nbi.models.nbi_Permiso import nbi_Permiso
from nbi.models.nbi_Prenomina import nbi_Prenomina
from nbi.models.nbi_Ascenso import nbi_Ascenso
from nbi.models.nbi_EmpleadoBeneficio import nbi_EmpleadoBeneficio
from notificaciones.models import Notificacion


def add_years(value, years):
    try:
        return value.replace(year=value.year + years)
    except ValueError:
        return value.replace(year=value.year + years, day=28)


def expiration_stage(due_date, today):
    days = (due_date - today).days
    if days < 0:
        return 'vencida', 'alta', 'vencido'
    if days == 0:
        return 'hoy', 'alta', 'vence hoy'
    if days <= 3:
        return '3d', 'alta', f'vence en {days} días'
    if days <= 7:
        return '7d', 'media', f'vence en {days} días'
    if days <= 30:
        return '30d', 'baja', f'vence en {days} días'
    return None


def create_expiration(employee_id, kind, object_id, name, due_date, url, label, today):
    if not due_date:
        return
    stage = expiration_stage(due_date, today)
    if not stage:
        return
    stage_key, priority, wording = stage
    key = f'{kind}:{object_id}:{due_date.isoformat()}:{stage_key}'
    Notificacion.objects.get_or_create(
        Empleado_id=employee_id,
        Clave=key,
        defaults={
            'Titulo': f'{label} {wording}',
            'Mensaje': f'{name} tiene una fecha límite {wording}: {due_date.strftime("%d/%m/%Y")}.',
            'Tipo': kind,
            'Prioridad': priority,
            'Url': url,
        },
    )


def generate_for_employee(employee_id):
    today = timezone.localdate()

    employee = emp_Empleado.objects.filter(EmpleadoID=employee_id).first()
    if not employee:
        return
    employee_name = f'{employee.NombrePila} {employee.ApellidoPat}'
    Notificacion.objects.get_or_create(
        Empleado_id=employee_id,
        Clave=f'empleado:{employee_id}:registro',
        defaults={'Titulo': 'Expediente de empleado', 'Mensaje': f'Tu expediente está disponible para consulta, {employee_name}.', 'Tipo': 'empleado', 'Prioridad': 'baja', 'Url': f'/empleados/Detail/{employee_id}'},
    )

    for task in ccp_Tarea.objects.filter(EmpleadoID_id=employee_id).select_related('ProyectoID', 'CapacitacionID'):
        url = f'/tarea/{task.TareaID}'
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'tarea:{task.TareaID}:asignada', defaults={'Titulo': 'Tarea asignada', 'Mensaje': f'Se te asignó la tarea: {task.Descripcion}.', 'Tipo': 'tarea', 'Prioridad': 'media', 'Url': url})
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'tarea:{task.TareaID}:estado:{task.Estado}', defaults={'Titulo': 'Estado de tarea actualizado', 'Mensaje': f'La tarea {task.Descripcion} está {task.Estado.lower()}.', 'Tipo': 'tarea', 'Prioridad': 'baja', 'Url': url})
        if task.Progreso > 0:
            Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'tarea:{task.TareaID}:progreso:{task.Progreso}', defaults={'Titulo': 'Progreso de tarea actualizado', 'Mensaje': f'La tarea {task.Descripcion} lleva {task.Progreso}% de avance.', 'Tipo': 'tarea', 'Prioridad': 'baja', 'Url': url})
        if task.Progreso < 100:
            create_expiration(employee_id, 'tarea', task.TareaID, task.Descripcion, task.FechaLimite, url, 'Tarea', today)

    project_ids = ccp_Proyecto.objects.filter(proyectos_realizados__Empleado_id=employee_id).values_list('ProyectoID', flat=True)
    for project in ccp_Proyecto.objects.filter(ProyectoID__in=project_ids):
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'proyecto:{project.ProyectoID}:asignado', defaults={'Titulo': 'Asignación a proyecto', 'Mensaje': f'Formas parte del proyecto {project.Nombre}.', 'Tipo': 'proyecto', 'Prioridad': 'media', 'Url': f'/proyecto/{project.ProyectoID}'})
        if project.Progreso > 0:
            Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'proyecto:{project.ProyectoID}:progreso:{project.Progreso}', defaults={'Titulo': 'Progreso de proyecto actualizado', 'Mensaje': f'El proyecto {project.Nombre} lleva {project.Progreso}% de avance.', 'Tipo': 'proyecto', 'Prioridad': 'baja', 'Url': f'/proyecto/{project.ProyectoID}'})
        if project.Progreso >= 100:
            continue
        create_expiration(employee_id, 'proyecto', project.ProyectoID, project.Nombre, project.FechaFin, f'/proyecto/{project.ProyectoID}', 'Proyecto', today)

    training_ids = ccp_Capacitacion.objects.filter(capacitaciones_realizadas__Empleado_id=employee_id).values_list('CapacitacionID', flat=True)
    for training in ccp_Capacitacion.objects.filter(CapacitacionID__in=training_ids):
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'capacitacion:{training.CapacitacionID}:asignada', defaults={'Titulo': 'Capacitación asignada', 'Mensaje': f'Has sido inscrito en la capacitación {training.Nombre}.', 'Tipo': 'capacitacion', 'Prioridad': 'media', 'Url': f'/capacitacion/{training.CapacitacionID}'})
        if training.Estado.lower() != 'finalizada':
            create_expiration(employee_id, 'capacitacion', training.CapacitacionID, training.Nombre, training.FechaInicio, f'/capacitacion/{training.CapacitacionID}', 'Capacitación', today)
            create_expiration(employee_id, 'capacitacion', f'{training.CapacitacionID}-fin', training.Nombre, training.FechaFin, f'/capacitacion/{training.CapacitacionID}', 'Capacitación', today)

    for evaluation in ccp_Evaluacion.objects.filter(EmpleadoID_id=employee_id, Estado__iexact='Pendiente'):
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'evaluacion:{evaluation.EvaluacionID}:programada', defaults={'Titulo': 'Evaluación programada', 'Mensaje': f'Tienes una evaluación programada: {evaluation.Descripcion}.', 'Tipo': 'evaluacion', 'Prioridad': 'media', 'Url': f'/evaluacion/{evaluation.EvaluacionID}'})
        create_expiration(employee_id, 'evaluacion', evaluation.EvaluacionID, evaluation.Descripcion, evaluation.Fecha, f'/evaluacion/{evaluation.EvaluacionID}', 'Evaluación', today)

    for evaluation in ccp_Evaluacion.objects.filter(EmpleadoID_id=employee_id).exclude(Estado__iexact='Pendiente'):
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'evaluacion:{evaluation.EvaluacionID}:resultado:{evaluation.Estado}', defaults={'Titulo': 'Evaluación actualizada', 'Mensaje': f'La evaluación {evaluation.Descripcion} cambió a {evaluation.Estado}.', 'Tipo': 'evaluacion', 'Prioridad': 'baja', 'Url': f'/evaluacion/{evaluation.EvaluacionID}'})

    for attendance in emp_Asistencia.objects.filter(Empleado_id=employee_id, Fecha__gte=today - timedelta(days=1)):
        priority = 'alta' if attendance.Estado in ('Ausente', 'Tarde') else 'baja'
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'asistencia:{attendance.AsistenciaID}:registro', defaults={'Titulo': 'Registro de asistencia', 'Mensaje': f'El {attendance.Fecha.strftime("%d/%m/%Y")} se registró tu asistencia como {attendance.Estado.lower()}.', 'Tipo': 'asistencia', 'Prioridad': priority, 'Url': '/asistencias'})

    for document in ccp_Documento.objects.filter(Empleado_id=employee_id):
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'documento:{document.DocumentoID}:registrado', defaults={'Titulo': 'Documento agregado', 'Mensaje': f'Se agregó el documento {document.Descripcion} a tu expediente.', 'Tipo': 'documento', 'Prioridad': 'baja', 'Url': f'/documento/{document.DocumentoID}'})

    for vacation in nbi_Vacaciones.objects.filter(Empleado_id=employee_id):
        create_expiration(employee_id, 'vacaciones', vacation.VacacionesID, 'Tus vacaciones', vacation.FechaComienzo, '/empleados', 'Vacaciones', today)
        create_expiration(employee_id, 'vacaciones', f'{vacation.VacacionesID}-fin', 'Tus vacaciones', vacation.FechaTermino, '/empleados', 'Vacaciones', today)

    for permission in nbi_Permiso.objects.filter(Empleado_id=employee_id):
        create_expiration(employee_id, 'permiso', permission.PermisoID, permission.Tipo, permission.FechaInicio, '/empleados', 'Permiso', today)
        create_expiration(employee_id, 'permiso', f'{permission.PermisoID}-fin', permission.Tipo, permission.FechaFin, '/empleados', 'Permiso', today)

    for payroll in nbi_Prenomina.objects.filter(Empleado_id=employee_id):
        create_expiration(employee_id, 'nomina', payroll.PrenominaID, 'Tu pago de nómina', payroll.FechaPago, '/prenomina', 'Nómina', today)

    for promotion in nbi_Ascenso.objects.filter(Empleado_id=employee_id):
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'ascenso:{promotion.AscensoID}:registrado', defaults={'Titulo': 'Ascenso registrado', 'Mensaje': f'Se registró un ascenso con fecha {promotion.FechaAscenso.strftime("%d/%m/%Y")}.', 'Tipo': 'ascenso', 'Prioridad': 'media', 'Url': '/empleados'})

    for relation in nbi_EmpleadoBeneficio.objects.filter(Empleado_id=employee_id).select_related('Beneficio'):
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'beneficio:{relation.Beneficio_id}:asignado', defaults={'Titulo': 'Beneficio asignado', 'Mensaje': f'Se te asignó el beneficio {relation.Beneficio.Tipo}.', 'Tipo': 'beneficio', 'Prioridad': 'baja', 'Url': '/empleados'})

    for contract in ccp_Contratacion.objects.filter(Empleado_id=employee_id):
        end_date = add_years(contract.FechaContratacion, contract.DuracionAnios)
        Notificacion.objects.get_or_create(Empleado_id=employee_id, Clave=f'contrato:{contract.ContratacionID}:registrado', defaults={'Titulo': 'Contrato registrado', 'Mensaje': 'Tu contrato laboral fue registrado en el sistema.', 'Tipo': 'contrato', 'Prioridad': 'baja', 'Url': '/contrato'})
        create_expiration(employee_id, 'contrato', contract.ContratacionID, 'Tu contrato laboral', end_date, '/contrato', 'Contrato', today)
