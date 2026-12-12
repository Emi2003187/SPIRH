from datetime import date, timedelta

from django.utils import timezone

from ccp.models.ccp_Tarea import ccp_Tarea
from ccp.models.ccp_Proyecto import ccp_Proyecto
from ccp.models.ccp_Capacitacion import ccp_Capacitacion
from ccp.models.ccp_Evaluacion import ccp_Evaluacion
from ccp.models.ccp_Contratacion import ccp_Contratacion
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

    for task in ccp_Tarea.objects.filter(EmpleadoID_id=employee_id, Progreso__lt=100).select_related('ProyectoID', 'CapacitacionID'):
        url = f'/tarea/{task.TareaID}'
        create_expiration(employee_id, 'tarea', task.TareaID, task.Descripcion, task.FechaLimite, url, 'Tarea', today)

    project_ids = ccp_Proyecto.objects.filter(proyectos_realizados__Empleado_id=employee_id).values_list('ProyectoID', flat=True)
    for project in ccp_Proyecto.objects.filter(ProyectoID__in=project_ids, Progreso__lt=100):
        create_expiration(employee_id, 'proyecto', project.ProyectoID, project.Nombre, project.FechaFin, f'/proyecto/{project.ProyectoID}', 'Proyecto', today)

    training_ids = ccp_Capacitacion.objects.filter(capacitaciones_realizadas__Empleado_id=employee_id).values_list('CapacitacionID', flat=True)
    for training in ccp_Capacitacion.objects.filter(CapacitacionID__in=training_ids, Estado__iexact='Pendiente'):
        create_expiration(employee_id, 'capacitacion', training.CapacitacionID, training.Nombre, training.FechaInicio, f'/capacitacion/{training.CapacitacionID}', 'Capacitación', today)
        create_expiration(employee_id, 'capacitacion', f'{training.CapacitacionID}-fin', training.Nombre, training.FechaFin, f'/capacitacion/{training.CapacitacionID}', 'Capacitación', today)

    for evaluation in ccp_Evaluacion.objects.filter(EmpleadoID_id=employee_id, Estado__iexact='Pendiente'):
        create_expiration(employee_id, 'evaluacion', evaluation.EvaluacionID, evaluation.Descripcion, evaluation.Fecha, f'/evaluacion/{evaluation.EvaluacionID}', 'Evaluación', today)

    for contract in ccp_Contratacion.objects.filter(Empleado_id=employee_id):
        end_date = add_years(contract.FechaContratacion, contract.DuracionAnios)
        create_expiration(employee_id, 'contrato', contract.ContratacionID, 'Tu contrato laboral', end_date, '/contrato', 'Contrato', today)
