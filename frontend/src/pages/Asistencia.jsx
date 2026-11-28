import React, { useEffect, useState } from 'react';
import { fetchAsistencias, createAsistencia, updateAsistencia, deleteAsistencia, generarAsistenciaQR } from '../api/Asistencias';
import { fetchEmpleados } from '../api/empleado';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import { startOfWeek, endOfWeek, format, parseISO } from 'date-fns';
import 'react-toastify/dist/ReactToastify.css';
import '../css/AsistenciasPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';

const AsistenciasPage = () => {
  const [asistencias, setAsistencias] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [currentAsistencia, setCurrentAsistencia] = useState({
    Fecha: '',
    HoraLlegada: '',
    HoraSalida: '',
    Estado: '',
    Empleado: ''
  });
  const [errors, setErrors] = useState({
    Fecha: '',
    HoraLlegada: '',
    HoraSalida: '',
    Estado: '',
    Empleado: ''
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteAsistenciaName, setDeleteAsistenciaName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedAsistencia, setSelectedAsistencia] = useState(null);
  const [expandedWeekIndex, setExpandedWeekIndex] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);

  useEffect(() => {
    loadAsistencias();
    loadEmpleados();
  }, []);

  const loadAsistencias = async () => {
    const data = await fetchAsistencias();
    const sortedData = data.sort((a, b) => new Date(b.Fecha) - new Date(a.Fecha));
    setAsistencias(sortedData);
  };

  const loadEmpleados = async () => {
    const data = await fetchEmpleados();
    setEmpleados(data);
  };

  const handleCreate = async () => {
    const { Fecha, HoraLlegada, HoraSalida, Estado, Empleado } = currentAsistencia;
    if (!Fecha || !HoraLlegada || !HoraSalida || !Estado || !Empleado) {
      setErrors({
        Fecha: !Fecha ? "Este campo es requerido." : '',
        HoraLlegada: !HoraLlegada ? "Este campo es requerido." : '',
        HoraSalida: !HoraSalida ? "Este campo es requerido." : '',
        Estado: !Estado ? "Este campo es requerido." : '',
        Empleado: !Empleado ? "Este campo es requerido." : '',
      });
      return;
    }

    await createAsistencia(currentAsistencia);
    setCurrentAsistencia({
      Fecha: '',
      HoraLlegada: '',
      HoraSalida: '',
      Estado: '',
      Empleado: ''
    });
    setErrors({
      Fecha: '',
      HoraLlegada: '',
      HoraSalida: '',
      Estado: '',
      Empleado: ''
    });
    setIsModalOpen(false);
    toast.success('Asistencia creada correctamente.');
    loadAsistencias();
  };

  const handleUpdate = async () => {
    const { Fecha, HoraLlegada, HoraSalida, Estado, Empleado } = currentAsistencia;
    if (!Fecha || !HoraLlegada || !HoraSalida || !Estado || !Empleado) {
      setErrors({
        Fecha: !Fecha ? "Este campo es requerido." : '',
        HoraLlegada: !HoraLlegada ? "Este campo es requerido." : '',
        HoraSalida: !HoraSalida ? "Este campo es requerido." : '',
        Estado: !Estado ? "Este campo es requerido." : '',
        Empleado: !Empleado ? "Este campo es requerido." : '',
      });
      return;
    }

    await updateAsistencia(currentId, currentAsistencia);
    setCurrentAsistencia({
      Fecha: '',
      HoraLlegada: '',
      HoraSalida: '',
      Estado: '',
      Empleado: ''
    });
    setErrors({
      Fecha: '',
      HoraLlegada: '',
      HoraSalida: '',
      Estado: '',
      Empleado: ''
    });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Asistencia actualizada correctamente.');
    loadAsistencias();
  };

  const handleEdit = (asistencia) => {
    setCurrentAsistencia({
      Fecha: asistencia.Fecha,
      HoraLlegada: asistencia.HoraLlegada,
      HoraSalida: asistencia.HoraSalida,
      Estado: asistencia.Estado,
      Empleado: asistencia.Empleado 
    });
    setCurrentId(asistencia.AsistenciaID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (asistencia) => {
    setDeleteAsistenciaName(asistencia.Fecha);
    setCurrentId(asistencia.AsistenciaID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteAsistencia(currentId);
    toast.success('Asistencia eliminada correctamente.');
    setIsDeleteModalOpen(false);
    loadAsistencias();
    // Reiniciar el índice expandido si el índice actual ya no es válido
    setExpandedWeekIndex(null);
  };

  const handleCloseModal = () => {
    setCurrentAsistencia({
      Fecha: '',
      HoraLlegada: '',
      HoraSalida: '',
      Estado: '',
      Empleado: ''
    });
    setErrors({
      Fecha: '',
      HoraLlegada: '',
      HoraSalida: '',
      Estado: '',
      Empleado: ''
    });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleRowClick = (asistencia) => {
    setSelectedAsistencia(asistencia);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedAsistencia(null);
  };

  const handleToggleWeek = (index) => {
    setExpandedWeekIndex(prevIndex => prevIndex === index ? null : index);
  };

  const handleGenerateQR = async (tipo) => {
    setQrLoading(true);
    try {
      const data = await generarAsistenciaQR(tipo, 5);
      setQrData(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setQrLoading(false);
    }
  };

  const groupAsistenciasByWeek = (asistencias) => {
    const weeks = {};
    asistencias.forEach((asistencia) => {
      const asistenciaDate = parseISO(asistencia.Fecha);
      const startOfWeekDate = startOfWeek(asistenciaDate, { weekStartsOn: 1 });
      const endOfWeekDate = endOfWeek(startOfWeekDate, { weekStartsOn: 1 });
      const weekLabel = `Semana ${format(startOfWeekDate, 'yyyy/MM/dd')} - ${format(endOfWeekDate, 'yyyy/MM/dd')}`;

      if (!weeks[weekLabel]) {
        weeks[weekLabel] = [];
      }
      weeks[weekLabel].push(asistencia);
    });
    return weeks;
  };

  const weeksGroupedAsistencias = groupAsistenciasByWeek(asistencias);

  // Ordenar las semanas por fecha de inicio para que las más antiguas aparezcan primero
  const sortedWeekLabels = Object.keys(weeksGroupedAsistencias).sort((a, b) => {
    const dateA = new Date(a.split(' ')[1]); // Convertir el inicio de semana a fecha
    const dateB = new Date(b.split(' ')[1]); // Convertir el inicio de semana a fecha
    return dateA - dateB;
  });

  return (
    <div className="asistencia-container">
      <ToastContainer />
      <div className="asistencia-header">
        <h1>Asistencias</h1>
        <div className="qr-actions">
          <button className="qr-generate-btn entry" onClick={() => handleGenerateQR('entrada')} disabled={qrLoading}>
            {qrLoading ? 'Generando...' : 'QR de entrada'}
          </button>
          <button className="qr-generate-btn exit" onClick={() => handleGenerateQR('salida')} disabled={qrLoading}>
            {qrLoading ? 'Generando...' : 'QR de salida'}
          </button>
        </div>
      </div>
      <div className="weeks-container">
        {sortedWeekLabels.map((weekLabel, index) => (
          <button
            key={index}
            onClick={() => handleToggleWeek(index)}
            className={`week-button ${expandedWeekIndex === index ? 'active' : ''}`}
          >
            {expandedWeekIndex === index ? `${weekLabel}` : `Semana ${index + 1}`}
          </button>
        ))}
      </div>
      {expandedWeekIndex !== null && (
        <table className="area-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha</th>
              <th>Hora Llegada</th>
              <th>Hora Salida</th>
              <th>Estado</th>
              <th>Empleado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(weeksGroupedAsistencias[sortedWeekLabels[expandedWeekIndex]] || []).map((asistencia) => (
              <tr key={asistencia.AsistenciaID} onClick={() => handleRowClick(asistencia)}>
                <td className='center'>{asistencia.AsistenciaID}</td>
                <td>{asistencia.Fecha}</td>
                <td>{asistencia.HoraLlegada}</td>
                <td>{asistencia.HoraSalida}</td>
                <td>{asistencia.Estado}</td>
                <td>{empleados.find(empleado => empleado.EmpleadoID === asistencia.Empleado)?.NombrePila}</td>
                <td className="actions-cell">
                  <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(asistencia); }}><img src={lapiz} alt="Editar" /></button>
                  <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(asistencia); }}><img src={basura} alt="Eliminar" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Asistencia' : 'Agregar Asistencia'}</h2>
        <label>Fecha</label>
        <input
          type="date"
          value={currentAsistencia.Fecha}
          onChange={(e) => setCurrentAsistencia({ ...currentAsistencia, Fecha: e.target.value })}
        />
        {errors.Fecha && <div className="error-message">{errors.Fecha}</div>}
        <label>Hora Llegada</label>
        <input
          type="time"
          value={currentAsistencia.HoraLlegada}
          onChange={(e) => setCurrentAsistencia({ ...currentAsistencia, HoraLlegada: e.target.value })}
        />
        {errors.HoraLlegada && <div className="error-message">{errors.HoraLlegada}</div>}
        <label>Hora Salida</label>
        <input
          type="time"
          value={currentAsistencia.HoraSalida}
          onChange={(e) => setCurrentAsistencia({ ...currentAsistencia, HoraSalida: e.target.value })}
        />
        {errors.HoraSalida && <div className="error-message">{errors.HoraSalida}</div>}
        <label>Estado</label>
        <select
          value={currentAsistencia.Estado}
          onChange={(e) => setCurrentAsistencia({ ...currentAsistencia, Estado: e.target.value })}
        >
          <option value="">Selecciona un estado</option>
          <option value="Presente">Presente</option>
          <option value="Ausente">Ausente</option>
          <option value="Tarde">Tarde</option>
        </select>
        {errors.Estado && <div className="error-message">{errors.Estado}</div>}
        <label>Empleado</label>
        <select
          value={currentAsistencia.Empleado}
          onChange={(e) => setCurrentAsistencia({ ...currentAsistencia, Empleado: e.target.value })}
        >
          <option value="">Selecciona un empleado</option>
          {empleados.map(empleado => (
            <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>
              {empleado.NombrePila}
            </option>
          ))}
        </select>
        {errors.Empleado && <div className="error-message">{errors.Empleado}</div>}
        <button onClick={isEditing ? handleUpdate : handleCreate}>
          {isEditing ? 'Actualizar' : 'Crear'}
        </button>
      </Modal>

      {isDeleteModalOpen && (
        <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
          <h2>Confirmar Eliminación</h2>
          <p>¿Estás seguro de que deseas eliminar la asistencia del día {deleteAsistenciaName}?</p>
          <button onClick={confirmDelete}>Eliminar</button>
          <button onClick={handleCloseDeleteModal}>Cancelar</button>
        </Modal>
      )}

      {isDetailModalOpen && selectedAsistencia && (
        <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
          <h2>Detalles de la Asistencia</h2>
          <p><strong>ID:</strong> {selectedAsistencia.AsistenciaID}</p>
          <p><strong>Fecha:</strong> {selectedAsistencia.Fecha}</p>
          <p><strong>Hora Llegada:</strong> {selectedAsistencia.HoraLlegada}</p>
          <p><strong>Hora Salida:</strong> {selectedAsistencia.HoraSalida}</p>
          <p><strong>Estado:</strong> {selectedAsistencia.Estado}</p>
          <p><strong>Empleado:</strong> {empleados.find(empleado => empleado.EmpleadoID === selectedAsistencia.Empleado)?.NombrePila}</p>
          <button onClick={handleCloseDetailModal}>Cerrar</button>
        </Modal>
      )}

      {qrData && (
        <Modal isOpen={Boolean(qrData)} onClose={() => setQrData(null)}>
          <h2>QR de {qrData.accion === 'salida' ? 'salida' : 'entrada'}</h2>
          <p className="qr-help-text">Muestra este código para registrar la {qrData.accion === 'salida' ? 'salida' : 'entrada'} del empleado.</p>
          <img className="attendance-qr-image" src={qrData.qr_image} alt="Código QR para registrar asistencia" />
          <p className="qr-expiration">Válido hasta: {new Date(qrData.expira_en).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</p>
          <button onClick={() => setQrData(null)}>Cerrar</button>
        </Modal>
      )}
    </div>
  );
};

export default AsistenciasPage;
