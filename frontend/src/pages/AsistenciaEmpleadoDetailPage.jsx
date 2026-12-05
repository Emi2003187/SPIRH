import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { deleteAsistencia, fetchAsistencias, updateAsistencia } from '../api/Asistencias';
import { fetchEmpleadoById } from '../api/empleado';
import { fetchHorarios } from '../api/horario';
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
};

const getEmployeeName = (empleado) => (
  [empleado?.NombrePila, empleado?.ApellidoPat, empleado?.ApellidoMat]
    .filter(Boolean)
    .join(' ')
    .trim() || `Empleado ${empleado?.EmpleadoID || ''}`
);

const formatDate = (date) => (date
  ? new Date(`${date}T00:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
  : 'Sin fecha');

const formatTime = (time) => (time ? String(time).slice(0, 5) : 'Pendiente');

const normalize = (value) => String(value || '').toLocaleLowerCase('es-MX').trim();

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

const AsistenciaEmpleadoDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [empleado, setEmpleado] = useState(null);
  const [horario, setHorario] = useState(null);
  const [asistencias, setAsistencias] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentAsistencia, setCurrentAsistencia] = useState(emptyAsistencia);
  const [currentId, setCurrentId] = useState(null);
  const [deleteName, setDeleteName] = useState('');
  const [errors, setErrors] = useState({});

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [empleadoData, asistenciasData, horariosData] = await Promise.all([
        fetchEmpleadoById(id),
        fetchAsistencias(id),
        fetchHorarios(),
      ]);
      setEmpleado(empleadoData);
      setAsistencias([...asistenciasData].sort(sortByRecent));
      setHorario(horariosData.find((item) => Number(item.HorarioID) === Number(empleadoData.Horario)) || null);
    } catch (error) {
      console.error('Error cargando el detalle de asistencias:', error);
      toast.error('No se pudo cargar el detalle del usuario.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openEdit = (asistencia) => {
    setCurrentAsistencia({
      Fecha: asistencia.Fecha || '',
      HoraLlegada: asistencia.HoraLlegada ? String(asistencia.HoraLlegada).slice(0, 5) : '',
      HoraSalida: asistencia.HoraSalida ? String(asistencia.HoraSalida).slice(0, 5) : '',
      Estado: asistencia.Estado || '',
    });
    setCurrentId(asistencia.AsistenciaID);
    setErrors({});
    setIsEditModalOpen(true);
  };

  const openDelete = (asistencia) => {
    setCurrentId(asistencia.AsistenciaID);
    setDeleteName(formatDate(asistencia.Fecha));
    setIsDeleteModalOpen(true);
  };

  const updateField = (field, value) => {
    setCurrentAsistencia((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: '' }));
  };

  const saveEdit = async () => {
    const nextErrors = {};
    ['Fecha', 'HoraLlegada', 'Estado'].forEach((field) => {
      if (!currentAsistencia[field]) nextErrors[field] = 'Este campo es requerido.';
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    try {
      await updateAsistencia(currentId, { ...currentAsistencia, HoraSalida: currentAsistencia.HoraSalida || null, Empleado: id });
      toast.success('Asistencia actualizada correctamente.');
      setIsEditModalOpen(false);
      await loadData();
    } catch (error) {
      console.error('Error actualizando asistencia:', error);
      toast.error('No se pudo actualizar la asistencia.');
    }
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

  if (isLoading) {
    return <main className="asistencia-container"><div className="attendance-feedback">Cargando detalle del usuario...</div></main>;
  }

  if (!empleado) {
    return <main className="asistencia-container"><div className="attendance-feedback">No se encontró el usuario.</div></main>;
  }

  return (
    <main className="asistencia-container attendance-employee-detail-page">
      <ToastContainer position="top-right" />
      <header className="asistencia-header attendance-detail-page-header">
        <div>
          <button className="attendance-back-button" onClick={() => navigate('/asistencias')}>← Volver a usuarios</button>
          <p className="attendance-eyebrow">Detalle de asistencias</p>
          <h1>{getEmployeeName(empleado)}</h1>
          <p className="attendance-subtitle">Consulta las entradas, salidas e información de horario de este usuario.</p>
        </div>
        <div className="attendance-header-actions">
          <button className="qr-generate-btn entry" onClick={() => navigate('/asistencias/qr/entrada')}>QR de entrada</button>
          <button className="qr-generate-btn exit" onClick={() => navigate('/asistencias/qr/salida')}>QR de salida</button>
        </div>
      </header>

      <section className="employee-detail-identity">
        <img src={getPhotoUrl(empleado.Foto)} alt={`Foto de ${getEmployeeName(empleado)}`} />
        <div>
          <strong>{getEmployeeName(empleado)}</strong>
          <span>ID de empleado: {empleado.EmpleadoID}</span>
        </div>
        <span className="employee-detail-count">{asistencias.length} registro{asistencias.length === 1 ? '' : 's'}</span>
      </section>

      <section className="employee-schedule-section">
        <div className="employee-detail-section-heading">
          <div>
            <p className="attendance-eyebrow">Jornada asignada</p>
            <h2>Horario del usuario</h2>
          </div>
        </div>
        {horario ? (
          <table className="employee-schedule-table">
            <thead><tr><th>Días</th><th>Hora de entrada</th><th>Hora de salida</th></tr></thead>
            <tbody><tr><td>{horario.Dias}</td><td>{formatTime(horario.HoraEntrada)}</td><td>{formatTime(horario.HoraSalida)}</td></tr></tbody>
          </table>
        ) : <p className="attendance-history-empty">Este usuario no tiene un horario asignado.</p>}
      </section>

      <section className="employee-history-section">
        <div className="employee-detail-section-heading">
          <div>
            <p className="attendance-eyebrow">Consulta</p>
            <h2>Historial de entradas y salidas</h2>
          </div>
          <span>Más recientes primero</span>
        </div>
        {asistencias.length === 0 ? (
          <p className="attendance-history-empty">Este usuario todavía no tiene asistencias registradas.</p>
        ) : (
          <div className="attendance-history-table-wrap">
            <table className="attendance-history-table employee-detail-history-table">
              <thead><tr><th>Fecha</th><th>Entrada</th><th>Salida</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                {asistencias.map((asistencia) => (
                  <tr key={asistencia.AsistenciaID}>
                    <td>{formatDate(asistencia.Fecha)}</td>
                    <td>{formatTime(asistencia.HoraLlegada)}</td>
                    <td>{formatTime(asistencia.HoraSalida)}</td>
                    <td><span className={`attendance-status-badge ${normalize(asistencia.Estado).replaceAll(' ', '-')}`}>{asistencia.Estado}</span></td>
                    <td className="attendance-record-actions">
                      <button className="edit-btn" onClick={() => openEdit(asistencia)} aria-label={`Editar asistencia del ${formatDate(asistencia.Fecha)}`}><img src={lapiz} alt="" /></button>
                      <button className="delete-btn" onClick={() => openDelete(asistencia)} aria-label={`Eliminar asistencia del ${formatDate(asistencia.Fecha)}`}><img src={basura} alt="" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)}>
        <h2>Editar asistencia</h2>
        <label htmlFor="detail-asistencia-fecha">Fecha</label>
        <input id="detail-asistencia-fecha" type="date" value={currentAsistencia.Fecha} onChange={(event) => updateField('Fecha', event.target.value)} />
        {errors.Fecha && <div className="error-message">{errors.Fecha}</div>}
        <label htmlFor="detail-asistencia-entrada">Hora de entrada</label>
        <input id="detail-asistencia-entrada" type="time" value={currentAsistencia.HoraLlegada} onChange={(event) => updateField('HoraLlegada', event.target.value)} />
        {errors.HoraLlegada && <div className="error-message">{errors.HoraLlegada}</div>}
        <label htmlFor="detail-asistencia-salida">Hora de salida</label>
        <input id="detail-asistencia-salida" type="time" value={currentAsistencia.HoraSalida} onChange={(event) => updateField('HoraSalida', event.target.value)} />
        <label htmlFor="detail-asistencia-estado">Estado</label>
        <select id="detail-asistencia-estado" value={currentAsistencia.Estado} onChange={(event) => updateField('Estado', event.target.value)}>
          <option value="">Selecciona un estado</option>
          <option value="Presente">Presente</option>
          <option value="Ausente">Ausente</option>
          <option value="Tarde">Tarde</option>
          <option value="Justificado">Justificado</option>
          <option value="Vacaciones">Vacaciones</option>
        </select>
        {errors.Estado && <div className="error-message">{errors.Estado}</div>}
        <div className="modal-buttons"><button className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>Cancelar</button><button className="register-btn" onClick={saveEdit}>Actualizar</button></div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)}>
        <h2>Confirmar eliminación</h2>
        <p>¿Deseas eliminar la asistencia del {deleteName}?</p>
        <div className="modal-buttons"><button className="cancel-btn" onClick={() => setIsDeleteModalOpen(false)}>Cancelar</button><button className="delete-confirm-btn" onClick={confirmDelete}>Eliminar</button></div>
      </Modal>
    </main>
  );
};

export default AsistenciaEmpleadoDetailPage;
