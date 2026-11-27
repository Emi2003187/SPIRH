import React, { useEffect, useState } from 'react';
import { fetchEstados, createEstado, updateEstado, deleteEstado } from '../api/estado';
import { fetchPaises } from '../api/pais';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/AreaPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import detail from '../assets/detail.png';

const Estado = () => {
  const [estados, setEstados] = useState([]);
  const [paises, setPaises] = useState([]);
  const [currentEstado, setCurrentEstado] = useState({ Nombre: '', Pais: '' });
  const [errors, setErrors] = useState({ Nombre: '', Pais: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteEstadoName, setDeleteEstadoName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEstado, setSelectedEstado] = useState(null);
  const [searchTerm, setSearchTerm] = useState(''); // Nuevo estado para el término de búsqueda

  useEffect(() => {
    loadEstados();
    loadPaises();
  }, []);

  const loadEstados = async () => {
    const data = await fetchEstados();
    setEstados(data);
  };

  const loadPaises = async () => {
    const data = await fetchPaises();
    setPaises(data);
  };

  const handleCreate = async () => {
    const { Nombre, Pais } = currentEstado;
    if (!Nombre || !Pais) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Pais: !Pais ? "Este campo es requerido." : '',
      });
      return;
    }

    await createEstado({ ...currentEstado, Pais: parseInt(Pais, 10) });
    setCurrentEstado({ Nombre: '', Pais: '' });
    setErrors({ Nombre: '', Pais: '' });
    setIsModalOpen(false);
    toast.success('Estado creado correctamente.');
    loadEstados();
  };

  const handleUpdate = async () => {
    const { Nombre, Pais } = currentEstado;
    if (!Nombre || !Pais) {
      setErrors({
        Nombre: !Nombre ? "Este campo es requerido." : '',
        Pais: !Pais ? "Este campo es requerido." : '',
      });
      return;
    }

    await updateEstado(currentId, { ...currentEstado, Pais: parseInt(Pais, 10) });
    setCurrentEstado({ Nombre: '', Pais: '' });
    setErrors({ Nombre: '', Pais: '' });
    setIsModalOpen(false);
    setIsEditing(false);
    toast.success('Estado actualizado correctamente.');
    loadEstados();
  };

  const handleEdit = (estado) => {
    setCurrentEstado({
      Nombre: estado.Nombre,
      Pais: estado.Pais.toString()
    });
    setCurrentId(estado.EstadoID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (estado) => {
    setDeleteEstadoName(estado.Nombre);
    setCurrentId(estado.EstadoID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteEstado(currentId);
    toast.success('Estado eliminado correctamente.');
    setIsDeleteModalOpen(false);
    loadEstados();
  };

  const handleCloseModal = () => {
    setCurrentEstado({ Nombre: '', Pais: '' });
    setErrors({ Nombre: '', Pais: '' });
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedEstado(null);
  };

  const openDetailModal = (estado) => {
    setSelectedEstado(estado);
    setIsDetailModalOpen(true);
  };

  // Filtrar los estados basados en el término de búsqueda
  const filteredEstados = estados.filter((estado) =>
    estado.Nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="area-container">
      <ToastContainer />
      <h1>Estados</h1>
      <div className="search-filter">
        <input
          type="text"
          placeholder="Buscar estado..."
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
            <th className="center">País</th>
            <th className="center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredEstados.sort((a, b) => a.EstadoID - b.EstadoID).map((estado) => (
            <tr key={estado.EstadoID}>
              <td className="center">{estado.EstadoID}</td>
              <td>{estado.Nombre}</td>
              <td>{paises.find(pais => pais.PaisID === estado.Pais)?.Nombre}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(estado); }}>
                  <img src={lapiz} alt="Editar" />
                </button>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(estado); }}>
                  <img src={basura} alt="Eliminar" />
                </button>
                <button className="detail-btn" onClick={(e) => { e.stopPropagation(); openDetailModal(estado); }}>
                  <img src={detail} alt="Detalle" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Estado' : 'Agregar Estado'}</h2>
        <label>Nombre</label>
        <input
          type="text"
          placeholder="Nombre"
          value={currentEstado.Nombre}
          onChange={(e) => setCurrentEstado({ ...currentEstado, Nombre: e.target.value })}
        />
        {errors.Nombre && <div className="error-message">{errors.Nombre}</div>}
        <label>País</label>
        <select
          value={currentEstado.Pais}
          onChange={(e) => setCurrentEstado({ ...currentEstado, Pais: e.target.value })}
        >
          <option value="">Selecciona un país</option>
          {paises.map((pais) => (
            <option key={pais.PaisID} value={pais.PaisID}>
              {pais.Nombre}
            </option>
          ))}
        </select>
        {errors.Pais && <div className="error-message">{errors.Pais}</div>}

        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro que deseas eliminar el estado: <strong>{deleteEstadoName}</strong>?</p>
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
          <button className="register-btn" onClick={confirmDelete}>Aceptar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal}>
        {selectedEstado && (
          <>
            <h2>Detalles del Estado</h2>
            <p><strong>ID:</strong> {selectedEstado.EstadoID}</p>
            <p><strong>Nombre:</strong> {selectedEstado.Nombre}</p>
            <p><strong>País:</strong> {paises.find(pais => pais.PaisID === selectedEstado.Pais)?.Nombre}</p>
            <div className="modal-buttons">
              <button className="register-btn" onClick={handleCloseDetailModal}>Cerrar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Estado;
