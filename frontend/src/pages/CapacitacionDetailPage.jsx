import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchCapacitacion } from '../api/capacitacion';
import { addEmpleadoToCapacitacion, fetchEmpleadosCapacitacion } from '../api/empleadoCapacitacion';
import { fetchEmpleados } from '../api/empleado';
import { createTarea, deleteTarea, fetchTareas, updateTarea } from '../api/tarea';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import usuario from '../assets/usuario.png';
import { SERVER_URL } from '../../../env';
import '../css/AdminDetailPages.css';

const formatDate = (value) => (
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Sin fecha'
);

const getName = (empleado) => [empleado?.NombrePila, empleado?.ApellidoPat, empleado?.ApellidoMat].filter(Boolean).join(' ').trim() || 'Personal asignado';

const photoUrl = (foto) => {
  if (!foto) return usuario;
  if (/^https?:\/\//i.test(foto)) return foto.replace(/^https?:\/\/localhost:8000/i, SERVER_URL);
  return `${SERVER_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const getProgress = (inicio, fin) => {
  if (!inicio || !fin) return 0;
  const total = new Date(`${fin}T00:00:00`) - new Date(`${inicio}T00:00:00`);
  const elapsed = Date.now() - new Date(`${inicio}T00:00:00`).getTime();
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
};

const CapacitacionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [capacitacion, setCapacitacion] = useState(null);
  const [empleados, setEmpleados] = useState([]);
  const [asignados, setAsignados] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isEditingTask, setIsEditingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [newTask, setNewTask] = useState({ Descripcion: '', EmpleadoID: '', Progreso: 0, FechaLimite: '' });
  const [activeTab, setActiveTab] = useState('resumen');
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const [capacitaciones, empleadosData, asignadosData, tareasData] = await Promise.all([
        fetchCapacitacion(),
        fetchEmpleados(),
        fetchEmpleadosCapacitacion(id),
        fetchTareas(),
      ]);
      const found = capacitaciones.find((item) => Number(item.CapacitacionID) === Number(id));
      if (!found) {
        setHasError(true);
        return;
      }
      setCapacitacion(found);
      setEmpleados(empleadosData);
      setAsignados(asignadosData);
      setTareas(tareasData.filter((tarea) => Number(tarea.CapacitacionID) === Number(id)));
    } catch (error) {
      console.error('Error cargando el detalle de la capacitación:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { loadData(); }, [loadData]);

  const openCreateTask = () => {
    setNewTask({ Descripcion: '', EmpleadoID: '', Progreso: 0, FechaLimite: '' });
    setIsEditingTask(false);
    setEditingTaskId(null);
    setIsTaskModalOpen(true);
  };

  const openEditTask = (task) => {
    setNewTask({ Descripcion: task.Descripcion, EmpleadoID: task.EmpleadoID, Progreso: Number(task.Progreso) || 0, FechaLimite: task.FechaLimite || '' });
    setIsEditingTask(true);
    setEditingTaskId(task.TareaID);
    setIsTaskModalOpen(true);
  };

  const saveTask = async () => {
    if (!newTask.Descripcion || !newTask.EmpleadoID || !newTask.FechaLimite) {
      toast.error('Completa la descripción, responsable y fecha límite.');
      return;
    }
    const payload = { ...newTask, EmpleadoID: Number(newTask.EmpleadoID), Progreso: Number(newTask.Progreso), ProyectoID: null, CapacitacionID: Number(id) };
    try {
      if (isEditingTask) await updateTarea(editingTaskId, payload);
      else await createTarea(payload);
      setIsTaskModalOpen(false);
      await loadData();
      toast.success(isEditingTask ? 'Tarea actualizada.' : 'Tarea agregada a la capacitación.');
    } catch (error) {
      console.error('Error guardando tarea de capacitación:', error);
      toast.error('No se pudo guardar la tarea. Verifica que el empleado esté inscrito.');
    }
  };

  const removeTask = async () => {
    if (!taskToDelete) return;
    try {
      await deleteTarea(taskToDelete.TareaID);
      setTaskToDelete(null);
      await loadData();
      toast.success('Tarea eliminada.');
    } catch (error) {
      toast.error('No se pudo eliminar la tarea.');
    }
  };

  const assignEmployee = async () => {
    if (!selectedEmployeeId) {
      toast.error('Selecciona un integrante.');
      return;
    }
    try {
      await addEmpleadoToCapacitacion({ Empleado: Number(selectedEmployeeId), Capacitacion: Number(id), Conclusion: 'No', Certificacion: 'No' });
      setSelectedEmployeeId('');
      setIsAssignModalOpen(false);
      await loadData();
      toast.success('Integrante asignado a la capacitación.');
    } catch (error) {
      console.error('Error asignando integrante:', error);
      toast.error('No se pudo asignar el integrante.');
    }
  };

  if (isLoading) return <main className="admin-detail-page"><p className="admin-detail-feedback">Cargando detalle...</p></main>;
  if (hasError || !capacitacion) {
    return <main className="admin-detail-page"><button className="admin-detail-back" onClick={() => navigate('/capacitacion')}>← Volver a capacitaciones</button><p className="admin-detail-feedback">No se encontró la capacitación.</p></main>;
  }

  const capacitador = empleados.find((empleado) => Number(empleado.EmpleadoID) === Number(capacitacion.Capacitador));
  const progress = getProgress(capacitacion.FechaInicio, capacitacion.FechaFin);
  const taskProgress = tareas.length ? Math.round(tareas.reduce((total, task) => total + (Number(task.Progreso) || 0), 0) / tareas.length) : 0;
  const getAssignedEmployee = (employeeId) => empleados.find((employee) => Number(employee.EmpleadoID) === Number(employeeId));

  return (
    <main className="admin-detail-page">
      <ToastContainer />
      <button className="admin-detail-back" onClick={() => navigate('/capacitacion')}>← Volver a capacitaciones</button>
      <header className="admin-detail-header">
        <div><p className="admin-detail-kicker">Capacitación</p><h1>{capacitacion.Nombre}</h1></div>
        <span className="admin-detail-status">{capacitacion.Estado}</span>
      </header>

      <section className="admin-detail-summary">
        <div><span>Facilitador</span><strong>{getName(capacitador)}</strong></div>
        <div><span>Periodo</span><strong>{formatDate(capacitacion.FechaInicio)} — {formatDate(capacitacion.FechaFin)}</strong></div>
      </section>

      <nav className="project-detail-tabs" aria-label="Secciones de la capacitación">
        <button type="button" className={activeTab === 'resumen' ? 'is-active' : ''} onClick={() => setActiveTab('resumen')}>Resumen</button>
        <button type="button" className={activeTab === 'integrantes' ? 'is-active' : ''} onClick={() => setActiveTab('integrantes')}>Integrantes</button>
      </nav>

      {activeTab === 'resumen' ? <>
      <section className="admin-detail-section">
        <div className="admin-detail-section-heading"><div><p className="admin-detail-kicker">Seguimiento</p><h2>Duración</h2></div><strong>{progress}%</strong></div>
        <div className="admin-detail-progress"><span style={{ width: `${progress}%` }} /></div>
      </section>

      <section className="admin-detail-section admin-detail-description">
        <p className="admin-detail-kicker">Descripción</p>
        <p>{capacitacion.Descripcion}</p>
        {capacitacion.Comentarios && <p className="admin-detail-note">{capacitacion.Comentarios}</p>}
      </section>

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading project-task-heading">
          <div><p className="admin-detail-kicker">Plan de seguimiento</p><h2>Tareas de la capacitación</h2></div>
          <div className="project-task-actions"><div className="project-task-summary"><strong>{taskProgress}%</strong><span>{tareas.length} tareas</span></div><button type="button" className="project-add-task-btn" onClick={openCreateTask}>+ Nueva tarea</button></div>
        </div>
        {tareas.length ? <div className="project-detail-task-list">{tareas.map((task) => {
          const avance = Math.max(0, Math.min(100, Number(task.Progreso) || 0));
          const empleadoTask = getAssignedEmployee(task.EmpleadoID);
          return <article className="project-detail-task" key={task.TareaID}><div className="project-detail-task-index">{String(task.TareaID).padStart(2, '0')}</div><div className="project-detail-task-content"><div className="project-detail-task-main"><div><span className="project-detail-task-label">Actividad</span><h3>{task.Descripcion}</h3></div><strong className="project-task-status">{task.Estado}</strong></div><div className="project-detail-task-footer"><div className="project-task-assignee"><img src={photoUrl(empleadoTask?.Foto)} alt={`Foto de ${getName(empleadoTask)}`} /><div><span>Responsable</span><strong>{getName(empleadoTask)}</strong></div></div><span className="project-task-deadline">Límite: {formatDate(task.FechaLimite)}</span><div className="project-detail-task-progress"><div className="task-progress-bar"><span style={{ width: `${avance}%` }} /></div><strong>{avance}%</strong></div></div><div className="project-detail-task-actions"><button type="button" className="project-task-edit-btn" onClick={() => openEditTask(task)}>Editar</button><button type="button" className="project-task-delete-btn" onClick={() => setTaskToDelete(task)}>Eliminar</button></div></div></article>;
        })}</div> : <p className="admin-detail-empty">Aún no hay tareas de seguimiento.</p>}
      </section>

      </> : <section className="admin-detail-section">
        <div className="admin-detail-section-heading project-task-heading">
          <div><p className="admin-detail-kicker">Participantes</p><h2>Integrantes de la capacitación</h2></div>
          <div className="project-task-actions"><span>{asignados.length} integrantes</span><button type="button" className="project-add-task-btn" onClick={() => setIsAssignModalOpen(true)}>+ Asignar integrante</button></div>
        </div>
        {asignados.length ? (
          <div className="admin-detail-people-list">
            {asignados.map((item) => {
              const empleado = empleados.find((candidate) => Number(candidate.EmpleadoID) === Number(item.Empleado));
              return <div className="admin-detail-person" key={`${item.Capacitacion}-${item.Empleado}`}><img src={photoUrl(empleado?.Foto)} alt={`Foto de ${getName(empleado)}`} /><div><strong>{getName(empleado)}</strong><span>{item.Certificacion === 'Si' ? 'Certificación registrada' : 'Participación en curso'}</span></div></div>;
            })}
          </div>
        ) : <p className="admin-detail-empty">Aún no hay integrantes inscritos.</p>}
      </section>}

      <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)}>
        <h2>{isEditingTask ? 'Editar tarea' : 'Nueva tarea de capacitación'}</h2>
        <label>Descripción</label>
        <input type="text" placeholder="Ej. Completar evaluación final" value={newTask.Descripcion} onChange={(event) => setNewTask({ ...newTask, Descripcion: event.target.value })} />
        <label>Empleado inscrito</label>
        <select value={newTask.EmpleadoID} onChange={(event) => setNewTask({ ...newTask, EmpleadoID: event.target.value })}><option value="">Selecciona un participante</option>{asignados.map((item) => { const empleado = getAssignedEmployee(item.Empleado); return <option key={item.Empleado} value={item.Empleado}>{getName(empleado)}</option>; })}</select>
        {!asignados.length && <p className="project-task-form-note">Primero inscribe empleados en la capacitación.</p>}
        <label>Fecha límite</label>
        <input type="date" min={capacitacion.FechaInicio} max={capacitacion.FechaFin} value={newTask.FechaLimite} onChange={(event) => setNewTask({ ...newTask, FechaLimite: event.target.value })} />
        <label>Avance: {newTask.Progreso}%</label>
        <input type="range" min="0" max="100" value={newTask.Progreso} onChange={(event) => setNewTask({ ...newTask, Progreso: Number(event.target.value) })} />
        <div className="modal-buttons"><button type="button" className="cancel-btn" onClick={() => setIsTaskModalOpen(false)}>Cancelar</button><button type="button" className="register-btn" onClick={saveTask}>Guardar</button></div>
      </Modal>
      <Modal isOpen={Boolean(taskToDelete)} onClose={() => setTaskToDelete(null)}>
        <h2>Eliminar tarea</h2><p>¿Deseas eliminar <strong>{taskToDelete?.Descripcion}</strong>?</p><div className="modal-buttons"><button type="button" className="cancel-btn" onClick={() => setTaskToDelete(null)}>Cancelar</button><button type="button" className="project-task-delete-confirm" onClick={removeTask}>Eliminar</button></div>
      </Modal>
      <Modal isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)}>
        <h2>Asignar integrante</h2>
        <p className="project-assignment-modal-copy">Solo se muestran empleados que todavía no están inscritos en esta capacitación.</p>
        <label>Empleado disponible</label>
        <select value={selectedEmployeeId} onChange={(event) => setSelectedEmployeeId(event.target.value)}>
          <option value="">Selecciona un empleado</option>
          {empleados.filter((empleado) => !asignados.some((item) => Number(item.Empleado) === Number(empleado.EmpleadoID))).map((empleado) => <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>{getName(empleado)}</option>)}
        </select>
        <div className="modal-buttons"><button type="button" className="cancel-btn" onClick={() => setIsAssignModalOpen(false)}>Cancelar</button><button type="button" className="register-btn" onClick={assignEmployee}>Asignar</button></div>
      </Modal>
    </main>
  );
};

export default CapacitacionDetailPage;
