import React, { useEffect, useState } from 'react';
import { fetchPaises, createPais, updatePais, deletePais } from '../api/pais';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/AreaPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import detail from '../assets/detail.png'; // Asegúrate de importar la imagen de detalle

const Pais = () => {
  const [paises, setPaises] = useState([]);
  const [currentPais, setCurrentPais] = useState({ Nombre: '' });
  const [errors, setErrors] = useState({ Nombre: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePaisName, setDeletePaisName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedPais, setSelectedPais] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPaises();
  }, []);

  const loadPaises = async () => {
    const data = await fetchPaises();
    setPaises(data);
  };

  const handleCreate = async () => {
    const { Nombre } = currentPais;
    if (!Nombre) {
      setErrors({ Nombre: "Este campo es requerido." });
      return;
    }

    await createPais(currentPais);
    setCurrentPais({ Nombre: '' });
    setErrors({ Nombre: '' });
    setIsModalOpen(false);
    toast.success('País creado correctamente.');
    loadPaises();
  };

  const handleUpdate = async () => {
    const { Nombre } = currentPais;
    if (!Nombre) {
      setErrors({ Nombre: "Este campo es requerido." });
      return;
    }

    await updatePais(currentId, currentPais);
    setCurrentPais({ Nombre: '' });
    setErrors({ Nombre: '' });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('País actualizado correctamente.');
    loadPaises();
  };

  const handleEdit = (pais) => {
    setCurrentPais({ Nombre: pais.Nombre });
    setCurrentId(pais.PaisID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (pais) => {
    setDeletePaisName(pais.Nombre);
    setCurrentId(pais.PaisID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deletePais(currentId);
    toast.success('País eliminado correctamente.');
    setIsDeleteModalOpen(false);
    loadPaises();
  };

  const handleCloseModal = () => {
    setCurrentPais({ Nombre: '' });
    setErrors({ Nombre: '' });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedPais(null);
  };

  const openDetailModal = (pais) => {
    setSelectedPais(pais);
    setIsDetailModalOpen(true);
  };

  // Filtrar los países basados en el término de búsqueda
  const filteredPaises = paises.filter((pais) =>
    pais.Nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="area-container">
      <ToastContainer />
      <h1>Países</h1>
      <div className="search-filter">
        <input
          type="text"
          placeholder="Buscar país..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo</button>
      </div>
      <table className="area-table">
        <thead>
          <tr>
            <th className="center">ID</th>
            <th className="center">Nombre</th>
            <th className="center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredPaises.sort((a, b) => a.PaisID - b.PaisID).map((pais) => (
            <tr key={pais.PaisID}>
              <td className="center">{pais.PaisID}</td>
              <td>{pais.Nombre}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(pais); }}><img src={lapiz} alt="Editar" /></button>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(pais); }}><img src={basura} alt="Eliminar" /></button>
                <button className="detail-btn" onClick={(e) => { e.stopPropagation(); openDetailModal(pais); }}>
                  <img src={detail} alt="Detalle" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar País' : 'Agregar País'}</h2>
        <label>Nombre</label>
        <input
          type="text"
          placeholder="Nombre"
          value={currentPais.Nombre}
          onChange={(e) => setCurrentPais({ ...currentPais, Nombre: e.target.value })}
        />
        {errors.Nombre && <div className="error-message">{errors.Nombre}</div>}

        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro que deseas eliminar el país: <strong>{deletePaisName}</strong>?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
          <button className="register-btn" onClick={confirmDelete}>Aceptar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
        {selectedPais && (
          <>
            <h2>Detalles del País</h2>
            <p><strong>ID:</strong> {selectedPais.PaisID}</p>
            <p><strong>Nombre:</strong> {selectedPais.Nombre}</p>
            <div className="modal-buttons">
              <button className="register-btn" onClick={handleCloseDetailModal}>Cerrar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Pais;
