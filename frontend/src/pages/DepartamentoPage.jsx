import React, { useEffect, useState } from 'react';
import { fetchDepartamentos, createDepartamento, updateDepartamento, deleteDepartamento } from '../api/departamento';
import { fetchAreas } from '../api/area-trabajo';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/AreaPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';

const Departamento = () => {
  const [departamentos, setDepartamentos] = useState([]);
  const [areas, setAreas] = useState([]);
  const [currentDepartamento, setCurrentDepartamento] = useState({ Nombre: '', Descripcion: '', AreaTrabajo: '' });
  const [errors, setErrors] = useState({ Nombre: '', Descripcion: '', AreaTrabajo: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteDepartamentoName, setDeleteDepartamentoName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedDepartamento, setSelectedDepartamento] = useState(null);

  useEffect(() => {
    loadDepartamentos();
    loadAreas();
  }, []);

  const loadDepartamentos = async () => {
    const data = await fetchDepartamentos();
    setDepartamentos(data);
  };

  const loadAreas = async () => {
    const data = await fetchAreas();
    setAreas(data);
  };

  const handleCreate = async () => {
    const { Nombre, Descripcion, AreaTrabajo } = currentDepartamento;
    if (!Nombre || !Descripcion || !AreaTrabajo) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
        AreaTrabajo: !AreaTrabajo ? "Este campo es requerido." : '',
      });
      return;
    }

    await createDepartamento(currentDepartamento);
    setCurrentDepartamento({ Nombre: '', Descripcion: '', AreaTrabajo: '' });
    setErrors({ Nombre: '', Descripcion: '', AreaTrabajo: '' });
    setIsModalOpen(false);
    toast.success('Departamento creado correctamente.');
    loadDepartamentos();
  };

  const handleUpdate = async () => {
    const { Nombre, Descripcion, AreaTrabajo } = currentDepartamento;
    if (!Nombre || !Descripcion || !AreaTrabajo) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
        AreaTrabajo: !AreaTrabajo ? "Este campo es requerido." : '',
      });
      return;
    }

    await updateDepartamento(currentId, currentDepartamento);
    setCurrentDepartamento({ Nombre: '', Descripcion: '', AreaTrabajo: '' });
    setErrors({ Nombre: '', Descripcion: '', AreaTrabajo: '' });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Departamento actualizado correctamente.');
    loadDepartamentos();
  };

  const handleEdit = (departamento) => {
    setCurrentDepartamento({
      Nombre: departamento.Nombre,
      Descripcion: departamento.Descripcion,
      AreaTrabajo: departamento.AreaTrabajoID
    });
    setCurrentId(departamento.DepartamentoID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (departamento) => {
    setDeleteDepartamentoName(departamento.Nombre);
    setCurrentId(departamento.DepartamentoID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteDepartamento(currentId);
    toast.success('Departamento eliminado correctamente.');
    setIsDeleteModalOpen(false);
    loadDepartamentos();
  };

  const handleCloseModal = () => {
    setCurrentDepartamento({ Nombre: '', Descripcion: '', AreaTrabajo: '' });
    setErrors({ Nombre: '', Descripcion: '', AreaTrabajo: '' });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleRowClick = (departamento) => {
    setSelectedDepartamento(departamento);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedDepartamento(null);
  };

  return (
    <div className="area-container">
      <ToastContainer />
      <h1>Departamentos</h1>
      <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo</button>
      <table className="area-table">
        <thead>
          <tr>
            <th className="center">ID</th>
            <th className="center">Nombre</th>
            <th className="center">Descripción</th>
            <th className="center">Área de Trabajo</th>
            <th className="center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {departamentos.sort((a, b) => a.DepartamentoID - b.DepartamentoID).map((departamento) => (
            <tr key={departamento.DepartamentoID} onClick={() => handleRowClick(departamento)}>
              <td className="center">{departamento.DepartamentoID}</td>
              <td>{departamento.Nombre}</td>
              <td>{departamento.Descripcion}</td>
              <td>{areas.find(area => area.AreaTrabajoID === departamento.AreaTrabajo)?.Nombre}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(departamento); }}><img src={lapiz} alt="Editar" /></button>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(departamento); }}><img src={basura} alt="Eliminar" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Departamento' : 'Agregar Departamento'}</h2>
        <label>Nombre</label>
        <input
          type="text"
          placeholder="Nombre"
          value={currentDepartamento.Nombre}
          onChange={(e) => setCurrentDepartamento({ ...currentDepartamento, Nombre: e.target.value })}
        />
        {errors.Nombre && <div className="error-message">{errors.Nombre}</div>}
        <label>Descripción</label>
        <input
          type="text"
          placeholder="Descripción"
          value={currentDepartamento.Descripcion}
          onChange={(e) => setCurrentDepartamento({ ...currentDepartamento, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        <label>Área de Trabajo</label>
        <select
          value={currentDepartamento.AreaTrabajo}
          onChange={(e) => setCurrentDepartamento({ ...currentDepartamento, AreaTrabajo: e.target.value })}
        >
          <option value="">Selecciona un área de trabajo</option>
          {areas.map((area) => (
            <option key={area.AreaTrabajoID} value={area.AreaTrabajoID}>
              {area.AreaTrabajoID}: {area.Nombre}
            </option>
          ))}
        </select>
        {errors.AreaTrabajo && <div className="error-message">{errors.AreaTrabajo}</div>}

        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro que deseas eliminar el departamento: <strong>{deleteDepartamentoName}</strong>?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
          <button className="register-btn" onClick={confirmDelete}>Aceptar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
        {selectedDepartamento && (
          <>
            <h2>Detalles del Departamento</h2>
            <p><strong>ID:</strong> {selectedDepartamento.DepartamentoID}</p>
            <p><strong>Nombre:</strong> {selectedDepartamento.Nombre}</p>
            <p><strong>Descripción:</strong> {selectedDepartamento.Descripcion}</p>
            <p><strong>Área de Trabajo:</strong> {areas.find(area => area.AreaTrabajoID === selectedDepartamento.AreaTrabajo)?.Nombre}</p>
            <div className="modal-buttons">
              <button className="register-btn" onClick={handleCloseDetailModal}>Cerrar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Departamento;
