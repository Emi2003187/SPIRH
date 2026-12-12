import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchEmpleadoById } from '../api/empleado';
import { fetchProyectos } from '../api/proyecto';
import { fetchCapacitacion } from '../api/capacitacion';
import { fetchTareas } from '../api/tarea';
import usuario from '../assets/usuario.png';
import { SERVER_URL } from '../../../env';
import '../css/TareaPage.css';

const formatDate = (value) => (
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Sin fecha'
);

const getEmployeeName = (empleado) => (
  [empleado?.NombrePila, empleado?.ApellidoPat, empleado?.ApellidoMat]
    .filter(Boolean)
    .join(' ')
    .trim() || 'Empleado asignado'
);

const getPhotoUrl = (foto) => {
  if (!foto) return usuario;
  if (/^https?:\/\//i.test(foto)) return foto.replace(/^https?:\/\/localhost:8000/i, SERVER_URL);
  return `${SERVER_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const getStatusClass = (estado) => {
  const normalized = String(estado || '').toLocaleLowerCase('es-MX');
  if (normalized.includes('termin')) return 'status-complete';
  if (normalized.includes('proceso')) return 'status-progress';
  if (normalized.includes('revision')) return 'status-review';
  return 'status-pending';
};

const TareaDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tarea, setTarea] = useState(null);
  const [proyecto, setProyecto] = useState(null);
  const [capacitacion, setCapacitacion] = useState(null);
  const [empleado, setEmpleado] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const [tareas, proyectos, capacitaciones] = await Promise.all([fetchTareas(), fetchProyectos(), fetchCapacitacion()]);
      const tareaEncontrada = tareas.find((item) => Number(item.TareaID) === Number(id));
      if (!tareaEncontrada) {
        setHasError(true);
        return;
      }
      const [empleadoData] = await Promise.all([
        fetchEmpleadoById(tareaEncontrada.EmpleadoID),
      ]);
      setTarea(tareaEncontrada);
      setProyecto(proyectos.find((item) => Number(item.ProyectoID) === Number(tareaEncontrada.ProyectoID)) || null);
      setCapacitacion(capacitaciones.find((item) => Number(item.CapacitacionID) === Number(tareaEncontrada.CapacitacionID)) || null);
      setEmpleado(empleadoData);
    } catch (error) {
      console.error('Error cargando el detalle de la tarea:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (isLoading) {
    return <main className="tarea-detail-page"><p className="task-detail-feedback">Cargando detalle...</p></main>;
  }

  if (hasError || !tarea) {
    return (
      <main className="tarea-detail-page">
        <button className="task-detail-back" onClick={() => navigate('/tarea')}>← Volver a tareas</button>
        <p className="task-detail-feedback">No se encontró la tarea.</p>
      </main>
    );
  }

  const progreso = Math.max(0, Math.min(100, Number(tarea.Progreso) || 0));

  return (
    <main className="tarea-detail-page">
      <button className="task-detail-back" onClick={() => navigate('/tarea')}>← Volver a tareas</button>

      <header className="task-detail-header">
        <div>
          <p className="task-detail-kicker">Detalle de tarea</p>
          <h1>{tarea.Descripcion}</h1>
        </div>
        <span className={`task-detail-status ${getStatusClass(tarea.Estado)}`}>{tarea.Estado}</span>
      </header>

      <section className="task-detail-summary">
        <div className="task-detail-summary-item">
          <span>{capacitacion ? 'Capacitación' : 'Proyecto'}</span>
          <strong>{capacitacion?.Nombre || proyecto?.Nombre || 'Origen no disponible'}</strong>
        </div>
        <div className="task-detail-summary-item task-detail-assignee">
          <span>Responsable</span>
          <div>
            <img src={getPhotoUrl(empleado?.Foto)} alt={`Foto de ${getEmployeeName(empleado)}`} />
            <strong>{getEmployeeName(empleado)}</strong>
          </div>
        </div>
        <div className="task-detail-summary-item">
          <span>Fecha límite</span>
          <strong>{formatDate(tarea.FechaLimite)}</strong>
        </div>
      </section>

      <section className="task-detail-progress-section">
        <div className="task-detail-section-heading">
          <div>
            <p className="task-detail-kicker">Seguimiento</p>
            <h2>Avance de la tarea</h2>
          </div>
          <strong>{progreso}%</strong>
        </div>
        <div className="task-progress-track" aria-label={`Avance de la tarea: ${progreso}%`}>
          <span style={{ width: `${progreso}%` }} />
        </div>
        <div className="task-detail-dates">
          <span>{formatDate(capacitacion?.FechaInicio || proyecto?.FechaInicio)}</span>
          <span>{formatDate(capacitacion?.FechaFin || proyecto?.FechaFin)}</span>
        </div>
      </section>

      <section className="task-detail-description">
        <p className="task-detail-kicker">Contexto</p>
        <p>{capacitacion?.Descripcion || proyecto?.Descripcion || 'Sin descripción adicional.'}</p>
      </section>
    </main>
  );
};

export default TareaDetailPage;
