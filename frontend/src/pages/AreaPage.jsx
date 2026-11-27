import React, { useEffect, useState } from 'react';
import { fetchAreas, createArea, updateArea, deleteArea } from '../api/area-trabajo';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/AreaPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';

const Area = () => {
  const [areas, setAreas] = useState([]);
  const [currentArea, setCurrentArea] = useState({ Nombre: '', Descripcion: '' });
  const [errors, setErrors] = useState({ Nombre: '', Descripcion: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteAreaName, setDeleteAreaName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState(null);

  useEffect(() => {
    loadAreas();
  }, []);

  const loadAreas = async () => {
    const data = await fetchAreas();
    setAreas(data);
  };

  const handleCreate = async () => {
    const { Nombre, Descripcion } = currentArea;
    if (!Nombre || !Descripcion) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
      });
      return;
    }

    await createArea(currentArea);
    setCurrentArea({ Nombre: '', Descripcion: '' });
    setErrors({ Nombre: '', Descripcion: '' });
    setIsModalOpen(false);
    toast.success('Área de trabajo creada correctamente.');
    loadAreas();
  };

  const handleUpdate = async () => {
    const { Nombre, Descripcion } = currentArea;
    if (!Nombre || !Descripcion) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
      });
      return;
    }

    await updateArea(currentId, currentArea);
    setCurrentArea({ Nombre: '', Descripcion: '' });
    setErrors({ Nombre: '', Descripcion: '' });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Área de trabajo actualizada correctamente.');
    loadAreas();
  };

  const handleEdit = (area) => {
    setCurrentArea(area);
    setCurrentId(area.AreaTrabajoID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (area) => {
    setDeleteAreaName(area.Nombre);
    setCurrentId(area.AreaTrabajoID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteArea(currentId);
    toast.success('Área de trabajo eliminada correctamente.');
    setIsDeleteModalOpen(false);
    loadAreas();
  };

  const handleCloseModal = () => {
    setCurrentArea({ Nombre: '', Descripcion: '' });
    setErrors({ Nombre: '', Descripcion: '' });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleRowClick = (area) => {
    setSelectedArea(area);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedArea(null);
  };

  return (
    <div className="area-container">
      <ToastContainer />
      <h1>Áreas de Trabajo</h1>
      <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo</button>
      <table className="area-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {areas.sort((a, b) => a.AreaTrabajoID - b.AreaTrabajoID).map((area) => (
            <tr key={area.AreaTrabajoID} onClick={() => handleRowClick(area)}>
              <td className='center'>{area.AreaTrabajoID}</td>
              <td>{area.Nombre}</td>
              <td>{area.Descripcion}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(area); }}><img src = {lapiz}/></button>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(area); }}><img src ={basura}/></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2 className='areaC'>{isEditing ? 'Editar Área de Trabajo' : 'Agregar Área de Trabajo'}</h2>
        <label>Nombre</label>
        <input
          type="text"
          placeholder="Nombre"
          value={currentArea.Nombre}
          onChange={(e) => setCurrentArea({ ...currentArea, Nombre: e.target.value })}
        />
        {errors.Nombre && <div className="error-message">{errors.Nombre}</div>}
        <label>Descripción</label>
        <input
          type="text"
          placeholder="Descripción"
          value={currentArea.Descripcion}
          onChange={(e) => setCurrentArea({ ...currentArea, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro que deseas eliminar el área de trabajo: <strong>{deleteAreaName}</strong>?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
          <button className="register-btn" onClick={confirmDelete}>Aceptar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
        {selectedArea && (
          <>
            <h2>Detalles del Área de Trabajo</h2>
            <p><strong>ID:</strong> {selectedArea.AreaTrabajoID}</p>
            <p><strong>Nombre:</strong> {selectedArea.Nombre}</p>
            <p><strong>Descripción:</strong> {selectedArea.Descripcion}</p>
            <div className="modal-buttons">
              <button className="register-btn" onClick={handleCloseDetailModal}>Cerrar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Area;
