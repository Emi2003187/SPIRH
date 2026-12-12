import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchTareas, createTarea, updateTarea, deleteTarea } from '../api/tarea';
import { fetchEmpleados, fetchEmpleadosByProyecto, fetchEmpleadoById } from '../api/empleado';
import { fetchProyectos } from '../api/proyecto';
import { fetchCapacitacion } from '../api/capacitacion';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/TareaPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import usuario from '../assets/usuario.png';

const TareaPage = () => {
  const navigate = useNavigate();
  const [tareas, setTareas] = useState([]);
  const emptyTarea = { Descripcion: '', Estado: 'Por Hacer', Progreso: 0, FechaLimite: '', EmpleadoID: '', ProyectoID: '' };
  const [currentTarea, setCurrentTarea] = useState(emptyTarea);
  const [errors, setErrors] = useState({ Descripcion: '', Estado: '', Progreso: '', FechaLimite: '', EmpleadoID: '', ProyectoID: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTareaName, setDeleteTareaName] = useState('');
  const [filtro, setFiltro] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [empleados, setEmpleados] = useState([]);
  const [todosLosEmpleados, setTodosLosEmpleados] = useState([]);
  const [empleadosInfo, setEmpleadosInfo] = useState({}); // Nueva variable para almacenar las fotos y nombres de los empleados
  const [proyectos, setProyectos] = useState([]);
  const [capacitaciones, setCapacitaciones] = useState([]);

  useEffect(() => {
    loadTareas();
    loadProyectos();
    loadCapacitaciones();
    loadEmpleados();
  }, []);

  const loadTareas = async () => {
    const data = await fetchTareas();
    setTareas(data);
    const info = {};
    for (const tarea of data) {
      const empleado = await fetchEmpleadoById(tarea.EmpleadoID);
      info[tarea.EmpleadoID] = {
        nombre: `${empleado.NombrePila} ${empleado.ApellidoPat}`,
        foto: empleado.Foto || usuario,
      };
    }
    setEmpleadosInfo(info);
  };

  const loadProyectos = async () => {
    const data = await fetchProyectos();
    setProyectos(data);
  };

  const loadCapacitaciones = async () => {
    const data = await fetchCapacitacion();
    setCapacitaciones(Array.isArray(data) ? data : []);
  };

  const loadEmpleados = async () => {
    const data = await fetchEmpleados();
    const lista = Array.isArray(data) ? data : [];
    setTodosLosEmpleados(lista);
    setEmpleados(lista);
  };

  const loadEmpleadosAsignados = async (proyectoId) => {
    if (proyectoId) {
      const data = await fetchEmpleadosByProyecto(proyectoId);
      const asignados = Array.isArray(data) ? data : [];
      setEmpleados(asignados.length ? asignados : todosLosEmpleados);
    } else {
      setEmpleados(todosLosEmpleados);
    }
  };

  const handleCreate = async () => {
    const { Descripcion, Estado, Progreso, FechaLimite, EmpleadoID, ProyectoID } = currentTarea;
    if (!Descripcion || !Estado || !FechaLimite || !EmpleadoID || !ProyectoID) {
      setErrors({
        Descripcion: !Descripcion ? 'Este campo es requerido.' : '',
        Estado: !Estado ? 'Este campo es requerido.' : '',
        Progreso: Progreso < 0 || Progreso > 100 ? 'Debe estar entre 0 y 100.' : '',
        FechaLimite: !FechaLimite ? 'Este campo es requerido.' : '',
        EmpleadoID: !EmpleadoID ? 'Este campo es requerido.' : '',
        ProyectoID: !ProyectoID ? 'Este campo es requerido.' : '',
      });
      return;
    }

    await createTarea(currentTarea);
    setCurrentTarea(emptyTarea);
    setErrors({ Descripcion: '', Estado: '', Progreso: '', FechaLimite: '', EmpleadoID: '', ProyectoID: '' });
    setIsModalOpen(false);
    toast.success('Tarea creada correctamente.');
    loadTareas();
    loadProyectos();
};

  const handleUpdate = async () => {
    const { Descripcion, Estado, Progreso, FechaLimite, EmpleadoID, ProyectoID } = currentTarea;
    if (!Descripcion || !Estado || !FechaLimite || !EmpleadoID || !ProyectoID) {
      setErrors({
        Descripcion: !Descripcion ? 'Este campo es requerido.' : '',
        Estado: !Estado ? 'Este campo es requerido.' : '',
        Progreso: Progreso < 0 || Progreso > 100 ? 'Debe estar entre 0 y 100.' : '',
        FechaLimite: !FechaLimite ? 'Este campo es requerido.' : '',
        EmpleadoID: !EmpleadoID ? 'Este campo es requerido.' : '',
        ProyectoID: !ProyectoID ? 'Este campo es requerido.' : '',
      });
      return;
    }

    await updateTarea(currentId, currentTarea);
    setCurrentTarea(emptyTarea);
    setErrors({ Descripcion: '', Estado: '', Progreso: '', FechaLimite: '', EmpleadoID: '', ProyectoID: '' });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Tarea actualizada correctamente.');
    loadTareas();
    loadProyectos();
  };

  const handleEdit = (tarea) => {
    setCurrentTarea(tarea);
    setCurrentId(tarea.TareaID);
    setIsEditing(true);
    setIsModalOpen(true);
    loadEmpleadosAsignados(tarea.ProyectoID); // Cargar empleados asignados al proyecto
  };

  const handleDelete = (tarea) => {
    setDeleteTareaName(tarea.Descripcion);
    setCurrentId(tarea.TareaID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteTarea(currentId);
    toast.success('Tarea eliminada correctamente.');
    setIsDeleteModalOpen(false);
    loadTareas();
    loadProyectos();
  };

  const handleCloseModal = () => {
    setCurrentTarea(emptyTarea);
    setErrors({ Descripcion: '', Estado: '', Progreso: '', FechaLimite: '', EmpleadoID: '', ProyectoID: '' });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleFilterChange = (e) => {
    setFiltro(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleProyectoChange = (e) => {
    const proyectoId = e.target.value;
    setCurrentTarea({ ...currentTarea, ProyectoID: proyectoId });
    loadEmpleadosAsignados(proyectoId); // Cargar empleados asignados al proyecto seleccionado
  };

  const handleProgressChange = (value) => {
    const progreso = Number(value);
    const Estado = progreso <= 0 ? 'Por Hacer' : progreso >= 100 ? 'Terminado' : 'En Proceso';
    setCurrentTarea({ ...currentTarea, Progreso: progreso, Estado });
  };

  const getEmpleadoNombreCompleto = (empleadoID) => {
    const info = empleadosInfo[empleadoID];
    return info ? info.nombre : 'No definido';
  };

  const getEmpleadoFoto = (empleadoID) => {
    const info = empleadosInfo[empleadoID];
    return info ? info.foto : usuario;
  };

  const getProyectoNombre = (proyectoID) => {
    const proyecto = proyectos.find(p => p.ProyectoID === proyectoID);
    return proyecto ? proyecto.Nombre : 'No definido';
  };

  const getOrigenNombre = (tarea) => {
    if (tarea.CapacitacionID) return `Capacitación: ${capacitaciones.find((item) => Number(item.CapacitacionID) === Number(tarea.CapacitacionID))?.Nombre || 'No definida'}`;
    return getProyectoNombre(tarea.ProyectoID);
  };

  const filteredTareas = tareas.filter((tarea) => {
    return (
      tarea.TareaID.toString().includes(searchTerm) ||
      tarea.Descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tarea.Estado.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getEmpleadoNombreCompleto(tarea.EmpleadoID).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getOrigenNombre(tarea).toLowerCase().includes(searchTerm.toLowerCase())
    );
  }).sort((a, b) => {
    if (filtro === 'id') {
      return a.TareaID - b.TareaID;
    } else if (filtro === 'descripcion') {
      return a.Descripcion.localeCompare(b.Descripcion);
    } else if (filtro === 'estado') {
      return a.Estado.localeCompare(b.Estado);
    } else if (filtro === 'empleado') {
      return getEmpleadoNombreCompleto(a.EmpleadoID).localeCompare(getEmpleadoNombreCompleto(b.EmpleadoID));
    } else if (filtro === 'proyecto') {
      return getOrigenNombre(a).localeCompare(getOrigenNombre(b));
    } else {
      return 0;
    }
  });

  return (
    <div className="tarea-container">
      <ToastContainer />
      <h1>Tareas</h1>
      <div className="filter-container">
        <div className="left">
          <label htmlFor="filter">Filtrar por:</label>
          <select id="filter" onChange={handleFilterChange} value={filtro}>
            <option value="">Seleccionar filtro</option>
            <option value="id">ID</option>
            <option value="descripcion">Descripcion</option>
            <option value="estado">Estado</option>
            <option value="empleado">Empleado</option>
            <option value="proyecto">Proyecto</option>
          </select>
        </div>
        <div className="right">
          <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo</button>
        </div>
      </div>
      <table className="tarea-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Descripción</th>
            <th>Estado</th>
            <th>Avance</th>
            <th>Fecha límite</th>
            <th>Empleado asignado</th>
            <th>Proyecto</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredTareas.map((tarea) => {
            const estadoClass = tarea.Estado === 'Por Hacer'
              ? 'estado-por-hacer2'
              : tarea.Estado === 'En Proceso'
              ? 'estado-en-proceso2'
              : tarea.Estado === 'Revision'
              ? 'estado-revision2'
              : tarea.Estado === 'Terminado'
              ? 'estado-terminado2'
              : '';
            return (
              <tr key={tarea.TareaID} onClick={() => navigate(`/tarea/${tarea.TareaID}`)}>
                <td className="center"><strong>{tarea.TareaID}</strong></td>
                <td className="center">{tarea.Descripcion}</td>
                <td className="center">
                  <span className={`estado-text2 ${estadoClass}`}>{tarea.Estado}</span>
                </td>
                <td className="task-progress-cell">
                  <div className="task-progress-bar" aria-label={`Avance de la tarea: ${tarea.Progreso || 0}%`}>
                    <span style={{ width: `${Math.max(0, Math.min(100, Number(tarea.Progreso) || 0))}%` }} />
                  </div>
                  <strong>{tarea.Progreso || 0}%</strong>
                </td>
                <td className="center task-deadline-cell">{tarea.FechaLimite || 'Sin fecha'}</td>
                <td className="center">
                  <div className="empleado-info3">
                    <img src={getEmpleadoFoto(tarea.EmpleadoID)} alt="Foto del empleado" className="empleado-foto3" />
                    <span>{getEmpleadoNombreCompleto(tarea.EmpleadoID)}</span>
                  </div>
                </td>
                <td className="center">{getOrigenNombre(tarea)}</td>
                <td className="actions-cell">
                  <div className="actions-buttons">
                    <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(tarea); }}>
                      <img src={lapiz} alt="Editar" />
                    </button>
                    <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(tarea); }}>
                      <img src={basura} alt="Eliminar" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Tarea' : 'Agregar Tarea'}</h2>
        <label>Descripción</label>
        <input
          type="text"
          placeholder="Descripción"
          value={currentTarea.Descripcion}
          onChange={(e) => setCurrentTarea({ ...currentTarea, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        <label>Estado</label>
        {isEditing ? (
          <select onChange={(e) => {
            const Estado = e.target.value;
            const Progreso = Estado === 'Por Hacer' ? 0 : Estado === 'Terminado' ? 100 : currentTarea.Progreso;
            setCurrentTarea({ ...currentTarea, Estado, Progreso });
          }} value={currentTarea.Estado}>
            <option value="">Seleccionar estado</option>
            <option value="Por Hacer">Por Hacer</option>
            <option value="En Proceso">En proceso</option>
            <option value="Revision">Revision</option>
            <option value="Terminado">Terminado</option>
          </select>
        ) : (
          <input
            type="text"
            value="Por Hacer"
            readOnly
          />
        )}
        {errors.Estado && <div className="error-message">{errors.Estado}</div>}
        <label>Avance de la tarea: {currentTarea.Progreso || 0}%</label>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={currentTarea.Progreso || 0}
          onChange={(e) => handleProgressChange(e.target.value)}
        />
        {errors.Progreso && <div className="error-message">{errors.Progreso}</div>}
        <label>Fecha límite</label>
        <input
          type="date"
          min={currentTarea.ProyectoID ? proyectos.find((proyecto) => String(proyecto.ProyectoID) === String(currentTarea.ProyectoID))?.FechaInicio : undefined}
          max={currentTarea.ProyectoID ? proyectos.find((proyecto) => String(proyecto.ProyectoID) === String(currentTarea.ProyectoID))?.FechaFin : undefined}
          value={currentTarea.FechaLimite || ''}
          onChange={(e) => setCurrentTarea({ ...currentTarea, FechaLimite: e.target.value })}
        />
        {errors.FechaLimite && <div className="error-message">{errors.FechaLimite}</div>}
        <label>Empleado</label>
        <select
          value={currentTarea.EmpleadoID}
          onChange={(e) => setCurrentTarea({ ...currentTarea, EmpleadoID: e.target.value })}
        >
          <option value="">Selecciona un empleado</option>
          {empleados.map(empleado => (
            <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>
              {empleado.EmpleadoID}: {empleado.NombrePila} {empleado.ApellidoPat}
            </option>
          ))}
        </select>
        {errors.EmpleadoID && <div className="error-message">{errors.EmpleadoID}</div>}
        <label>Proyecto</label>
        <select
          value={currentTarea.ProyectoID}
          onChange={handleProyectoChange}
        >
          <option value="">Selecciona un proyecto</option>
          {proyectos.map(proyecto => (
            <option key={proyecto.ProyectoID} value={proyecto.ProyectoID}>
              {proyecto.ProyectoID}: {proyecto.Nombre}
            </option>
          ))}
        </select>
        {errors.ProyectoID && <div className="error-message">{errors.ProyectoID}</div>}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro que deseas eliminar la tarea: <strong>{deleteTareaName}</strong>?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
          <button className="register-btn" onClick={confirmDelete}>Eliminar</button>
        </div>
      </Modal>

    </div>
  );
};

export default TareaPage;
