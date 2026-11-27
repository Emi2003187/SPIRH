import React, { useEffect, useState } from 'react';
import { fetchPuestos, createPuesto, updatePuesto, deletePuesto } from '../api/puesto';
import { fetchDepartamentos } from '../api/departamento';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/puestoPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import detail from '../assets/detail.png'; // Asegúrate de importar la imagen de detalle

const Puesto = () => {
  const [puestos, setPuestos] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [currentPuesto, setCurrentPuesto] = useState({ Nombre: '', Salario: '', Descripcion: '', Departamento: '' });
  const [errors, setErrors] = useState({ Nombre: '', Salario: '', Descripcion: '', Departamento: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePuestoName, setDeletePuestoName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedPuesto, setSelectedPuesto] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPuestos();
    loadDepartamentos();
  }, []);

  const loadPuestos = async () => {
    const data = await fetchPuestos();
    setPuestos(data);
  };

  const loadDepartamentos = async () => {
    const data = await fetchDepartamentos();
    setDepartamentos(data);
  };

  const handleCreate = async () => {
    const { Nombre, Salario, Descripcion, Departamento } = currentPuesto;
    if (!Nombre || !Salario || !Descripcion || !Departamento) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Salario: !Salario ? "Este campo es requerido." : '',
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
        Departamento: !Departamento ? "Este campo es requerido." : '',
      });
      return;
    }

    await createPuesto(currentPuesto);
    setCurrentPuesto({ Nombre: '', Salario: '', Descripcion: '', Departamento: '' });
    setErrors({ Nombre: '', Salario: '', Descripcion: '', Departamento: '' });
    setIsModalOpen(false);
    toast.success('Puesto creado correctamente.');
    loadPuestos();
  };

  const handleUpdate = async () => {
    const { Nombre, Salario, Descripcion, Departamento } = currentPuesto;
    if (!Nombre || !Salario || !Descripcion || !Departamento) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Salario: !Salario ? "Este campo es requerido." : '',
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
        Departamento: !Departamento ? "Este campo es requerido." : '',
      });
      return;
    }

    await updatePuesto(currentId, currentPuesto);
    setCurrentPuesto({ Nombre: '', Salario: '', Descripcion: '', Departamento: '' });
    setErrors({ Nombre: '', Salario: '', Descripcion: '', Departamento: '' });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Puesto actualizado correctamente.');
    loadPuestos();
  };

  const handleEdit = (puesto) => {
    setCurrentPuesto(puesto);
    setCurrentId(puesto.PuestoID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (puesto) => {
    setDeletePuestoName(puesto.Nombre);
    setCurrentId(puesto.PuestoID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deletePuesto(currentId);
    toast.success('Puesto eliminado correctamente.');
    setIsDeleteModalOpen(false);
    loadPuestos();
  };

  const handleCloseModal = () => {
    setCurrentPuesto({ Nombre: '', Salario: '', Descripcion: '', Departamento: '' });
    setErrors({ Nombre: '', Salario: '', Descripcion: '', Departamento: '' });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleRowClick = (puesto) => {
    setSelectedPuesto(puesto);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedPuesto(null);
  };

  const openDetailModal = (puesto) => {
    setSelectedPuesto(puesto);
    setIsDetailModalOpen(true);
  };

  // Filtrar los puestos basados en el término de búsqueda
  const filteredPuestos = puestos.filter((puesto) =>
    puesto.Nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="puesto-container">
      <ToastContainer />
      <h1>Puestos</h1>
      <div className="search-filter">
        <input
          type="text"
          placeholder="Buscar puesto..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo</button>
      </div>
      <table className="puesto-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Salario</th>
            <th>Descripción</th>
            <th>Departamento</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredPuestos.sort((a, b) => a.PuestoID - b.PuestoID).map((puesto) => (
            <tr key={puesto.PuestoID}>
              <td className='center'>{puesto.PuestoID}</td>
              <td>{puesto.Nombre}</td>
              <td>{puesto.Salario}</td>
              <td>{puesto.Descripcion}</td>
              <td>{departamentos.find(d => d.DepartamentoID === puesto.Departamento)?.Nombre}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(puesto); }}><img src={lapiz} alt="Editar" /></button>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(puesto); }}><img src={basura} alt="Eliminar" /></button>
                <button className="detail-btn" onClick={(e) => { e.stopPropagation(); openDetailModal(puesto); }}>
                  <img src={detail} alt="Detalle" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2 className='puestoC'>{isEditing ? 'Editar Puesto' : 'Agregar Puesto'}</h2>
        <label>Nombre</label>
        <input
          type="text"
          placeholder="Nombre"
          value={currentPuesto.Nombre}
          onChange={(e) => setCurrentPuesto({ ...currentPuesto, Nombre: e.target.value })}
        />
        {errors.Nombre && <div className="error-message">{errors.Nombre}</div>}
        <label>Salario</label>
        <input
          type="number"
          placeholder="Salario"
          value={currentPuesto.Salario}
          onChange={(e) => setCurrentPuesto({ ...currentPuesto, Salario: e.target.value })}
        />
        {errors.Salario && <div className="error-message">{errors.Salario}</div>}
        <label>Descripción</label>
        <input
          type="text"
          placeholder="Descripción"
          value={currentPuesto.Descripcion}
          onChange={(e) => setCurrentPuesto({ ...currentPuesto, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        <label>Departamento</label>
        <select
          value={currentPuesto.Departamento}
          onChange={(e) => setCurrentPuesto({ ...currentPuesto, Departamento: e.target.value })}
        >
          <option value="">Selecciona un departamento</option>
          {departamentos.map((departamento) => (
            <option key={departamento.DepartamentoID} value={departamento.DepartamentoID}>
              {departamento.Nombre}
            </option>
          ))}
        </select>
        {errors.Departamento && <div className="error-message">{errors.Departamento}</div>}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro que deseas eliminar el puesto: <strong>{deletePuestoName}</strong>?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
          <button className="register-btn" onClick={confirmDelete}>Aceptar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
        {selectedPuesto && (
          <>
            <h2>Detalles del Puesto</h2>
            <p><strong>ID:</strong> {selectedPuesto.PuestoID}</p>
            <p><strong>Nombre:</strong> {selectedPuesto.Nombre}</p>
            <p><strong>Salario:</strong> {selectedPuesto.Salario}</p>
            <p><strong>Descripción:</strong> {selectedPuesto.Descripcion}</p>
            <p><strong>Departamento:</strong> {departamentos.find(d => d.DepartamentoID === selectedPuesto.Departamento)?.Nombre}</p>
            <div className="modal-buttons">
              <button className="register-btn" onClick={handleCloseDetailModal}>Cerrar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Puesto;
