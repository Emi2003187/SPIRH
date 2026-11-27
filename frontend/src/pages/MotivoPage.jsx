import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import atras from '../assets/atras.png';
import { Link } from 'react-router-dom';
import '../css/motivos.css';
import { fetchMotivos, createMotivo, updateMotivo, deleteMotivo } from '../api/Motivo';

const Motivo = () => {
  const [motivos, setMotivos] = useState([]);
  const [currentMotivo, setCurrentMotivo] = useState({
    Descripcion: '',
    Ambito: ''
  });
  const [errors, setErrors] = useState({
    Descripcion: '',
    Ambito: ''
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteMotivoName, setDeleteMotivoName] = useState('');

  const ambitos = [
    'Asistencia', 
    'Desempeño', 
    'Capacitación', 
    'PreNomina', 
    'Beneficios', 
    'Proyectos', 
    'Permisos', 
    'General'
  ];

  useEffect(() => {
    loadMotivos();
  }, []);

  const loadMotivos = async () => {
    try {
      const data = await fetchMotivos();
      setMotivos(data);
    } catch (error) {
      console.error('Error fetching motivos:', error);
      toast.error('Error al cargar motivos');
    }
  };

  const handleCreate = async () => {
    const { Descripcion, Ambito } = currentMotivo;
    if (!Descripcion || !Ambito) {
      setErrors({
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
        Ambito: !Ambito ? "Este campo es requerido." : ''
      });
      return;
    }

    try {
      const newMotivo = await createMotivo(currentMotivo);
      setMotivos([...motivos, newMotivo]);
      toast.success('Motivo creado correctamente.');
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error creating motivo:', error);
      toast.error('Error al crear el motivo. Inténtalo de nuevo.');
    }
  };

  const handleUpdate = async () => {
    const { Descripcion, Ambito } = currentMotivo;
    if (!Descripcion || !Ambito) {
      setErrors({
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
        Ambito: !Ambito ? "Este campo es requerido." : ''
      });
      return;
    }

    try {
      const updatedMotivo = await updateMotivo(currentId, currentMotivo);
      setMotivos(motivos.map(motivo =>
        motivo.InformeMotivoID === updatedMotivo.InformeMotivoID ? updatedMotivo : motivo
      ));
      toast.success('Motivo actualizado correctamente.');
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error updating motivo:', error);
      toast.error('Error al actualizar el motivo. Inténtalo de nuevo.');
    }
  };

  const handleEdit = (motivo) => {
    setCurrentMotivo(motivo);
    setCurrentId(motivo.InformeMotivoID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (motivo) => {
    setDeleteMotivoName(motivo.Descripcion);
    setCurrentId(motivo.InformeMotivoID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteMotivo(currentId);
      setMotivos(motivos.filter(motivo => motivo.InformeMotivoID !== currentId));
      toast.success('Motivo eliminado correctamente.');
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Error deleting motivo:', error);
      toast.error('Error al eliminar el motivo. Inténtalo de nuevo.');
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const resetForm = () => {
    setCurrentMotivo({
      Descripcion: '',
      Ambito: ''
    });
    setErrors({
      Descripcion: '',
      Ambito: ''
    });
    setIsEditing(false);
  };

  return (
    <div className="motivo-container">
      <ToastContainer />
      <div className="header">
        <Link to="/informe" className="back-link">
          <img src={atras} alt="Back" className="back-icon" />
        </Link>
      
      </div>
      <h1 className='center'>Motivos</h1>
      <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo Motivo</button>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Descripción</th>
            <th>Ámbito</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {motivos.map((motivo) => (
            <tr key={motivo.InformeMotivoID}>
              <td className='center'>{motivo.InformeMotivoID}</td>
              <td>{motivo.Descripcion}</td>
              <td>{motivo.Ambito}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={() => handleEdit(motivo)}><img src={lapiz} alt="Editar" /></button>
                <button className="delete-btn" onClick={() => handleDelete(motivo)}><img src={basura} alt="Eliminar" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Motivo' : 'Crear Motivo'}</h2>
        <label>Descripción</label>
        <input
          type="text"
          value={currentMotivo.Descripcion}
          onChange={(e) => setCurrentMotivo({ ...currentMotivo, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        
        <label>Ámbito</label>
        <select
          value={currentMotivo.Ambito}
          onChange={(e) => setCurrentMotivo({ ...currentMotivo, Ambito: e.target.value })}
        >
          <option value="">Selecciona un ámbito</option>
          {ambitos.map(ambito => (
            <option key={ambito} value={ambito}>
              {ambito}
            </option>
          ))}
        </select>
        {errors.Ambito && <div className="error-message">{errors.Ambito}</div>}

        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Crear'}
          </button>
        </div>
      </Modal>

      {isDeleteModalOpen && (
        <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
          <h2>Confirmar Eliminación</h2>
          <p>¿Estás seguro de que deseas eliminar el motivo {deleteMotivoName}?</p>
          <div className="modal-buttons">
            <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
            <button className="register-btn" onClick={confirmDelete}>Eliminar</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Motivo;
