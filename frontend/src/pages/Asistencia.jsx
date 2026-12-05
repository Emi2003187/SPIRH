import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { createAsistencia, deleteAsistencia, fetchAsistencias, updateAsistencia } from '../api/Asistencias';
import { fetchEmpleados } from '../api/empleado';
import { SERVER_URL } from '../../../env';
import Modal from '../components/Modal';
import usuario from '../assets/usuario.png';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import 'react-toastify/dist/ReactToastify.css';
import '../css/AsistenciasPage.css';

const emptyAsistencia = {
  Fecha: '',
  HoraLlegada: '',
  HoraSalida: '',
  Estado: '',
  Empleado: '',
};

const normalize = (value) => String(value || '').toLocaleLowerCase('es-MX').trim();

const getEmployeeName = (empleado) => (
  [empleado?.NombrePila, empleado?.ApellidoPat, empleado?.ApellidoMat]
    .filter(Boolean)
    .join(' ')
    .trim() || `Empleado ${empleado?.EmpleadoID || ''}`
);

const getLocalDate = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

const formatDate = (date) => {
  if (!date) return 'Sin fecha';
  return new Date(`${date}T00:00:00`).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (time) => (time ? String(time).slice(0, 5) : 'Pendiente');

const getPhotoUrl = (foto) => {
  if (!foto) return usuario;
  if (/^https?:\/\//i.test(foto)) {
    return foto.replace(/^https?:\/\/localhost:8000/i, SERVER_URL);
  }
  return `${SERVER_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const sortByRecent = (first, second) => {
  const firstKey = `${first.Fecha || ''} ${first.HoraLlegada || ''}`;
  const secondKey = `${second.Fecha || ''} ${second.HoraLlegada || ''}`;
  return secondKey.localeCompare(firstKey);
};

const AsistenciasPage = () => {
  const navigate = useNavigate();
  const [asistencias, setAsistencias] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [expandedEmpleadoId, setExpandedEmpleadoId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentAsistencia, setCurrentAsistencia] = useState(emptyAsistencia);
  const [errors, setErrors] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteAsistenciaName, setDeleteAsistenciaName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [asistenciasData, empleadosData] = await Promise.all([
        fetchAsistencias(),
        fetchEmpleados(),
      ]);
      setAsistencias([...asistenciasData].sort(sortByRecent));
      setEmpleados(empleadosData);
    } catch (error) {
      console.error('Error cargando el panel de asistencias:', error);
      toast.error('No se pudieron cargar las asistencias.');
    } finally {
      setIsLoading(false);
    }
  };

  const recordsForEmployee = (empleadoId) => asistencias
    .filter((asistencia) => Number(asistencia.Empleado) === Number(empleadoId))
    .sort(sortByRecent);

  const latestRecordForEmployee = (empleadoId) => recordsForEmployee(empleadoId)[0];

  const filteredEmployees = empleados.filter((empleado) => {
    const term = normalize(searchTerm);
    const name = normalize(getEmployeeName(empleado));
    const id = String(empleado.EmpleadoID || '');
    const matchesSearch = !term || name.includes(term) || id.includes(term);
    const latest = latestRecordForEmployee(empleado.EmpleadoID);
    const matchesStatus = statusFilter === 'Todos' || latest?.Estado === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const today = getLocalDate();
  const todayRecords = asistencias.filter((asistencia) => asistencia.Fecha === today);
  const presentToday = todayRecords.filter((asistencia) => ['Presente', 'Tarde'].includes(asistencia.Estado)).length;
  const pendingExit = todayRecords.filter((asistencia) => !asistencia.HoraSalida).length;

  const resetForm = () => {
    setCurrentAsistencia({ ...emptyAsistencia });
    setErrors({});
    setCurrentId(null);
    setIsEditing(false);
  };

  const validateForm = () => {
    const nextErrors = {};
    ['Fecha', 'HoraLlegada', 'Estado', 'Empleado'].forEach((field) => {
      if (!currentAsistencia[field]) nextErrors[field] = 'Este campo es requerido.';
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const payload = {
      ...currentAsistencia,
      HoraSalida: currentAsistencia.HoraSalida || null,
    };

    try {
      if (isEditing) {
        await updateAsistencia(currentId, payload);
        toast.success('Asistencia actualizada correctamente.');
      } else {
        await createAsistencia(payload);
        toast.success('Asistencia creada correctamente.');
      }
      setIsModalOpen(false);
      resetForm();
      await loadData();
    } catch (error) {
      console.error('Error guardando asistencia:', error);
      toast.error('No se pudo guardar la asistencia.');
    }
  };

  const handleEdit = (asistencia) => {
    setCurrentAsistencia({
      Fecha: asistencia.Fecha || '',
      HoraLlegada: asistencia.HoraLlegada ? String(asistencia.HoraLlegada).slice(0, 5) : '',
      HoraSalida: asistencia.HoraSalida ? String(asistencia.HoraSalida).slice(0, 5) : '',
      Estado: asistencia.Estado || '',
      Empleado: asistencia.Empleado || '',
    });
    setCurrentId(asistencia.AsistenciaID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (asistencia) => {
    setDeleteAsistenciaName(formatDate(asistencia.Fecha));
    setCurrentId(asistencia.AsistenciaID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteAsistencia(currentId);
      toast.success('Asistencia eliminada correctamente.');
      setIsDeleteModalOpen(false);
      await loadData();
    } catch (error) {
      console.error('Error eliminando asistencia:', error);
      toast.error('No se pudo eliminar la asistencia.');
    }
  };

  const closeForm = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const updateField = (field, value) => {
    setCurrentAsistencia((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: '' }));
  };

  return (
    <main className="asistencia-container attendance-dashboard">
      <ToastContainer position="top-right" />

      <header className="asistencia-header attendance-dashboard-header">
        <div>
          <p className="attendance-eyebrow">Control de personal</p>
          <h1>Asistencias</h1>
          <p className="attendance-subtitle">Registra entradas, salidas y consulta el historial de cada usuario.</p>
        </div>
        <div className="qr-actions attendance-header-actions">
          <button className="qr-generate-btn entry" onClick={() => navigate('/asistencias/qr/entrada')}>
            <span className="attendance-button-kicker">01</span>
            QR de entrada
          </button>
          <button className="qr-generate-btn exit" onClick={() => navigate('/asistencias/qr/salida')}>
            <span className="attendance-button-kicker">02</span>
            QR de salida
          </button>
          <button
            className="attendance-secondary-button"
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
          >
            Registro manual
          </button>
        </div>
      </header>

      <section className="attendance-summary" aria-label="Resumen de asistencias">
        <div className="attendance-summary-card">
          <span className="attendance-summary-label">Usuarios</span>
          <strong>{empleados.length}</strong>
          <small>Personal registrado</small>
        </div>
        <div className="attendance-summary-card attendance-summary-card-highlight">
          <span className="attendance-summary-label">Presentes hoy</span>
          <strong>{presentToday}</strong>
          <small>Entradas registradas</small>
        </div>
        <div className="attendance-summary-card">
          <span className="attendance-summary-label">Salidas pendientes</span>
          <strong>{pendingExit}</strong>
          <small>Requieren registro de salida</small>
        </div>
        <div className="attendance-summary-card">
          <span className="attendance-summary-label">Registros</span>
          <strong>{asistencias.length}</strong>
          <small>Historial disponible</small>
        </div>
      </section>

      <section className="attendance-panel">
        <div className="attendance-toolbar">
          <div className="attendance-search-field">
            <label htmlFor="attendance-search">Buscar usuario</label>
            <input
              id="attendance-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Nombre, apellido o ID..."
            />
          </div>
          <div className="attendance-filter-field">
            <label htmlFor="attendance-status">Estado</label>
            <select id="attendance-status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="Todos">Todos</option>
              <option value="Presente">Presente</option>
              <option value="Tarde">Tarde</option>
              <option value="Ausente">Ausente</option>
              <option value="Justificado">Justificado</option>
              <option value="Vacaciones">Vacaciones</option>
            </select>
          </div>
          {(searchTerm || statusFilter !== 'Todos') && (
            <button className="attendance-clear-button" onClick={() => { setSearchTerm(''); setStatusFilter('Todos'); }}>
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="attendance-list-heading">
          <div>
            <h2>Usuarios</h2>
            <p>Selecciona una persona para consultar sus registros.</p>
          </div>
          <span className="attendance-results-count">{filteredEmployees.length} resultado{filteredEmployees.length === 1 ? '' : 's'}</span>
        </div>

        {isLoading ? (
          <div className="attendance-feedback">Cargando usuarios y asistencias...</div>
        ) : filteredEmployees.length === 0 ? (
          <div className="attendance-feedback attendance-empty-state">
            <strong>No encontramos usuarios</strong>
            <span>Prueba con otro nombre, apellido, ID o estado.</span>
          </div>
        ) : (
          <div className="employee-attendance-list">
            {filteredEmployees.map((empleado) => {
              const records = recordsForEmployee(empleado.EmpleadoID);
              const latest = records[0];
              const isExpanded = expandedEmpleadoId === empleado.EmpleadoID;
              return (
                <article className={`employee-attendance-card ${isExpanded ? 'is-expanded' : ''}`} key={empleado.EmpleadoID}>
                  <button
                    className="employee-attendance-summary"
                    onClick={() => setExpandedEmpleadoId(isExpanded ? null : empleado.EmpleadoID)}
                    aria-expanded={isExpanded}
                  >
                    <span className="employee-identity">
                      <img src={getPhotoUrl(empleado.Foto)} alt={`Foto de ${getEmployeeName(empleado)}`} />
                      <span>
                        <strong>{getEmployeeName(empleado)}</strong>
                        <small>ID de empleado: {empleado.EmpleadoID}</small>
                      </span>
                    </span>
                    <span className="employee-last-attendance">
                      <small>Último registro</small>
                      <strong>{latest ? formatDate(latest.Fecha) : 'Sin registro'}</strong>
                    </span>
                    <span className={`attendance-status-badge ${normalize(latest?.Estado || 'sin registro').replaceAll(' ', '-')}`}>
                      {latest?.Estado || 'Sin registro'}
                    </span>
                    <span className="employee-chevron" aria-hidden="true">{isExpanded ? '−' : '+'}</span>
                  </button>

                  {isExpanded && (
                    <div className="employee-attendance-details">
                      <div className="attendance-detail-header">
                        <div>
                          <p className="attendance-eyebrow">Detalle de usuario</p>
                          <h3>{getEmployeeName(empleado)}</h3>
                        </div>
                        <span>{records.length} registro{records.length === 1 ? '' : 's'} encontrados</span>
                      </div>

                      {latest && (
                        <div className="attendance-detail-grid">
                          <div className="attendance-detail-stat">
                            <span>Entrada</span>
                            <strong>{formatTime(latest.HoraLlegada)}</strong>
                            <small>{formatDate(latest.Fecha)}</small>
                          </div>
                          <div className="attendance-detail-stat">
                            <span>Salida</span>
                            <strong>{formatTime(latest.HoraSalida)}</strong>
                            <small>{latest.HoraSalida ? 'Salida registrada' : 'Pendiente de registrar'}</small>
                          </div>
                          <div className="attendance-detail-stat">
                            <span>Estado</span>
                            <strong>{latest.Estado || 'Sin estado'}</strong>
                            <small>Última jornada</small>
                          </div>
                        </div>
                      )}

                      <div className="attendance-history">
                        <div className="attendance-history-heading">
                          <h4>Historial de asistencias</h4>
                          <span>Más recientes primero</span>
                        </div>
                        {records.length === 0 ? (
                          <p className="attendance-history-empty">Este usuario todavía no tiene asistencias registradas.</p>
                        ) : (
                          <div className="attendance-history-table-wrap">
                            <table className="attendance-history-table">
                              <thead>
                                <tr>
                                  <th>Fecha</th>
                                  <th>Entrada</th>
                                  <th>Salida</th>
                                  <th>Estado</th>
                                  <th>Acciones</th>
                                </tr>
                              </thead>
                              <tbody>
                                {records.map((asistencia) => (
                                  <tr key={asistencia.AsistenciaID}>
                                    <td>{formatDate(asistencia.Fecha)}</td>
                                    <td>{formatTime(asistencia.HoraLlegada)}</td>
                                    <td>{formatTime(asistencia.HoraSalida)}</td>
                                    <td><span className={`attendance-status-badge ${normalize(asistencia.Estado).replaceAll(' ', '-')}`}>{asistencia.Estado}</span></td>
                                    <td className="attendance-record-actions">
                                      <button className="edit-btn" onClick={() => handleEdit(asistencia)} aria-label={`Editar asistencia del ${formatDate(asistencia.Fecha)}`}>
                                        <img src={lapiz} alt="" />
                                      </button>
                                      <button className="delete-btn" onClick={() => handleDelete(asistencia)} aria-label={`Eliminar asistencia del ${formatDate(asistencia.Fecha)}`}>
                                        <img src={basura} alt="" />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <Modal isOpen={isModalOpen} onClose={closeForm}>
        <h2>{isEditing ? 'Editar asistencia' : 'Registro manual'}</h2>
        <label htmlFor="asistencia-fecha">Fecha</label>
        <input id="asistencia-fecha" type="date" value={currentAsistencia.Fecha} onChange={(event) => updateField('Fecha', event.target.value)} />
        {errors.Fecha && <div className="error-message">{errors.Fecha}</div>}
        <label htmlFor="asistencia-entrada">Hora de entrada</label>
        <input id="asistencia-entrada" type="time" value={currentAsistencia.HoraLlegada} onChange={(event) => updateField('HoraLlegada', event.target.value)} />
        {errors.HoraLlegada && <div className="error-message">{errors.HoraLlegada}</div>}
        <label htmlFor="asistencia-salida">Hora de salida</label>
        <input id="asistencia-salida" type="time" value={currentAsistencia.HoraSalida} onChange={(event) => updateField('HoraSalida', event.target.value)} />
        <label htmlFor="asistencia-estado">Estado</label>
        <select id="asistencia-estado" value={currentAsistencia.Estado} onChange={(event) => updateField('Estado', event.target.value)}>
          <option value="">Selecciona un estado</option>
          <option value="Presente">Presente</option>
          <option value="Ausente">Ausente</option>
          <option value="Tarde">Tarde</option>
          <option value="Justificado">Justificado</option>
          <option value="Vacaciones">Vacaciones</option>
        </select>
        {errors.Estado && <div className="error-message">{errors.Estado}</div>}
        <label htmlFor="asistencia-empleado">Empleado</label>
        <select id="asistencia-empleado" value={currentAsistencia.Empleado} onChange={(event) => updateField('Empleado', event.target.value)}>
          <option value="">Selecciona un empleado</option>
          {empleados.map((empleado) => <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>{getEmployeeName(empleado)}</option>)}
        </select>
        {errors.Empleado && <div className="error-message">{errors.Empleado}</div>}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={closeForm}>Cancelar</button>
          <button className="register-btn" onClick={handleSave}>{isEditing ? 'Actualizar' : 'Guardar'}</button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)}>
        <h2>Confirmar eliminación</h2>
        <p>¿Deseas eliminar la asistencia del {deleteAsistenciaName}?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={() => setIsDeleteModalOpen(false)}>Cancelar</button>
          <button className="delete-confirm-btn" onClick={confirmDelete}>Eliminar</button>
        </div>
      </Modal>
    </main>
  );
};

export default AsistenciasPage;
