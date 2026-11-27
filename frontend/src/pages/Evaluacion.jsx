import React, { useEffect, useState } from 'react';
import {
  fetchEvaluaciones,
  createEvaluacion,
  updateEvaluacion,
  deleteEvaluacion,
  fetchEvaluacionById
} from '../api/evaluacion';
import { fetchEmpleadosEvaluadores, fetchEmpleadosConRolEmpleado, fetchEmpleadoById } from '../api/empleado';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import html2pdf from 'html2pdf.js';
import '../css/Evaluacion.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import usuarioDefault from '../assets/usuario.png';
import evaluacionIcon from '../assets/reportes.png';
import logo from '../assets/RH-logo-text.png';

const Evaluacion = () => {
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [evaluadores, setEvaluadores] = useState([]);
  const [currentEvaluacion, setCurrentEvaluacion] = useState({
    Fecha: '',
    Hora: '',
    Descripcion: '',
    Calificacion: 0,
    Comentarios: '',
    Estado: 'Pendiente', // Valor por defecto
    EmpleadoID: '',
    EvaluadorID: ''
  });
  const [errors, setErrors] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteEvaluacionDescripcion, setDeleteEvaluacionDescripcion] = useState('');
  const [filtro, setFiltro] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedEvaluacion, setSelectedEvaluacion] = useState(null);
  const [usuarioLoggeado, setUsuarioLoggeado] = useState('');

  useEffect(() => {
    loadEvaluaciones();
    loadEmpleados();
    loadEvaluadores();

    // Obtener el usuario loggeado desde el localStorage
    const employee = JSON.parse(localStorage.getItem('employee'));
    if (employee) {
      const fullName = `${employee.NombrePila} ${employee.ApellidoPat}`;
      setUsuarioLoggeado(fullName);
    } else {
      setUsuarioLoggeado('Usuario no identificado'); // O algún valor por defecto
    }
  }, []);

  const formatFecha = (fecha) => {
    const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(fecha).toLocaleDateString('es-ES', opciones);
  };

  const loadEvaluaciones = async () => {
    const data = await fetchEvaluaciones();
    setEvaluaciones(data);
  };

  const loadEmpleados = async () => {
    const data = await fetchEmpleadosConRolEmpleado();
    setEmpleados(data);
  };

  const loadEvaluadores = async () => {
    const data = await fetchEmpleadosEvaluadores();
    setEvaluadores(data);
  };

  const resetForm = () => {
    setCurrentEvaluacion({
      Fecha: '',
      Hora: '',
      Descripcion: '',
      Calificacion: 0,
      Comentarios: '',
      Estado: 'Pendiente', // Valor por defecto
      EmpleadoID: '',
      EvaluadorID: ''
    });
    setErrors({});
  };

  const handleCreate = async () => {
    const {
      Fecha,
      Hora,
      Descripcion,
      Calificacion,
      Comentarios,
      Estado,
      EmpleadoID,
      EvaluadorID
    } = currentEvaluacion;
    const newErrors = {};
    if (!Fecha) newErrors.Fecha = 'Este campo es requerido.';
    if (!Hora) newErrors.Hora = 'Este campo es requerido.';
    if (!Descripcion) newErrors.Descripcion = 'Este campo es requerido.';
    if (Calificacion < 0) newErrors.Calificacion = 'La calificación no puede ser menor a 0.';
    if (!Estado) newErrors.Estado = 'Este campo es requerido.';
    if (!EmpleadoID) newErrors.EmpleadoID = 'Este campo es requerido.';
    if (!EvaluadorID) newErrors.EvaluadorID = 'Este campo es requerido.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    await createEvaluacion(currentEvaluacion);
    resetForm();
    setIsModalOpen(false);
    toast.success('Evaluación creada correctamente.');
    loadEvaluaciones();
  };

  const handleUpdate = async () => {
    const {
      Fecha,
      Hora,
      Descripcion,
      Calificacion,
      Comentarios,
      Estado,
      EmpleadoID,
      EvaluadorID
    } = currentEvaluacion;
    const newErrors = {};
    if (!Fecha) newErrors.Fecha = 'Este campo es requerido.';
    if (!Hora) newErrors.Hora = 'Este campo es requerido.';
    if (!Descripcion) newErrors.Descripcion = 'Este campo es requerido.';
    if (Calificacion < 0) newErrors.Calificacion = 'La calificación no puede ser menor a 0.';
    if (!Estado) newErrors.Estado = 'Este campo es requerido.';
    if (!EmpleadoID) newErrors.EmpleadoID = 'Este campo es requerido.';
    if (!EvaluadorID) newErrors.EvaluadorID = 'Este campo es requerido.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    await updateEvaluacion(currentId, currentEvaluacion);
    resetForm();
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Evaluación actualizada correctamente.');
    loadEvaluaciones();
  };

  const handleEdit = (evaluacion) => {
    setCurrentEvaluacion(evaluacion);
    setCurrentId(evaluacion.EvaluacionID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (evaluacion) => {
    setDeleteEvaluacionDescripcion(evaluacion.Descripcion);
    setCurrentId(evaluacion.EvaluacionID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteEvaluacion(currentId);
    toast.success('Evaluación eliminada correctamente.');
    setIsDeleteModalOpen(false);
    loadEvaluaciones();
  };

  const handleOpenModal = () => {
    resetForm();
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

  const handleDetails = async (evaluacion) => {
    const data = await fetchEvaluacionById(evaluacion.EvaluacionID);
    setSelectedEvaluacion(data);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedEvaluacion(null);
  };

  const handleFilterChange = (e) => {
    setFiltro(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const getEmpleadoNameById = (empleadoId) => {
    const empleado = empleados.find((emp) => emp.EmpleadoID === empleadoId) || {};
    return `${empleado.NombrePila || 'Desconocido'} ${empleado.ApellidoPat || ''}`.trim();
  };

  const filteredEvaluaciones = evaluaciones.filter((evaluacion) => {
    const empleado = empleados.find(emp => emp.EmpleadoID === evaluacion.EmpleadoID) || {};
    const evaluador = evaluadores.find(emp => emp.EmpleadoID === evaluacion.EvaluadorID) || {};
    const empleadoFullName = `${empleado.NombrePila || ''} ${empleado.ApellidoPat || ''}`.trim().toLowerCase();
    const evaluadorFullName = `${evaluador.NombrePila || ''} ${evaluador.ApellidoPat || ''}`.trim().toLowerCase();

    return (
      evaluacion.Fecha.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evaluacion.Hora.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evaluacion.Descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evaluacion.Calificacion.toString().includes(searchTerm.toLowerCase()) ||
      evaluacion.Comentarios.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evaluacion.Estado.toLowerCase().includes(searchTerm.toLowerCase()) ||
      empleadoFullName.includes(searchTerm.toLowerCase()) ||
      evaluadorFullName.includes(searchTerm.toLowerCase()) ||
      evaluacion.EvaluacionID.toString().includes(searchTerm.toLowerCase())
    );
  }).sort((a, b) => {
    if (filtro === 'calificacion') {
      return b.Calificacion - a.Calificacion;
    } else if (filtro === 'fecha') {
      return new Date(b.Fecha) - new Date(a.Fecha);
    } else if (filtro === 'hora') {
      return a.Hora.localeCompare(b.Hora);
    } else if (filtro === 'descripcion') {
      return a.Descripcion.localeCompare(b.Descripcion);
    } else if (filtro === 'comentarios') {
      return a.Comentarios.localeCompare(b.Comentarios);
    } else if (filtro === 'estado') {
      return a.Estado.localeCompare(b.Estado);
    } else if (filtro === 'empleado') {
      const fullNameA = `${empleado.NombrePila || ''} ${empleado.ApellidoPat || ''}`.trim().toLowerCase();
      const fullNameB = `${empleado.NombrePila || ''} ${empleado.ApellidoPat || ''}`.trim().toLowerCase();
      return fullNameA.localeCompare(fullNameB);
    } else if (filtro === 'evaluador') {
      const fullNameA = `${evaluador.NombrePila || ''} ${evaluador.ApellidoPat || ''}`.trim().toLowerCase();
      const fullNameB = `${evaluador.NombrePila || ''} ${evaluador.ApellidoPat || ''}`.trim().toLowerCase();
      return fullNameA.localeCompare(fullNameB);
    } else if (filtro === 'id') {
      return a.EvaluacionID - b.EvaluacionID;
    } else {
      return 0;
    }
  });

  const generatePDF = async (evaluacion) => {
    const empleado = await fetchEmpleadoById(evaluacion.EmpleadoID);
    const evaluador = await fetchEmpleadoById(evaluacion.EvaluadorID);
    
    const element = document.createElement('div');
    element.innerHTML = `
      <div class="pdf-content">
        <div class="header">
          <img src="${logo}" alt="Logo">
          <div class="header-text">
            <h1><center>Sistema de Gestión de Recursos Humanos</center></h1>
            <p><center>Carretera Libre Tijuana-Tecate Km. 10, Fracc. El Refugio, C.P. 22253</center></p>
            <br>
            <br>
            <p class="fecha">Tijuana, Baja California, a ${formatFecha(evaluacion.Fecha)}</p>
          </div>
        </div>
        <br>
        <br>
        <br>
        <h2>Evaluación</h2>
        <br>
        <br>
        <br>
        <p><strong>Evaluacion no. ${evaluacion.EvaluacionID}</strong></p>
        <p><strong>Fecha de la evaluacion:</strong> ${formatFecha(evaluacion.Fecha)}</p>
        <p><strong>Hora de la evaluacion:</strong> ${evaluacion.Hora}</p>
        <p><strong>Descripción:</strong></p>
        <p>${evaluacion.Descripcion}</p>
        <p><strong>Empleado Evaluado:</strong> ${empleado.NombrePila} ${empleado.ApellidoPat} ${empleado.ApellidoMat}</p>
        <p><strong>Estado:</strong> ${evaluacion.Estado}</p>
        <p><strong>Calificación obtenida:</strong> ${evaluacion.Calificacion}</p>
        <p><strong>Evaluador:</strong> ${evaluador.NombrePila} ${evaluador.ApellidoPat} ${evaluador.ApellidoMat}</p>
        <p><strong>Comentarios:</strong></p>
        <p>${evaluacion.Comentarios}</p>
      </div>
    `;

    html2pdf()
      .from(element)
      .set({
        margin: 1,
        filename: 'evaluacion.pdf',
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait' }
      })
      .save();
  };

  return (
    <div className="evaluacion-container">
      <ToastContainer />
      <h1>Evaluaciones</h1>
      <div className="filter-container">
        <div className="left">
          <label htmlFor="filter">Filtrar por:</label>
          <select id="filter" onChange={handleFilterChange} value={filtro}>
            <option value="">Seleccionar filtro</option>
            <option value="id">ID</option>
            <option value="descripcion">Descripción</option>
            <option value="fecha">Fecha</option>
            <option value="hora">Hora</option>
            <option value="empleado">Empleado</option>
            <option value="evaluador">Evaluador</option>
            <option value="estado">Estado</option>
            <option value="calificacion">Calificación</option>
          </select>
        </div>
        <div className="right">
          <button className="nuevo-btn" onClick={handleOpenModal}>+ Nuevo</button>
        </div>
      </div>

      <table className="evaluacion-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Descripción</th>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Empleado evaluado</th>
            <th>Evaluador</th>
            <th>Estado</th>
            <th>Calificación</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredEvaluaciones.map((evaluacion) => {
            const estadoClass = evaluacion.Estado === 'Pendiente'
              ? 'estado-pendiente'
              : evaluacion.Estado === 'Completada'
                ? 'estado-completada'
                : '';
            const empleado = empleados.find(emp => emp.EmpleadoID === evaluacion.EmpleadoID);
            const evaluador = evaluadores.find(emp => emp.EmpleadoID === evaluacion.EvaluadorID);
            return (
              <tr key={evaluacion.EvaluacionID} onClick={() => handleDetails(evaluacion)}>
                <td className="center"><strong>{evaluacion.EvaluacionID}</strong></td>
                <td className="center">{evaluacion.Descripcion}</td>
                <td className="center">{evaluacion.Fecha}</td>
                <td className="center">{evaluacion.Hora}</td>
                <td className="center">
                  <div className="empleado-info2">
                    {empleado && empleado.Foto ? (
                      <img src={empleado.Foto} alt="Foto del empleado" className="empleado-foto2" />
                    ) : (
                      <img src={usuarioDefault} alt="Foto del empleado" className="empleado-foto2" />
                    )}
                    {empleado ? `${empleado.NombrePila} ${empleado.ApellidoPat}` : ''}
                  </div>
                </td>
                <td className="center">
                  <div className="empleado-info2">
                    {evaluador && evaluador.Foto ? (
                      <img src={evaluador.Foto} alt="Foto del empleado" className="empleado-foto2" />
                    ) : (
                      <img src={usuarioDefault} alt="Foto del empleado" className="empleado-foto2" />
                    )}
                    {evaluador ? `${evaluador.NombrePila} ${evaluador.ApellidoPat}` : ''}
                  </div>
                </td>
                <td className="center">
                  <span className={`estado-text ${estadoClass}`}>{evaluacion.Estado}</span>
                </td>
                <td className="center">{evaluacion.Calificacion}</td>
                <td className="actions-cell">
                  <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(evaluacion); }}>
                    <img src={lapiz} alt="Editar" />
                  </button>
                  <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(evaluacion); }}>
                    <img src={basura} alt="Eliminar" />
                  </button>
                  {evaluacion.Estado === 'Completada' && (
                    <button className="pdf-btn" onClick={(e) => { e.stopPropagation(); generatePDF(evaluacion); }}>
                      <img src={evaluacionIcon} alt="Evaluacion" /> Generar PDF
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Evaluación' : 'Agregar Evaluación'}</h2>
        <label>Descripción</label>
        <input
          type="text"
          placeholder="Descripción"
          value={currentEvaluacion.Descripcion}
          onChange={(e) => setCurrentEvaluacion({ ...currentEvaluacion, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        <label>Fecha</label>
        <input
          type="date"
          value={currentEvaluacion.Fecha}
          min={new Date().toISOString().split('T')[0]}
          onChange={(e) => setCurrentEvaluacion({ ...currentEvaluacion, Fecha: e.target.value })}
        />
        {errors.Fecha && <div className="error-message">{errors.Fecha}</div>}
        <label>Hora</label>
        <input
          type="time"
          value={currentEvaluacion.Hora}
          onChange={(e) => setCurrentEvaluacion({ ...currentEvaluacion, Hora: e.target.value })}
        />
        {errors.Hora && <div className="error-message">{errors.Hora}</div>}
        <label>Empleado</label>
        <select
          value={currentEvaluacion.EmpleadoID}
          onChange={(e) => setCurrentEvaluacion({ ...currentEvaluacion, EmpleadoID: e.target.value })}
        >
          <option value="">Seleccionar Empleado</option>
          {empleados.map((empleado) => (
            <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>
              {`${empleado.NombrePila} ${empleado.ApellidoPat}`}
            </option>
          ))}
        </select>
        {errors.EmpleadoID && <div className="error-message">{errors.EmpleadoID}</div>}
        <label>Evaluador</label>
        <select
          value={currentEvaluacion.EvaluadorID}
          onChange={(e) => setCurrentEvaluacion({ ...currentEvaluacion, EvaluadorID: e.target.value })}
        >
          <option value="">Seleccionar Evaluador</option>
          {evaluadores.map((evaluador) => (
            <option key={evaluador.EmpleadoID} value={evaluador.EmpleadoID}>
              {`${evaluador.NombrePila} ${evaluador.ApellidoPat}`}
            </option>
          ))}
        </select>
        {errors.EvaluadorID && <div className="error-message">{errors.EvaluadorID}</div>}
        <label>Estado</label>
        {isEditing ? (
          <select
            onChange={(e) => setCurrentEvaluacion({ ...currentEvaluacion, Estado: e.target.value })}
            value={currentEvaluacion.Estado}
          >
            <option value="">Seleccionar estado</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Completada">Completada</option>
          </select>
        ) : (
          <input
            type="text"
            value="Pendiente"
            readOnly
          />
        )}
        {errors.Estado && <div className="error-message">{errors.Estado}</div>}
        <label>Calificación</label>
        <input
          type="number"
          value={currentEvaluacion.Calificacion}
          min="0"
          max={isEditing ? "10" : ""}
          readOnly={!isEditing}
          onChange={(e) => setCurrentEvaluacion({ ...currentEvaluacion, Calificacion: e.target.value })}
        />
        {errors.Calificacion && <div className="error-message">{errors.Calificacion}</div>}
        <label>Comentarios</label>
        <input
          type="text"
          placeholder="Comentarios"
          value={currentEvaluacion.Comentarios}
          onChange={(e) => setCurrentEvaluacion({ ...currentEvaluacion, Comentarios: e.target.value })}
        />
        {errors.Comentarios && <div className="error-message">{errors.Comentarios}</div>}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Eliminar Evaluación</h2>
        <p>¿Estás seguro que deseas eliminar la evaluación: "<strong>{deleteEvaluacionDescripcion}</strong>"?</p>
        <div className="modal-buttons">
          <button className="register-btn" onClick={confirmDelete}>Eliminar</button>
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailsModalOpen} onClose={handleCloseDetailsModal}>
        <h2>Detalles de la Evaluación</h2>
        {selectedEvaluacion && (
          <div>
            <p><strong>ID:</strong> {selectedEvaluacion.EvaluacionID}</p>
            <p><strong>Descripción:</strong> {selectedEvaluacion.Descripcion}</p>
            <p><strong>Fecha:</strong> {selectedEvaluacion.Fecha}</p>
            <p><strong>Hora:</strong> {selectedEvaluacion.Hora}</p>
            <p><strong>Empleado:</strong> {getEmpleadoNameById(selectedEvaluacion.EmpleadoID)}</p>
            <p><strong>Evaluador:</strong> {getEmpleadoNameById(selectedEvaluacion.EvaluadorID)}</p>
            <p><strong>Estado:</strong> {selectedEvaluacion.Estado}</p>
            <p><strong>Calificación:</strong> {selectedEvaluacion.Calificacion}</p>
            <p><strong>Comentarios:</strong> {selectedEvaluacion.Comentarios}</p>
          </div>
        )}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDetailsModal}>Cerrar</button>
        </div>
      </Modal>
    </div>
  );
};

export default Evaluacion;
