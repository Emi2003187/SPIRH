import React, { useEffect, useState } from 'react';
import { fetchProyectos, createProyecto, updateProyecto, deleteProyecto, fetchAreasTrabajo } from '../api/proyecto';
import { fetchEmpleadosProyecto, addEmpleadoToProyecto, removeEmpleadoFromProyecto } from '../api/empleadoProyecto';
import { fetchEmpleadosByAreaTrabajoAndRol, fetchEmpleadoById } from '../api/empleado';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/ProyectoPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';

const ProyectoPage = () => {
  const [proyectos, setProyectos] = useState([]);
  const [areasTrabajo, setAreasTrabajo] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [filteredEmpleados, setFilteredEmpleados] = useState([]);
  const [currentProyecto, setCurrentProyecto] = useState({ Nombre: '', Descripcion: '', FechaInicio: '', FechaFin: '', Progreso: '0', AreaTrabajoID: '' });
  const [errors, setErrors] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteProyectoName, setDeleteProyectoName] = useState('');
  const [filtro, setFiltro] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProyecto, setSelectedProyecto] = useState(null);
  const [empleadosProyecto, setEmpleadosProyecto] = useState([]);
  const [empleadoId, setEmpleadoId] = useState('');
  const [modalMode, setModalMode] = useState('add');

  useEffect(() => {
    loadProyectos();
    loadAreasTrabajo();
  }, []);

  const loadProyectos = async () => {
    const data = await fetchProyectos();
    setProyectos(data);
  };

  const loadAreasTrabajo = async () => {
    const data = await fetchAreasTrabajo();
    setAreasTrabajo(data);
  };

  const loadEmpleadosProyecto = async (proyectoId) => {
    const empleadosProyectoData = await fetchEmpleadosProyecto(proyectoId);
    const empleadosConDetalles = await Promise.all(empleadosProyectoData.map(async (empProy) => {
      const empleadoDetalles = await fetchEmpleadoById(empProy.Empleado);
      return { ...empProy, EmpleadoDetalles: empleadoDetalles };
    }));
    setEmpleadosProyecto(empleadosConDetalles);
  };

  const loadFilteredEmpleados = async (areaTrabajoId) => {
    if (areaTrabajoId) {
      const data = await fetchEmpleadosByAreaTrabajoAndRol(areaTrabajoId, 'Empleado');
      setFilteredEmpleados(data);
    } else {
      setFilteredEmpleados([]);
    }
  };

  const resetForm = () => {
    setCurrentProyecto({ Nombre: '', Descripcion: '', FechaInicio: '', FechaFin: '', Progreso: '0', AreaTrabajoID: '' });
    setErrors({});
    setEmpleadoId('');
  };

  const handleCreate = async () => {
    try {
      const { Nombre, Descripcion, FechaInicio, FechaFin, Progreso, AreaTrabajoID } = currentProyecto;
      if (!Nombre || !Descripcion || !FechaInicio || !FechaFin || Progreso === '' || !AreaTrabajoID) {
        setErrors({
          Nombre: !Nombre ? "Este campo es requerido." : '',
          Descripcion: !Descripcion ? "Este campo es requerido." : '',
          FechaInicio: !FechaInicio ? "Este campo es requerido." : '',
          FechaFin: !FechaFin ? "Este campo es requerido." : '',
          Progreso: Progreso === '' ? "Este campo es requerido." : '',
          AreaTrabajoID: !AreaTrabajoID ? "Este campo es requerido." : '',
        });
        return;
      }

      const newProyecto = await createProyecto(currentProyecto);
      if (empleadoId) {
        const fechaAsignacion = new Date().toISOString().split('T')[0];
        await addEmpleadoToProyecto({ Empleado: empleadoId, Proyecto: newProyecto.ProyectoID, FechaAsignacion: fechaAsignacion });
      }
      resetForm();
      setIsModalOpen(false);
      toast.success('Proyecto creado correctamente.');
      loadProyectos();
    } catch (error) {
      toast.error('Error al crear el proyecto o asignar empleado.');
    }
  };

  const handleUpdate = async () => {
    try {
      const { Nombre, Descripcion, FechaInicio, FechaFin, Progreso, AreaTrabajoID } = currentProyecto;
      if (!Nombre || !Descripcion || !FechaInicio || !FechaFin || Progreso === '' || !AreaTrabajoID) {
        setErrors({
          Nombre: !Nombre ? "Este campo es requerido." : '',
          Descripcion: !Descripcion ? "Este campo es requerido." : '',
          FechaInicio: !FechaInicio ? "Este campo es requerido." : '',
          FechaFin: !FechaFin ? "Este campo es requerido." : '',
          Progreso: Progreso === '' ? "Este campo es requerido." : '',
          AreaTrabajoID: !AreaTrabajoID ? "Este campo es requerido." : '',
        });
        return;
      }

      await updateProyecto(currentId, currentProyecto);
      if (empleadoId) {
        const fechaAsignacion = new Date().toISOString().split('T')[0];
        await addEmpleadoToProyecto({ Empleado: empleadoId, Proyecto: currentId, FechaAsignacion: fechaAsignacion });
      }
      resetForm();
      setIsModalOpen(false);
      setIsEditing(false);
      toast.success('Proyecto actualizado correctamente.');
      loadProyectos();
    } catch (error) {
      toast.error('Error al actualizar el proyecto o asignar empleado.');
    }
  };

  const handleEdit = (proyecto) => {
    setCurrentProyecto(proyecto);
    setCurrentId(proyecto.ProyectoID);
    setIsEditing(true);
    setModalMode('edit');
    setIsModalOpen(true);
    loadEmpleadosProyecto(proyecto.ProyectoID);
    loadFilteredEmpleados(proyecto.AreaTrabajoID);
  };

  const handleDelete = (proyecto) => {
    setDeleteProyectoName(proyecto.Nombre);
    setCurrentId(proyecto.ProyectoID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteProyecto(currentId);
      toast.success('Proyecto eliminado correctamente.');
      setIsDeleteModalOpen(false);
      loadProyectos();
    } catch (error) {
      toast.error('Error al eliminar el proyecto.');
    }
  };

  const handleOpenModal = () => {
    resetForm();
    setModalMode('add');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    resetForm();
    setIsModalOpen(false);
    setIsEditing(false);
    setEmpleadoId('');
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleRowClick = (proyecto) => {
    setSelectedProyecto(proyecto);
    loadEmpleadosProyecto(proyecto.ProyectoID);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedProyecto(null);
  };

  const handleFilterChange = (e) => {
    setFiltro(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleAreaTrabajoChange = (e) => {
    const areaTrabajoId = e.target.value;
    setCurrentProyecto({ ...currentProyecto, AreaTrabajoID: areaTrabajoId });
    loadFilteredEmpleados(areaTrabajoId);
  };

  const getAreaTrabajoName = (areaTrabajoID) => {
    const areaTrabajo = areasTrabajo.find(area => area.AreaTrabajoID === areaTrabajoID);
    return areaTrabajo ? areaTrabajo.Nombre : 'Desconocido';
  };

  const getEmpleadoNameById = (empleadoId) => {
    const empleado = empleadosProyecto.find(emp => emp.EmpleadoDetalles.EmpleadoID === empleadoId)?.EmpleadoDetalles || {};
    return `${empleado.NombrePila || 'Desconocido'} ${empleado.ApellidoPat || ''}`.trim();
  };

  const removeEmpleado = async (proyectoId, empleadoId) => {
    try {
      await removeEmpleadoFromProyecto(proyectoId, empleadoId);
      setEmpleadosProyecto(prev => prev.filter(emp => emp.Empleado !== empleadoId));
      toast.success('Empleado eliminado del proyecto correctamente.');
    } catch (error) {
      console.error('Failed to remove employee:', error);
      toast.error('Error al eliminar el empleado del proyecto.');
    }
  };

  const filteredProyectos = proyectos.filter((proyecto) => {
    const areaTrabajo = areasTrabajo.find(area => area.AreaTrabajoID === proyecto.AreaTrabajoID) || {};
    const areaTrabajoName = areaTrabajo.Nombre ? areaTrabajo.Nombre.toLowerCase() : '';

    const empleadosProyectoDetails = empleadosProyecto.map(empProy => {
      const empleado = empProy.EmpleadoDetalles || {};
      return `${empleado.NombrePila || ''} ${empleado.ApellidoPat || ''}`.trim().toLowerCase();
    });

    return (
      proyecto.Nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proyecto.Descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proyecto.FechaInicio.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proyecto.FechaFin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      areaTrabajoName.includes(searchTerm.toLowerCase()) ||
      empleadosProyectoDetails.some(empName => empName.includes(searchTerm.toLowerCase())) ||
      proyecto.ProyectoID.toString().includes(searchTerm.toLowerCase()) ||
      proyecto.Progreso.toString().includes(searchTerm.toLowerCase())
    );
  }).sort((a, b) => {
    if (filtro === 'nombre') {
      return a.Nombre.localeCompare(b.Nombre);
    } else if (filtro === 'descripcion') {
      return a.Descripcion.localeCompare(b.Descripcion);
    } else if (filtro === 'fechaInicio') {
      return a.FechaInicio.localeCompare(b.FechaInicio);
    } else if (filtro === 'fechaFin') {
      return a.FechaFin.localeCompare(b.FechaFin);
    } else if (filtro === 'areaTrabajo') {
      const areaA = areasTrabajo.find(area => area.AreaTrabajoID === a.AreaTrabajoID) || {};
      const areaB = areasTrabajo.find(area => area.AreaTrabajoID === b.AreaTrabajoID) || {};
      return (areaA.Nombre || '').localeCompare(areaB.Nombre || '');
    } else if (filtro === 'id') {
      return a.ProyectoID - b.ProyectoID;
    } else if (filtro === 'progreso') {
      return b.Progreso - a.Progreso;
    } else {
      return 0;
    }
  });

  return (
    <div className="proyecto-container">
      <ToastContainer />
      <h1>Proyectos</h1>
      <div className="filter-container">
        <div className="left">
          <label htmlFor="filter">Filtrar por:</label>
          <select id="filter" onChange={handleFilterChange} value={filtro}>
            <option value="">Seleccionar filtro</option>
            <option value="id">ID</option>
            <option value="nombre">Nombre</option>
            <option value="descripcion">Descripción</option>
            <option value="fechaInicio">Fecha Inicio</option>
            <option value="fechaFin">Fecha Fin</option>
            <option value="areaTrabajo">Área de Trabajo</option>
            <option value="progreso">Progreso</option>
          </select>
        </div>
        <div className="right">
          <button className="nuevo-btn" onClick={handleOpenModal}>+ Nuevo</button>
        </div>
      </div>
      <table className="proyecto-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Fecha Inicio</th>
            <th>Fecha Fin</th>
            <th>Área de Trabajo</th>
            <th>Progreso</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredProyectos.map((proyecto) => (
            <tr key={proyecto.ProyectoID} onClick={() => handleRowClick(proyecto)}>
              <td className='center'>{proyecto.ProyectoID}</td>
              <td className='center'>{proyecto.Nombre}</td>
              <td className='center'>{proyecto.Descripcion}</td>
              <td className='center'>{proyecto.FechaInicio}</td>
              <td className='center'>{proyecto.FechaFin}</td>
              <td className='center'>{getAreaTrabajoName(proyecto.AreaTrabajoID)}</td>
              <td>
                <div className="progress-bar">
                  <div className="progress" style={{ width: `${proyecto.Progreso}%` }} data-percent={`${proyecto.Progreso}%`}>
                    {proyecto.Progreso}%
                  </div>
                </div>
              </td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => {
                  e.stopPropagation();
                  handleEdit(proyecto);
                }}>
                  <img src={lapiz} alt="Editar" className="crud-icon" />
                </button>
                <button className="delete-btn" onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(proyecto);
                }}>
                  <img src={basura} alt="Eliminar" className="crud-icon" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h2>
        <form>
          <label>
            Nombre:
            <input
              type="text"
              value={currentProyecto.Nombre}
              onChange={(e) => setCurrentProyecto({ ...currentProyecto, Nombre: e.target.value })}
            />
            {errors.Nombre && <span className="error">{errors.Nombre}</span>}
          </label>
          <label>
            Descripción:
            <input
              type="text"
              value={currentProyecto.Descripcion}
              onChange={(e) => setCurrentProyecto({ ...currentProyecto, Descripcion: e.target.value })}
            />
            {errors.Descripcion && <span className="error">{errors.Descripcion}</span>}
          </label>
          <label>
            Fecha Inicio:
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={currentProyecto.FechaInicio}
              onChange={(e) => setCurrentProyecto({ ...currentProyecto, FechaInicio: e.target.value })}
            />
            {errors.FechaInicio && <span className="error">{errors.FechaInicio}</span>}
          </label>
          <label>
            Fecha Fin:
            <input
              type="date"
              min={currentProyecto.FechaInicio}
              value={currentProyecto.FechaFin}
              onChange={(e) => setCurrentProyecto({ ...currentProyecto, FechaFin: e.target.value })}
            />
            {errors.FechaFin && <span className="error">{errors.FechaFin}</span>}
          </label>
          <label>
            Progreso:
            {isEditing ? (
              <input
                type="number"
                min="0"
                max="100"
                value={currentProyecto.Progreso}
                onChange={(e) => setCurrentProyecto({ ...currentProyecto, Progreso: e.target.value })}
              />
            ) : (
              <input
                type="text"
                value="0"
                readOnly
              />
            )}
            {errors.Progreso && <span className="error">{errors.Progreso}</span>}
          </label>
          <label>
            Área de Trabajo:
            <select
              value={currentProyecto.AreaTrabajoID}
              onChange={handleAreaTrabajoChange}
            >
              <option value="">Selecciona un área de trabajo</option>
              {areasTrabajo.map(area => (
                <option key={area.AreaTrabajoID} value={area.AreaTrabajoID}>
                  {area.Nombre}
                </option>
              ))}
            </select>
            {errors.AreaTrabajoID && <span className="error">{errors.AreaTrabajoID}</span>}
          </label>

          {modalMode === 'edit' && (
            <>
              <label>
                Asignar Empleado:
                <select
                  value={empleadoId}
                  onChange={(e) => setEmpleadoId(e.target.value)}
                >
                  <option value="">Selecciona un empleado</option>
                  {filteredEmpleados.filter(emp => !empleadosProyecto.some(ep => ep.Empleado === emp.EmpleadoID)).map(emp => (
                    <option key={emp.EmpleadoID} value={emp.EmpleadoID}>
                      {emp.NombrePila} {emp.ApellidoPat}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Empleados Asignados:
                <ul>
                  {empleadosProyecto.map(emp => (
                    <li key={emp.EmpleadoProyectoID}>
                      {getEmpleadoNameById(emp.Empleado)}
                      <button
                        type="button"
                        onClick={() => removeEmpleado(currentId, emp.Empleado)}
                      >
                        Eliminar
                      </button>
                      <p><strong>Fecha de Asignación:</strong> {emp.FechaAsignacion}</p>
                    </li>
                  ))}
                </ul>
              </label>
            </>
          )}

          <div className="modal-buttons">
            <button type="button" className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
            <button type="button" className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
              {isEditing ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Eliminar Proyecto</h2>
        <p>¿Estás seguro de que deseas eliminar el proyecto "{deleteProyectoName}"?</p>
        <div className="modal-buttons">
          <button className="register-btn" onClick={confirmDelete}>Eliminar</button>
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
        <h2>Detalle del Proyecto</h2>
        {selectedProyecto && (
          <div>
            <p><strong>ID:</strong> {selectedProyecto.ProyectoID}</p>
            <p><strong>Nombre:</strong> {selectedProyecto.Nombre}</p>
            <p><strong>Descripción:</strong> {selectedProyecto.Descripcion}</p>
            <p><strong>Fecha Inicio:</strong> {selectedProyecto.FechaInicio}</p>
            <p><strong>Fecha Fin:</strong> {selectedProyecto.FechaFin}</p>
            <p><strong>Área de Trabajo:</strong> {getAreaTrabajoName(selectedProyecto.AreaTrabajoID)}</p>
            <p><strong>Progreso:</strong> {selectedProyecto.Progreso}%</p>
            <p><strong>Empleados Asignados:</strong></p>
            <ul>
              {empleadosProyecto.map(emp => (
                <li key={emp.EmpleadoProyectoID}>
                  {getEmpleadoNameById(emp.Empleado)}
                  <p><strong>Fecha de Asignación:</strong> {emp.FechaAsignacion}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="modal-buttons">
          <button type="button" onClick={handleCloseDetailModal}>Cerrar</button>
        </div>
      </Modal>
    </div>
  );
};

export default ProyectoPage;
