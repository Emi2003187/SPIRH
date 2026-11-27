import React, { useEffect, useState } from 'react';
import { fetchHorarios, createHorario, updateHorario, deleteHorario } from '../api/horario';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import detail from '../assets/detail.png';
import '../css/HorarioPage.css';

const HorarioPage = () => {
  const [horarios, setHorarios] = useState([]);
  const [currentHorario, setCurrentHorario] = useState({
    Dias: '',
    HoraEntrada: '',
    HoraSalida: '',
  });
  const [errors, setErrors] = useState({ Dias: '', HoraEntrada: '', HoraSalida: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteHorarioName, setDeleteHorarioName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedHorario, setSelectedHorario] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadHorarios();
  }, []);

  const loadHorarios = async () => {
    try {
      const data = await fetchHorarios();
      setHorarios(data);
    } catch (error) {
      console.error('Error fetching horarios:', error);
    }
  };

  const handleCreate = async () => {
    const { Dias, HoraEntrada, HoraSalida } = currentHorario;
    if (!Dias || !HoraEntrada || !HoraSalida) {
      setErrors({
        Dias: !Dias ? "Este campo es requerido." : '',
        HoraEntrada: !HoraEntrada ? "Este campo es requerido." : '',
        HoraSalida: !HoraSalida ? "Este campo es requerido." : '',
      });
      return;
    }

    await createHorario(currentHorario);
    setCurrentHorario({ Dias: '', HoraEntrada: '', HoraSalida: '' });
    setErrors({ Dias: '', HoraEntrada: '', HoraSalida: '' });
    setIsModalOpen(false);
    toast.success('Horario creado correctamente.');
    loadHorarios();
  };

  const handleUpdate = async () => {
    const { Dias, HoraEntrada, HoraSalida } = currentHorario;
    if (!Dias || !HoraEntrada || !HoraSalida) {
      setErrors({
        Dias: !Dias ? "Este campo es requerido." : '',
        HoraEntrada: !HoraEntrada ? "Este campo es requerido." : '',
        HoraSalida: !HoraSalida ? "Este campo es requerido." : '',
      });
      return;
    }

    await updateHorario(currentId, currentHorario);
    setCurrentHorario({ Dias: '', HoraEntrada: '', HoraSalida: '' });
    setErrors({ Dias: '', HoraEntrada: '', HoraSalida: '' });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Horario actualizado correctamente.');
    loadHorarios();
  };

  const handleEdit = (horario) => {
    setCurrentHorario({
      Dias: horario.Dias,
      HoraEntrada: horario.HoraEntrada || '',
      HoraSalida: horario.HoraSalida || '',
    });
    setCurrentId(horario.HorarioID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (horario) => {
    setDeleteHorarioName(`${horario.Dias}`);
    setCurrentId(horario.HorarioID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteHorario(currentId);
    toast.success('Horario eliminado correctamente.');
    setIsDeleteModalOpen(false);
    loadHorarios();
  };

  const handleCloseModal = () => {
    setCurrentHorario({ Dias: '', HoraEntrada: '', HoraSalida: '' });
    setErrors({ Dias: '', HoraEntrada: '', HoraSalida: '' });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleRowClick = (horario) => {
    setSelectedHorario(horario);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedHorario(null);
  };

  const openDetailModal = (horario) => {
    setSelectedHorario(horario);
    setIsDetailModalOpen(true);
  };

  // Filtrar los horarios basados en el término de búsqueda
  const filteredHorarios = horarios.filter((horario) =>
    horario.Dias.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="horario-container">
      <ToastContainer />
      <h1>Horarios</h1>
      <div className="search-filter">
        <input
          type="text"
          placeholder="Buscar horario..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo</button>
      </div>
      <table className="horario-table">
        <thead>
          <tr>
            <th className="center">ID</th>
            <th className="center">Días</th>
            <th className="center">Hora Entrada</th>
            <th className="center">Hora Salida</th>
            <th className="center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredHorarios.map((horario) => (
            <tr key={horario.HorarioID}>
              <td className="center">{horario.HorarioID}</td>
              <td className='center'>{horario.Dias}</td>
              <td className="center">{horario.HoraEntrada}</td>
              <td className="center">{horario.HoraSalida}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(horario); }}><img src={lapiz} alt="Editar" /></button>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(horario); }}><img src={basura} alt="Eliminar" /></button>
                <button className="detail-btn" onClick={(e) => { e.stopPropagation(); openDetailModal(horario); }}>
                  <img src={detail} alt="Detalle" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2 className='horarioC'>{isEditing ? 'Editar Horario' : 'Agregar Horario'}</h2>
        <label>Días</label>
        <input
          type="text"
          placeholder="Días"
          value={currentHorario.Dias}
          onChange={(e) => setCurrentHorario({ ...currentHorario, Dias: e.target.value })}
        />
        {errors.Dias && <div className="error-message">{errors.Dias}</div>}
        <label>Hora Entrada</label>
        <input
          type="time"
          placeholder="Hora Entrada"
          value={currentHorario.HoraEntrada}
          onChange={(e) => setCurrentHorario({ ...currentHorario, HoraEntrada: e.target.value })}
        />
        {errors.HoraEntrada && <div className="error-message">{errors.HoraEntrada}</div>}
        <label>Hora Salida</label>
        <input
          type="time"
          placeholder="Hora Salida"
          value={currentHorario.HoraSalida}
          onChange={(e) => setCurrentHorario({ ...currentHorario, HoraSalida: e.target.value })}
        />
        {errors.HoraSalida && <div className="error-message">{errors.HoraSalida}</div>}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro que deseas eliminar el horario: <strong>{deleteHorarioName}</strong>?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
          <button className="register-btn" onClick={confirmDelete}>Aceptar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
        {selectedHorario && (
          <>
            <h2>Detalles del Horario</h2>
            <p><strong>ID:</strong> {selectedHorario.HorarioID}</p>
            <p><strong>Días:</strong> {selectedHorario.Dias}</p>
            <p><strong>Hora Entrada:</strong> {selectedHorario.HoraEntrada}</p>
            <p><strong>Hora Salida:</strong> {selectedHorario.HoraSalida}</p>
            <div className="modal-buttons">
              <button className="register-btn" onClick={handleCloseDetailModal}>Cerrar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default HorarioPage;
