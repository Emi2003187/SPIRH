import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { fetchCredenciales, createCredenciales, updateCredenciales, deleteCredenciales } from '../api/credenciales';
import { fetchRoles } from '../api/roles';
import '../css/CredencialesPage.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';

const CredencialesPage = () => {
  const [credenciales, setCredenciales] = useState([]);
  const [roles, setRoles] = useState([]);
  const [currentCredencial, setCurrentCredencial] = useState({
    Correo: '',
    Usuario: '',
    Contrasena: '',
    Telefono: '',
    Estado: '',
    UltimoInicioSesion: '',
    Rol: ''
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteCredencialName, setDeleteCredencialName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCredenciales, setFilteredCredenciales] = useState([]);

  useEffect(() => {
    loadCredenciales();
    loadRoles();
  }, []);

  useEffect(() => {
    setFilteredCredenciales(
      credenciales.filter(credencial =>
        (credencial.Usuario || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, credenciales]);

  const loadCredenciales = async () => {
    try {
      const data = await fetchCredenciales();
      setCredenciales(data);
    } catch (error) {
      console.error('Error fetching credenciales:', error);
      toast.error('Error al cargar credenciales.');
    }
  };

  const loadRoles = async () => {
    try {
      const data = await fetchRoles();
      setRoles(data);
    } catch (error) {
      console.error('Error fetching roles:', error);
      toast.error('Error al cargar roles.');
    }
  };

  const handleCreate = async () => {
    const { Correo, Usuario, Contrasena, Telefono, Estado, Rol } = currentCredencial;

    // Validar que todos los campos requeridos no estén vacíos
    if (!Correo || !Usuario || !Contrasena || !Telefono || !Estado || !Rol) {
      toast.error('Todos los campos deben ser completados.');
      return;
    }

    // Validar que la contraseña tenga al menos 8 caracteres
    if (Contrasena.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    try {
      await createCredenciales({ ...currentCredencial, UltimoInicioSesion: new Date().toISOString() });
      toast.success('Credencial creada correctamente.');
      loadCredenciales();
      closeModals();
    } catch (error) {
      console.error('Error creating credencial:', error);
      toast.error('Error al crear la credencial.');
    }
  };

  const handleUpdate = async () => {
    const { Contrasena } = currentCredencial;

    // Solo valida la contraseña si se capturó una nueva.
    if (Contrasena && Contrasena.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    try {
      const data = { ...currentCredencial, UltimoInicioSesion: new Date().toISOString() };
      if (!Contrasena) delete data.Contrasena;
      await updateCredenciales(currentId, data);
      toast.success('Credencial actualizada correctamente.');
      loadCredenciales();
      closeModals();
    } catch (error) {
      console.error('Error updating credencial:', error);
      toast.error('Error al actualizar la credencial.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCredenciales(currentId);
      toast.success('Credencial eliminada correctamente.');
      loadCredenciales();
      closeModals();
    } catch (error) {
      console.error('Error deleting credencial:', error);
      toast.error('Error al eliminar la credencial.');
    }
  };

  const openEditModal = (credencial) => {
    // Nunca mostrar ni cargar el hash en el formulario.
    setCurrentCredencial({ ...credencial, Contrasena: '' });
    setCurrentId(credencial.CredencialID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const openDeleteModal = (credencial) => {
    setCurrentId(credencial.CredencialID);
    setDeleteCredencialName(credencial.Usuario);
    setIsDeleteModalOpen(true);
  };

  const closeModals = () => {
    setCurrentCredencial({
      Correo: '',
      Usuario: '',
      Contrasena: '',
      Telefono: '',
      Estado: '',
      UltimoInicioSesion: '',
      Rol: ''
    });
    setIsEditing(false);
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentCredencial({ ...currentCredencial, [name]: value });
  };

  const handleRoleChange = (e) => {
    setCurrentCredencial({ ...currentCredencial, Rol: e.target.value });
  };

  return (
    <div className="credenciales-container">
      <h1>Credenciales</h1>
      <div className="search-filter">
        <input
          type="text"
          placeholder="Buscar credencial..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nueva Credencial</button>
      </div>
      <table className="credenciales-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Correo</th>
            <th>Usuario</th>
            <th>Teléfono</th>
            <th>Estado</th>
            <th>Último Inicio de Sesión</th>
            <th>Rol</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredCredenciales.map((credencial) => (
            <tr key={credencial.CredencialID}>
              <td>{credencial.CredencialID}</td>
              <td>{credencial.Correo}</td>
              <td>{credencial.Usuario}</td>
              <td>{credencial.Telefono}</td>
              <td>{credencial.Estado}</td>
              <td>{new Date(credencial.UltimoInicioSesion).toLocaleString()}</td>
              <td className="center">
                {roles.find(role => role.RolID === credencial.Rol)?.Nombre || 'No definido'}
              </td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={() => openEditModal(credencial)}>
                  <img src={lapiz} alt="Editar" />
                </button>
                <button className="delete-btn" onClick={() => openDeleteModal(credencial)}>
                  <img src={basura} alt="Eliminar" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal for creating/updating credencial */}
      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={closeModals}>
          <h2>{isEditing ? 'Editar Credencial' : 'Nueva Credencial'}</h2>
          <input
            type="email"
            name="Correo"
            value={currentCredencial.Correo}
            onChange={handleInputChange}
            placeholder="Correo"
            className="modal-input"
          />
          <input
            type="text"
            name="Usuario"
            value={currentCredencial.Usuario}
            onChange={handleInputChange}
            placeholder="Usuario"
          />
          <input
            type="password"
            name="Contrasena"
            value={currentCredencial.Contrasena}
            onChange={handleInputChange}
            placeholder={isEditing ? 'Nueva contraseña (opcional)' : 'Contraseña'}
            className="modal-input"
          />
          <input
            type="text"
            name="Telefono"
            value={currentCredencial.Telefono}
            onChange={handleInputChange}
            placeholder="Teléfono"
          />
          <input
            type="text"
            name="Estado"
            value={currentCredencial.Estado}
            onChange={handleInputChange}
            placeholder="Estado"
          />
          <select name="Rol" value={currentCredencial.Rol} onChange={handleRoleChange}>
            <option value="">Seleccionar Rol</option>
            {roles.map(role => (
              <option key={role.RolID} value={role.RolID}>{role.Nombre}</option>
            ))}
          </select>
          <div className="modal-buttons">
            <button className="cancel-btn" onClick={closeModals}>Cancelar</button>
            <button
              className="register-btn"
              onClick={isEditing ? handleUpdate : handleCreate}
            >
              {isEditing ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </Modal>
      )}

      {/* Modal for deleting credencial */}
      {isDeleteModalOpen && (
        <Modal isOpen={isDeleteModalOpen} onClose={closeModals}>
          <h2>Confirmar Eliminación</h2>
          <p>¿Estás seguro de que deseas eliminar la credencial "{deleteCredencialName}"?</p>
          <div className="modal-buttons">
            <button className="cancel-btn" onClick={closeModals}>Cancelar</button>
            <button className="register-btn" onClick={handleDelete}>Eliminar</button>
          </div>
        </Modal>
      )}

      <ToastContainer />
    </div>
  );
};

export default CredencialesPage;
