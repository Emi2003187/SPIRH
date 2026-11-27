import React, { useState, useEffect } from 'react';
import {
  fetchCiudades,
  createCiudad,
  updateCiudad,
  deleteCiudad
} from '../api/ciudad';
import { fetchEstados } from '../api/estado';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import detail from '../assets/detail.png';
import '../css/CiudadPage.css';

const Ciudad = () => {
  const [ciudades, setCiudades] = useState([]);
  const [estados, setEstados] = useState([]);
  const [currentCiudad, setCurrentCiudad] = useState({ Nombre: '', Estado: '' });
  const [errors, setErrors] = useState({ Nombre: '', Estado: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteCiudadName, setDeleteCiudadName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedCiudad, setSelectedCiudad] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadCiudades();
    loadEstados();
  }, []);

  const loadCiudades = async () => {
    const data = await fetchCiudades();
    setCiudades(data);
  };

  const loadEstados = async () => {
    const data = await fetchEstados();
    setEstados(data);
  };

  const handleCreate = async () => {
    const { Nombre, Estado } = currentCiudad;
    if (!Nombre || !Estado) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Estado: !Estado ? "Este campo es requerido." : '',
      });
      return;
    }

    await createCiudad(currentCiudad);
    setCurrentCiudad({ Nombre: '', Estado: '' });
    setErrors({ Nombre: '', Estado: '' });
    setIsModalOpen(false);
    toast.success('Ciudad creada correctamente.');
    loadCiudades();
  };

  const handleUpdate = async () => {
    const { Nombre, Estado } = currentCiudad;
    if (!Nombre || !Estado) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Estado: !Estado ? "Este campo es requerido." : '',
      });
      return;
    }

    await updateCiudad(currentId, currentCiudad);
    setCurrentCiudad({ Nombre: '', Estado: '' });
    setErrors({ Nombre: '', Estado: '' });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Ciudad actualizada correctamente.');
    loadCiudades();
  };

  const handleEdit = (ciudad) => {
    setCurrentCiudad(ciudad);
    setCurrentId(ciudad.CiudadID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (ciudad) => {
    setDeleteCiudadName(ciudad.Nombre);
    setCurrentId(ciudad.CiudadID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteCiudad(currentId);
    toast.success('Ciudad eliminada correctamente.');
    setIsDeleteModalOpen(false);
    loadCiudades();
  };

  const handleCloseModal = () => {
    setCurrentCiudad({ Nombre: '', Estado: '' });
    setErrors({ Nombre: '', Estado: '' });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedCiudad(null);
  };

  const openDetailModal = (ciudad) => {
    setSelectedCiudad(ciudad);
    setIsDetailModalOpen(true);
  };

  // Filtrar las ciudades basadas en el término de búsqueda
  const filteredCiudades = ciudades.filter((ciudad) =>
    ciudad.Nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="ciudad-container">
      <ToastContainer />
      <h1>Gestión de Ciudades</h1>
      <div className="search-filter">
        <input
          type="text"
          placeholder="Buscar ciudad..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo</button>
      </div>
      <table className="ciudad-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredCiudades.map((ciudad) => (
            <tr key={ciudad.CiudadID}>
              <td className='center'>{ciudad.CiudadID}</td>
              <td>{ciudad.Nombre}</td>
              <td>{estados.find((estado) => estado.EstadoID === ciudad.Estado)?.Nombre}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(ciudad); }}><img src={lapiz} alt="Editar" /></button>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(ciudad); }}><img src={basura} alt="Eliminar" /></button>
                <button className="detail-btn" onClick={(e) => { e.stopPropagation(); openDetailModal(ciudad); }}>
                  <img src={detail} alt="Detalle" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2 className='ciudadC'>{isEditing ? 'Editar Ciudad' : 'Agregar Ciudad'}</h2>
        <label>Nombre</label>
        <input
          type="text"
          placeholder="Nombre"
          value={currentCiudad.Nombre}
          onChange={(e) => setCurrentCiudad({ ...currentCiudad, Nombre: e.target.value })}
        />
        {errors.Nombre && <div className="error-message">{errors.Nombre}</div>}
        <label>Estado</label>
        <select
          value={currentCiudad.Estado}
          onChange={(e) => setCurrentCiudad({ ...currentCiudad, Estado: e.target.value })}
        >
          <option value="">Selecciona un estado</option>
          {estados.map(estado => (
            <option key={estado.EstadoID} value={estado.EstadoID}>
              {estado.Nombre}
            </option>
          ))}
        </select>
        {errors.Estado && <div className="error-message">{errors.Estado}</div>}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro que deseas eliminar la ciudad: <strong>{deleteCiudadName}</strong>?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
          <button className="register-btn" onClick={confirmDelete}>Aceptar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
        {selectedCiudad && (
          <>
            <h2>Detalles de la Ciudad</h2>
            <p><strong>ID:</strong> {selectedCiudad.CiudadID}</p>
            <p><strong>Nombre:</strong> {selectedCiudad.Nombre}</p>
            <p><strong>Estado:</strong> {estados.find((estado) => estado.EstadoID === selectedCiudad.Estado)?.Nombre}</p>
            <div className="modal-buttons">
              <button className="register-btn" onClick={handleCloseDetailModal}>Cerrar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Ciudad;
