import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchEvaluaciones,
  createEvaluacion,
  updateEvaluacion,
  deleteEvaluacion,
} from '../api/evaluacion';
import { fetchEmpleados, fetchEmpleadoById } from '../api/empleado';
import { SERVER_URL } from '../../../env';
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
  const navigate = useNavigate();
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

  useEffect(() => {
    loadEvaluaciones();
    loadEmpleados();
    loadEvaluadores();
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
    const data = await fetchEmpleados();
    setEmpleados(data);
  };

  const loadEvaluadores = async () => {
    const data = await fetchEmpleados();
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
      const empleadoA = empleados.find((item) => item.EmpleadoID === a.EmpleadoID) || {};
      const empleadoB = empleados.find((item) => item.EmpleadoID === b.EmpleadoID) || {};
      const fullNameA = `${empleadoA.NombrePila || ''} ${empleadoA.ApellidoPat || ''}`.trim().toLowerCase();
      const fullNameB = `${empleadoB.NombrePila || ''} ${empleadoB.ApellidoPat || ''}`.trim().toLowerCase();
      return fullNameA.localeCompare(fullNameB);
    } else if (filtro === 'evaluador') {
      const evaluadorA = evaluadores.find((item) => item.EmpleadoID === a.EvaluadorID) || {};
      const evaluadorB = evaluadores.find((item) => item.EmpleadoID === b.EvaluadorID) || {};
      const fullNameA = `${evaluadorA.NombrePila || ''} ${evaluadorA.ApellidoPat || ''}`.trim().toLowerCase();
      const fullNameB = `${evaluadorB.NombrePila || ''} ${evaluadorB.ApellidoPat || ''}`.trim().toLowerCase();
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
    const empleadoNombre = `${empleado?.NombrePila || ''} ${empleado?.ApellidoPat || ''} ${empleado?.ApellidoMat || ''}`.trim();
    const evaluadorNombre = `${evaluador?.NombrePila || ''} ${evaluador?.ApellidoPat || ''} ${evaluador?.ApellidoMat || ''}`.trim();
    const escapeHtml = (value) => String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

    const element = document.createElement('div');
    element.innerHTML = `
      <div class="pdf-constancia">
        <div class="constancia-frame">
          <header class="constancia-header">
            <img src="${logo}" alt="SPI RH">
            <div class="constancia-institution">
              <div class="constancia-kicker">SISTEMA DE GESTIÓN DE RECURSOS HUMANOS</div>
              <div class="constancia-address">Carretera Libre Tijuana-Tecate Km. 10, Fracc. El Refugio, C.P. 22253</div>
            </div>
          </header>

          <div class="constancia-rule"></div>
          <div class="constancia-place">Tijuana, Baja California, a ${escapeHtml(formatFecha(evaluacion.Fecha))}</div>

          <section class="constancia-heading">
            <div class="constancia-eyebrow">DOCUMENTO INSTITUCIONAL</div>
            <h1>CONSTANCIA</h1>
            <div class="constancia-heading-line"></div>
            <h2>DE EVALUACIÓN DE DESEMPEÑO</h2>
          </section>

          <p class="constancia-intro">Por medio de la presente se hace constar que</p>
          <div class="constancia-person">${escapeHtml(empleadoNombre || 'La persona colaboradora')}</div>
          <p class="constancia-body">participó en el proceso de evaluación de desempeño correspondiente, demostrando el cumplimiento del seguimiento administrativo establecido por la organización.</p>

          <section class="constancia-result">
            <div class="constancia-result-label">RESULTADO OBTENIDO</div>
            <div class="constancia-score">${escapeHtml(Number(evaluacion.Calificacion || 0).toFixed(2))}<span>/ 10</span></div>
            <div class="constancia-status">${escapeHtml(evaluacion.Estado || 'Completada')}</div>
          </section>

          <section class="constancia-details">
            <div><span>Fecha de evaluación</span><strong>${escapeHtml(formatFecha(evaluacion.Fecha))}</strong></div>
            <div><span>Horario</span><strong>${escapeHtml(evaluacion.Hora)}</strong></div>
            <div><span>Evaluador</span><strong>${escapeHtml(evaluadorNombre || 'Responsable de evaluación')}</strong></div>
          </section>

          <section class="constancia-observations">
            <div class="constancia-section-label">OBSERVACIONES</div>
            <p>${escapeHtml(evaluacion.Comentarios || 'Sin observaciones adicionales.')}</p>
          </section>

          <p class="constancia-closing">Se expide la presente constancia para los fines administrativos correspondientes.</p>

          <section class="constancia-signatures">
            <div class="constancia-signature">
              <div class="constancia-signature-line"></div>
              <strong>${escapeHtml(evaluadorNombre || 'Evaluador')}</strong>
              <span>Responsable de evaluación</span>
            </div>
            <div class="constancia-signature">
              <div class="constancia-signature-line"></div>
              <strong>Recursos Humanos</strong>
              <span>Sistema de Gestión de Recursos Humanos</span>
            </div>
          </section>

          <footer class="constancia-footer">SPI RH · Gestión de personas y desarrollo organizacional</footer>
        </div>
      </div>
    `;

    html2pdf()
      .from(element)
      .set({
        margin: 1,
        filename: 'evaluacion.pdf',
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'pt', format: 'a4', orientation: 'portrait' }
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
              <tr key={evaluacion.EvaluacionID} onClick={() => navigate(`/evaluacion/${evaluacion.EvaluacionID}`)}>
                <td className="center"><strong>{evaluacion.EvaluacionID}</strong></td>
                <td className="center">{evaluacion.Descripcion}</td>
                <td className="center">{evaluacion.Fecha}</td>
                <td className="center">{evaluacion.Hora}</td>
                <td className="center">
                  <div className="empleado-info2">
                    {empleado && empleado.Foto ? (
                      <img src={empleado.Foto.startsWith('http') ? empleado.Foto.replace('http://localhost:8000', SERVER_URL) : `${SERVER_URL}${empleado.Foto.startsWith('/') ? '' : '/'}${empleado.Foto}`} alt="Foto del empleado" className="empleado-foto2" />
                    ) : (
                      <img src={usuarioDefault} alt="Foto del empleado" className="empleado-foto2" />
                    )}
                    {empleado ? `${empleado.NombrePila} ${empleado.ApellidoPat}` : ''}
                  </div>
                </td>
                <td className="center">
                  <div className="empleado-info2">
                    {evaluador && evaluador.Foto ? (
                      <img src={evaluador.Foto.startsWith('http') ? evaluador.Foto.replace('http://localhost:8000', SERVER_URL) : `${SERVER_URL}${evaluador.Foto.startsWith('/') ? '' : '/'}${evaluador.Foto}`} alt="Foto del empleado" className="empleado-foto2" />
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
                  <div className="actions-buttons">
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
                  </div>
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

    </div>
  );
};

export default Evaluacion;
