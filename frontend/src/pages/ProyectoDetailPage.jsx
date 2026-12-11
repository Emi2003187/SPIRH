import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProyectos, fetchAreasTrabajo } from '../api/proyecto';
import { fetchEmpleadosProyecto } from '../api/empleadoProyecto';
import { fetchEmpleadoById } from '../api/empleado';
import { fetchTareas } from '../api/tarea';
import usuario from '../assets/usuario.png';
import { SERVER_URL } from '../../../env';
import '../css/AdminDetailPages.css';

const formatDate = (value) => (value ? new Date(`${value}T00:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Sin fecha');
const photoUrl = (foto) => {
  if (!foto) return usuario;
  if (/^https?:\/\//i.test(foto)) return foto.replace(/^https?:\/\/localhost:8000/i, SERVER_URL);
  return `${SERVER_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const employeeName = (empleado) => (
  [empleado?.NombrePila, empleado?.ApellidoPat, empleado?.ApellidoMat]
    .filter(Boolean)
    .join(' ')
    .trim() || 'Sin responsable'
);

const ProjectStatus = ({ progreso }) => {
  if (Number(progreso) >= 100) return 'Completado';
  if (Number(progreso) > 0) return 'En progreso';
  return 'Por iniciar';
};

const ProyectoDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proyecto, setProyecto] = useState(null);
  const [area, setArea] = useState(null);
  const [personas, setPersonas] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const [proyectos, areas, asignaciones, todasLasTareas] = await Promise.all([
        fetchProyectos(),
        fetchAreasTrabajo(),
        fetchEmpleadosProyecto(id),
        fetchTareas(),
      ]);
      const found = proyectos.find((item) => Number(item.ProyectoID) === Number(id));
      if (!found) {
        setHasError(true);
        return;
      }
      const empleadosConDetalles = await Promise.all(asignaciones.map(async (asignacion) => ({
        ...asignacion,
        empleado: await fetchEmpleadoById(asignacion.Empleado),
      })));
      const tareasProyecto = todasLasTareas.filter((tarea) => Number(tarea.ProyectoID) === Number(id));
      const tareasConResponsable = await Promise.all(tareasProyecto.map(async (tarea) => ({
        ...tarea,
        empleado: await fetchEmpleadoById(tarea.EmpleadoID),
      })));
      setProyecto(found);
      setArea(areas.find((item) => Number(item.AreaTrabajoID) === Number(found.AreaTrabajoID)) || null);
      setPersonas(empleadosConDetalles);
      setTareas(tareasConResponsable);
    } catch (error) {
      console.error('Error cargando el detalle del proyecto:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { loadData(); }, [loadData]);

  if (isLoading) return <main className="admin-detail-page"><p className="admin-detail-feedback">Cargando detalle...</p></main>;
  if (hasError || !proyecto) return <main className="admin-detail-page"><button className="admin-detail-back" onClick={() => navigate('/proyecto')}>← Volver a proyectos</button><p className="admin-detail-feedback">No se encontró el proyecto.</p></main>;

  const progreso = Math.max(0, Math.min(100, Number(proyecto.Progreso) || 0));
  const tareasTerminadas = tareas.filter((tarea) => Number(tarea.Progreso) >= 100).length;

  return (
    <main className="admin-detail-page project-detail-page">
      <button className="admin-detail-back" onClick={() => navigate('/proyecto')}>← Volver a proyectos</button>
      <header className="admin-detail-header project-detail-hero">
        <div><p className="admin-detail-kicker">Proyecto</p><h1>{proyecto.Nombre}</h1><p className="admin-detail-lead">{proyecto.Descripcion}</p></div>
        <div className="project-detail-progress-number"><strong>{progreso}%</strong><span>{ProjectStatus({ progreso })}</span></div>
      </header>

      <section className="admin-detail-summary project-detail-summary">
        <div><span>Área de trabajo</span><strong>{area?.Nombre || 'Sin área asignada'}</strong></div>
        <div><span>Periodo</span><strong>{formatDate(proyecto.FechaInicio)} — {formatDate(proyecto.FechaFin)}</strong></div>
        <div><span>Equipo</span><strong>{personas.length} integrantes</strong></div>
      </section>

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading"><div><p className="admin-detail-kicker">Seguimiento</p><h2>Avance del proyecto</h2></div><strong>{progreso}%</strong></div>
        <div className="admin-detail-progress"><span style={{ width: `${progreso}%` }} /></div>
        <div className="admin-detail-dates"><span>{formatDate(proyecto.FechaInicio)}</span><span>{formatDate(proyecto.FechaFin)}</span></div>
      </section>

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading"><div><p className="admin-detail-kicker">Equipo</p><h2>Personas asignadas</h2></div></div>
        {personas.length ? <div className="admin-detail-people-list">{personas.map((item) => <div className="admin-detail-person" key={`${item.Proyecto}-${item.Empleado}`}><img src={photoUrl(item.empleado?.Foto)} alt={`Foto de ${item.empleado?.NombrePila || 'personal'}`} /><div><strong>{[item.empleado?.NombrePila, item.empleado?.ApellidoPat].filter(Boolean).join(' ')}</strong><span>Asignado desde {formatDate(item.FechaAsignacion)}</span></div></div>)}</div> : <p className="admin-detail-empty">Aún no hay personas asignadas.</p>}
      </section>

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading project-task-heading">
          <div><p className="admin-detail-kicker">Trabajo</p><h2>Tareas del proyecto</h2></div>
          <div className="project-task-summary"><strong>{tareas.length}</strong><span>tareas · {tareasTerminadas} terminadas</span></div>
        </div>
        {tareas.length ? (
          <div className="project-detail-task-list">
            {tareas.map((tarea, index) => {
              const avance = Math.max(0, Math.min(100, Number(tarea.Progreso) || 0));
              return (
                <article className="project-detail-task" key={tarea.TareaID}>
                  <div className="project-detail-task-index">{String(index + 1).padStart(2, '0')}</div>
                  <div className="project-detail-task-content">
                    <div className="project-detail-task-main">
                      <div><span className="project-detail-task-label">Tarea</span><h3>{tarea.Descripcion}</h3></div>
                      <strong className={`project-task-status task-status-${String(tarea.Estado).toLocaleLowerCase().replaceAll(' ', '-')}`}>{tarea.Estado}</strong>
                    </div>
                    <div className="project-detail-task-footer">
                      <div className="project-task-assignee">
                        <img src={photoUrl(tarea.empleado?.Foto)} alt={`Foto de ${employeeName(tarea.empleado)}`} />
                        <div><span>Responsable</span><strong>{employeeName(tarea.empleado)}</strong></div>
                      </div>
                      <div className="project-detail-task-progress"><div className="task-progress-bar"><span style={{ width: `${avance}%` }} /></div><strong>{avance}%</strong></div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <p className="admin-detail-empty">Aún no hay tareas registradas.</p>}
      </section>
    </main>
  );
};

export default ProyectoDetailPage;
