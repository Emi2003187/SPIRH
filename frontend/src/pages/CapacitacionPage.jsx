import React, { useEffect, useState } from 'react';
import { 
  fetchCapacitacion, 
  createCapacitacion, 
  updateCapacitacion, 
  deleteCapacitacion 
} from '../api/capacitacion';
import { 
  fetchEmpleadosCapacitacion, 
  addEmpleadoToCapacitacion, 
  removeEmpleadoFromCapacitacion, 
  updateEmpleadoCapacitacion 
} from '../api/empleadoCapacitacion';
import { 
  fetchEmpleados, 
  fetchEmpleadosEvaluadores, 
  fetchEmpleadosCapacitadores, 
  fetchEmpleadosConRolEmpleado 
} from '../api/empleado';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/CapacitacionPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';

const CapacitacionPage = () => {
  const [capacitaciones, setCapacitaciones] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [evaluadores, setEvaluadores] = useState([]);
  const [capacitadores, setCapacitadores] = useState([]);
  const [empleadosConRol, setEmpleadosConRol] = useState([]);
  const [currentCapacitacion, setCurrentCapacitacion] = useState({
    Nombre: '', Descripcion: '', FechaInicio: '', FechaFin: '', Estado: 'Pendiente', Comentarios: '', Capacitador: ''
  });
  const [errors, setErrors] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteCapacitacionName, setDeleteCapacitacionName] = useState('');
  const [filtro, setFiltro] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedCapacitacion, setSelectedCapacitacion] = useState(null);
  const [empleadosCapacitacion, setEmpleadosCapacitacion] = useState([]);
  const [empleadoId, setEmpleadoId] = useState('');
  const [conclusion, setConclusion] = useState('No');
  const [certificacion, setCertificacion] = useState('No');
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'

  const [isEditEmpleadoModalOpen, setIsEditEmpleadoModalOpen] = useState(false);
  const [selectedEmpleadoCapacitacion, setSelectedEmpleadoCapacitacion] = useState(null);

  useEffect(() => {
    loadCapacitaciones();
    loadEmpleados();
    loadEvaluadores();
    loadCapacitadores();
    loadEmpleadosConRol();
  }, []);

  const loadCapacitaciones = async () => {
    const data = await fetchCapacitacion();
    setCapacitaciones(data);
  };

  const loadEmpleados = async () => {
    const data = await fetchEmpleados();
    setEmpleados(data);
  };

  const loadEvaluadores = async () => {
    const data = await fetchEmpleadosEvaluadores();
    setEvaluadores(data);
  };

  const loadCapacitadores = async () => {
    const data = await fetchEmpleadosCapacitadores();
    setCapacitadores(data);
  };

  const loadEmpleadosConRol = async () => {
    const data = await fetchEmpleadosConRolEmpleado();
    setEmpleadosConRol(data);
  };

  const loadEmpleadosCapacitacion = async (capacitacionId) => {
    const data = await fetchEmpleadosCapacitacion(capacitacionId);
    setEmpleadosCapacitacion(data);
  };

  const resetForm = () => {
    setCurrentCapacitacion({
      Nombre: '', Descripcion: '', FechaInicio: '', FechaFin: '', Estado: 'Pendiente', Comentarios: '', Capacitador: ''
    });
    setErrors({});
    setEmpleadoId('');
    setConclusion('No');
    setCertificacion('No');
  };

  const handleCreate = async () => {
    const { Nombre, Descripcion, FechaInicio, FechaFin, Estado, Comentarios, Capacitador } = currentCapacitacion;
    const newErrors = {};
    if (!Nombre) newErrors.Nombre = 'Este campo es requerido.';
    if (!Descripcion) newErrors.Descripcion = 'Este campo es requerido.';
    if (!FechaInicio) newErrors.FechaInicio = 'Este campo es requerido.';
    if (!FechaFin) newErrors.FechaFin = 'Este campo es requerido.';
    if (!Estado) newErrors.Estado = 'Este campo es requerido.';
    if (!Comentarios) newErrors.Comentarios = 'Este campo es requerido.';
    if (!Capacitador) newErrors.Capacitador = 'Este campo es requerido.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const newCapacitacion = await createCapacitacion(currentCapacitacion);
    if (empleadoId) {
      await addEmpleadoToCapacitacion({ Empleado: empleadoId, Capacitacion: newCapacitacion.CapacitacionID, Conclusion: conclusion, Certificacion: certificacion });
    }
    resetForm();
    setIsModalOpen(false);
    toast.success('Capacitación creada correctamente.');
    loadCapacitaciones();
  };

  const handleUpdate = async () => {
    const { Nombre, Descripcion, FechaInicio, FechaFin, Estado, Comentarios, Capacitador } = currentCapacitacion;
    const newErrors = {};
    if (!Nombre) newErrors.Nombre = 'Este campo es requerido.';
    if (!Descripcion) newErrors.Descripcion = 'Este campo es requerido.';
    if (!FechaInicio) newErrors.FechaInicio = 'Este campo es requerido.';
    if (!FechaFin) newErrors.FechaFin = 'Este campo es requerido.';
    if (!Estado) newErrors.Estado = 'Este campo es requerido.';
    if (!Comentarios) newErrors.Comentarios = 'Este campo es requerido.';
    if (!Capacitador) newErrors.Capacitador = 'Este campo es requerido.';
  
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
  
    await updateCapacitacion(currentId, currentCapacitacion);
  
    for (const empleado of empleadosCapacitacion) {
      await updateEmpleadoCapacitacion(
        empleado.Capacitacion,
        empleado.Empleado,
        {
          Conclusion: empleado.Conclusion,
          Certificacion: empleado.Certificacion
        }
      );
    }
  
    if (empleadoId) {
      await addEmpleadoToCapacitacion({
        Empleado: empleadoId,
        Capacitacion: currentId,
        Conclusion: conclusion,
        Certificacion: certificacion
      });
    }
  
    resetForm();
    setCurrentCapacitacion({
      Nombre: '', Descripcion: '', FechaInicio: '', FechaFin: '', Estado: 'Pendiente', Comentarios: '', Capacitador: ''
    });
    setErrors({});
    setIsModalOpen(false);
    setIsEditing(false);
    setEmpleadoId('');
    toast.success('Capacitación actualizada correctamente.');
    loadCapacitaciones();
  };

  const handleEdit = (capacitacion) => {
    setCurrentCapacitacion(capacitacion);
    setCurrentId(capacitacion.CapacitacionID);
    setIsEditing(true);
    setModalMode('edit');
    setIsModalOpen(true);
    loadEmpleadosCapacitacion(capacitacion.CapacitacionID);
  };

  const handleDelete = (capacitacion) => {
    setDeleteCapacitacionName(capacitacion.Nombre);
    setCurrentId(capacitacion.CapacitacionID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteCapacitacion(currentId);
    toast.success('Capacitación eliminada correctamente.');
    setIsDeleteModalOpen(false);
    loadCapacitaciones();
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
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleDetails = (capacitacion) => {
    setSelectedCapacitacion(capacitacion);
    loadEmpleadosCapacitacion(capacitacion.CapacitacionID);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedCapacitacion(null);
  };

  const handleFilterChange = (e) => {
    setFiltro(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const getEmpleadoNameById = (empleadoId) => {
    const empleado = empleados.find(emp => emp.EmpleadoID === empleadoId) || {};
    return `${empleado.NombrePila || 'Desconocido'} ${empleado.ApellidoPat || ''}`.trim();
  };

  const openEditEmpleadoModal = (empleadoCapacitacion) => {
    setSelectedEmpleadoCapacitacion(empleadoCapacitacion);
    setIsEditEmpleadoModalOpen(true);
  };

  const closeEditEmpleadoModal = () => {
    setSelectedEmpleadoCapacitacion(null);
    setIsEditEmpleadoModalOpen(false);
  };

  const handleSelectedConclusionChange = (value) => {
    setSelectedEmpleadoCapacitacion(prev => ({ ...prev, Conclusion: value }));
  };
  
  const handleSelectedCertificacionChange = (value) => {
    setSelectedEmpleadoCapacitacion(prev => ({ ...prev, Certificacion: value }));
  };

  const handleUpdateEmpleado = async () => {
    if (selectedEmpleadoCapacitacion) {
      await updateEmpleadoCapacitacion(
        selectedEmpleadoCapacitacion.Capacitacion,
        selectedEmpleadoCapacitacion.Empleado,
        {
          Conclusion: selectedEmpleadoCapacitacion.Conclusion,
          Certificacion: selectedEmpleadoCapacitacion.Certificacion
        }
      );
      toast.success('Detalles del empleado actualizados correctamente.');
      closeEditEmpleadoModal();
      loadEmpleadosCapacitacion(currentId); // Volver a cargar los empleados asignados
    }
  };

  const removeEmpleado = async (capacitacionId, empleadoId) => {
    try {
      await removeEmpleadoFromCapacitacion(capacitacionId, empleadoId);
      setEmpleadosCapacitacion(prev => prev.filter(emp => emp.Empleado !== empleadoId));
      toast.success('Empleado eliminado de la capacitación correctamente.');
    } catch (error) {
      console.error('Failed to remove employee:', error);
      toast.error('Error al eliminar el empleado de la capacitación.');
    }
  };

  const filteredCapacitaciones = capacitaciones.filter((capacitacion) => {
    const capacitador = empleados.find(emp => emp.EmpleadoID === capacitacion.Capacitador) || {};
    const capacitadorName = capacitador.NombrePila ? capacitador.NombrePila.toLowerCase() : '';
    const capacitadorSurname = capacitador.ApellidoPat ? capacitador.ApellidoPat.toLowerCase() : '';
    const capacitadorFullName = `${capacitadorName} ${capacitadorSurname}`.trim();
  
    return (
      capacitacion.Nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      capacitacion.Descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      capacitacion.FechaInicio.toLowerCase().includes(searchTerm.toLowerCase()) ||
      capacitacion.FechaFin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      capacitacion.Comentarios.toLowerCase().includes(searchTerm.toLowerCase()) ||
      capacitacion.Estado.toLowerCase().includes(searchTerm.toLowerCase()) ||
      capacitadorFullName.includes(searchTerm.toLowerCase()) ||
      capacitacion.CapacitacionID.toString().includes(searchTerm.toLowerCase())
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
    } else if (filtro === 'comentarios') {
      return a.Comentarios.localeCompare(b.Comentarios);
    } else if (filtro === 'estado') {
      return a.Estado.localeCompare(b.Estado);
    } else if (filtro === 'capacitador') {
      const capacitadorA = empleados.find(emp => emp.EmpleadoID === a.Capacitador) || {};
      const capacitadorB = empleados.find(emp => emp.EmpleadoID === b.Capacitador) || {};
      const fullNameA = `${capacitadorA.NombrePila || ''} ${capacitadorA.ApellidoPat || ''}`.trim().toLowerCase();
      const fullNameB = `${capacitadorB.NombrePila || ''} ${capacitadorB.ApellidoPat || ''}`.trim().toLowerCase();
      return fullNameA.localeCompare(fullNameB);
    } else if (filtro === 'id') {
      return a.CapacitacionID - b.CapacitacionID;
    } else {
      return 0;
    }
  });

  return (
    <div className="capacitacion-container">
      <ToastContainer />
      <h1>Capacitaciones</h1>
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
            <option value="comentarios">Comentarios</option>
            <option value="estado">Estado</option>
            <option value="capacitador">Capacitador</option>
          </select>
        </div>
        <div className="right">
          <button className="nuevo-btn" onClick={handleOpenModal}>+ Nuevo</button>
        </div>
      </div>

      <table className="capacitacion-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Fecha Inicio</th>
            <th>Fecha Fin</th>
            <th>Comentarios</th>
            <th>Estado</th>
            <th>Capacitador</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredCapacitaciones.map((capacitacion) => {
            const estadoClass = capacitacion.Estado === 'Pendiente'
              ? 'estado-pendiente'
              : capacitacion.Estado === 'En Proceso'
                ? 'estado-en-proceso'
                : capacitacion.Estado === 'Finalizada'
                  ? 'estado-completada'
                  : '';
            const capacitador = empleados.find(emp => emp.EmpleadoID === capacitacion.Capacitador);
            return (
              <tr key={capacitacion.CapacitacionID} onClick={() => handleDetails(capacitacion)}>
                <td className="center"><strong>{capacitacion.CapacitacionID}</strong></td>
                <td className="center">{capacitacion.Nombre}</td>
                <td className="center">{capacitacion.Descripcion}</td>
                <td className="center">{capacitacion.FechaInicio}</td>
                <td className="center">{capacitacion.FechaFin}</td>
                <td className="center">{capacitacion.Comentarios}</td>
                <td className="center">
                  <span className={`estado-text ${estadoClass}`}>{capacitacion.Estado}</span>
                </td>
                <td className="center">{capacitador ? `${capacitador.NombrePila} ${capacitador.ApellidoPat}` : ''}</td>
                <td className="actions-cell">
                  <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(capacitacion); }}>
                    <img src={lapiz} alt="Editar" />
                  </button>
                  <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(capacitacion); }}>
                    <img src={basura} alt="Eliminar" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Capacitación' : 'Agregar Capacitación'}</h2>
        <label>Nombre</label>
        <input
          type="text"
          placeholder="Nombre"
          value={currentCapacitacion.Nombre}
          onChange={(e) => setCurrentCapacitacion({ ...currentCapacitacion, Nombre: e.target.value })}
        />
        {errors.Nombre && <div className="error-message">{errors.Nombre}</div>}
        <label>Descripción</label>
        <input
          type="text"
          placeholder="Descripción"
          value={currentCapacitacion.Descripcion}
          onChange={(e) => setCurrentCapacitacion({ ...currentCapacitacion, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        <label>Fecha Inicio</label>
        <input
          type="date"
          min={new Date().toISOString().split('T')[0]}
          value={currentCapacitacion.FechaInicio}
          onChange={(e) => setCurrentCapacitacion({ ...currentCapacitacion, FechaInicio: e.target.value })}
        />
        {errors.FechaInicio && <div className="error-message">{errors.FechaInicio}</div>}
        <label>Fecha Fin</label>
        <input
          type="date"
          min={currentCapacitacion.FechaInicio}
          value={currentCapacitacion.FechaFin}
          onChange={(e) => setCurrentCapacitacion({ ...currentCapacitacion, FechaFin: e.target.value })}
        />
        {errors.FechaFin && <div className="error-message">{errors.FechaFin}</div>}
        <label>Comentarios</label>
        <input
          type="text"
          placeholder="Comentarios"
          value={currentCapacitacion.Comentarios}
          onChange={(e) => setCurrentCapacitacion({ ...currentCapacitacion, Comentarios: e.target.value })}
        />
        {errors.Comentarios && <div className="error-message">{errors.Comentarios}</div>}
        <label>Estado</label>
        {isEditing ? (
          <select
            onChange={(e) => setCurrentCapacitacion({ ...currentCapacitacion, Estado: e.target.value })}
            value={currentCapacitacion.Estado}
          >
            <option value="">Seleccionar estado</option>
            <option value="Pendiente">Pendiente</option>
            <option value="En Proceso">En proceso</option>
            <option value="Finalizada">Finalizada</option>
          </select>
        ) : (
          <input
            type="text"
            value="Pendiente"
            readOnly
          />
        )}
        {errors.Estado && <div className="error-message">{errors.Estado}</div>}
        <label>Capacitador</label>
        <select
          value={currentCapacitacion.Capacitador}
          onChange={(e) => setCurrentCapacitacion({ ...currentCapacitacion, Capacitador: e.target.value })}
        >
          <option value="">Seleccionar Capacitador</option>
          {capacitadores.map((empleado) => (
            <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>
              {`${empleado.NombrePila} ${empleado.ApellidoPat}`}
            </option>
          ))}
        </select>
        {errors.Capacitador && <div className="error-message">{errors.Capacitador}</div>}

        {modalMode === 'edit' && (
          <>
            <label>Agregar empleado</label>
            <select
              value={empleadoId}
              onChange={(e) => setEmpleadoId(e.target.value)}
            >
              <option value="">Seleccionar Empleado</option>
              {empleadosConRol.map(emp => (
                <option key={emp.EmpleadoID} value={emp.EmpleadoID}>
                  {`${emp.NombrePila} ${emp.ApellidoPat}`}
                </option>
              ))}
            </select>

            <label>Concluyó la capacitación?</label>
            <div>
              <input type="radio" id="conclusionSi" name="conclusion" value="Si" checked={conclusion === 'Si'} onChange={() => setConclusion('Si')} />
              <label htmlFor="conclusionSi">Si</label>
              <input type="radio" id="conclusionNo" name="conclusion" value="No" checked={conclusion === 'No'} onChange={() => setConclusion('No')} />
              <label htmlFor="conclusionNo">No</label>
            </div>

            <label>Se Certificó?</label>
            <div>
              <input type="radio" id="certificacionSi" name="certificacion" value="Si" checked={certificacion === 'Si'} onChange={() => setCertificacion('Si')} />
              <label htmlFor="certificacionSi">Si</label>
              <input type="radio" id="certificacionNo" name="certificacion" value="No" checked={certificacion === 'No'} onChange={() => setCertificacion('No')} />
              <label htmlFor="certificacionNo">No</label>
            </div>

              <br />

            <label>
              Empleados Asignados:
              <ul>
                {empleadosCapacitacion.map(emp => (
                  <li key={emp.EmpleadoCapacitacionID}>
                    {getEmpleadoNameById(emp.Empleado)}
                    <button type="button" onClick={() => removeEmpleado(currentId, emp.Empleado)}>
                      Eliminar
                    </button>
                    <button type="button" onClick={() => openEditEmpleadoModal(emp)}>
                      Editar
                    </button>
                  </li>
                ))}
              </ul>
            </label>
          </>
        )}

        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isEditEmpleadoModalOpen} onClose={closeEditEmpleadoModal}>
        <h2>Editar Empleado Asignado</h2>
        {selectedEmpleadoCapacitacion && (
          <div>
            <p><strong>Empleado:</strong> {getEmpleadoNameById(selectedEmpleadoCapacitacion.Empleado)}</p>
            <label>Concluyó la capacitación?</label>
            <div>
              <input
                type="radio"
                id="selectedConclusionSi"
                name="selectedConclusion"
                value="Si"
                checked={selectedEmpleadoCapacitacion.Conclusion === 'Si'}
                onChange={() => handleSelectedConclusionChange('Si')}
              />
              <label htmlFor="selectedConclusionSi">Si</label>
              <input
                type="radio"
                id="selectedConclusionNo"
                name="selectedConclusion"
                value="No"
                checked={selectedEmpleadoCapacitacion.Conclusion === 'No'}
                onChange={() => handleSelectedConclusionChange('No')}
              />
              <label htmlFor="selectedConclusionNo">No</label>
            </div>

            <label>Se Certificó?</label>
            <div>
              <input
                type="radio"
                id="selectedCertificacionSi"
                name="selectedCertificacion"
                value="Si"
                checked={selectedEmpleadoCapacitacion.Certificacion === 'Si'}
                onChange={() => handleSelectedCertificacionChange('Si')}
              />
              <label htmlFor="selectedCertificacionSi">Si</label>
              <input
                type="radio"
                id="selectedCertificacionNo"
                name="selectedCertificacion"
                value="No"
                checked={selectedEmpleadoCapacitacion.Certificacion === 'No'}
                onChange={() => handleSelectedCertificacionChange('No')}
              />
              <label htmlFor="selectedCertificacionNo">No</label>
            </div>

            <div className="modal-buttons">
              <button className="cancel-btn" onClick={closeEditEmpleadoModal}>Cancelar</button>
              <button className="register-btn" onClick={handleUpdateEmpleado}>Aceptar</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Eliminar Capacitacion</h2>
        <p>¿Estás seguro que deseas eliminar la capacitación: "<strong>{deleteCapacitacionName}</strong>"?</p>
        <div className="modal-buttons">
          <button className="register-btn" onClick={confirmDelete}>Eliminar</button>
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailsModalOpen} onClose={handleCloseDetailsModal}>
        <h2>Detalles de la Capacitación</h2>
        {selectedCapacitacion && (
          <div>
            <p><strong>ID:</strong> {selectedCapacitacion.CapacitacionID}</p>
            <p><strong>Nombre:</strong> {selectedCapacitacion.Nombre}</p>
            <p><strong>Descripción:</strong> {selectedCapacitacion.Descripcion}</p>
            <p><strong>Fecha Inicio:</strong> {selectedCapacitacion.FechaInicio}</p>
            <p><strong>Fecha Fin:</strong> {selectedCapacitacion.FechaFin}</p>
            <p><strong>Comentarios:</strong> {selectedCapacitacion.Comentarios}</p>
            <p><strong>Estado:</strong> {selectedCapacitacion.Estado}</p>
            <p><strong>Capacitador:</strong> {(empleados.find(emp => emp.EmpleadoID === selectedCapacitacion.Capacitador) || {}).NombrePila} {(empleados.find(emp => emp.EmpleadoID === selectedCapacitacion.Capacitador) || {}).ApellidoPat}</p>
            <p><strong>Empleados asignados:</strong></p>
            <ul>
              {empleadosCapacitacion.filter(ec => ec.Capacitacion === selectedCapacitacion.CapacitacionID).map(empleadoCapacitacion => (
                <li key={empleadoCapacitacion.EmpleadoCapacitacionID}>
                  <strong>{getEmpleadoNameById(empleadoCapacitacion.Empleado)}</strong>
                  <br />
                  - Conclusión: {empleadoCapacitacion.Conclusion} / Certificación: {empleadoCapacitacion.Certificacion}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDetailsModal}>Cerrar</button>
        </div>
      </Modal>
    </div>
  );
};

export default CapacitacionPage;
