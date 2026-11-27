import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { fetchRoles, createRol, updateRol, deleteRol } from '../api/roles';
import { fetchDepartamentos } from '../api/departamento'; 
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import '../css/RolesPage.css';

const ROLE_DESCRIPTIONS = {
  'Administrador': 'Administrador del sistema de RH',
  'Jefe de Departamento': 'Responsable de un departamento específico',
  'Capacitador': 'Encargado de capacitar a los empleados',
  'Empleado': 'Empleado del sistema',
  'Evaluador': 'Evaluador del sistema'

};

const RolesPage = () => {
  const [roles, setRoles] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [currentRol, setCurrentRol] = useState({ Nombre: '', Descripcion: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteRolName, setDeleteRolName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [selectedDepartamento, setSelectedDepartamento] = useState('');

  useEffect(() => {
    loadRoles();
    loadDepartamentos();
  }, []);

  useEffect(() => {
    setFilteredRoles(
      roles.filter(role =>
        role.Nombre.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, roles]);

  const loadRoles = async () => {
    try {
      const data = await fetchRoles();
      setRoles(data);
    } catch (error) {
      console.error('Error fetching roles:', error);
      toast.error('Error al cargar roles.');
    }
  };

  const loadDepartamentos = async () => {
    try {
      const data = await fetchDepartamentos();
      setDepartamentos(data);
    } catch (error) {
      console.error('Error fetching departamentos:', error);
      toast.error('Error al cargar departamentos.');
    }
  };

  const handleCreate = async () => {
    try {
      await createRol(currentRol);
      toast.success('Rol creado correctamente.');
      loadRoles();
      closeModals();
    } catch (error) {
      console.error('Error creating rol:', error);
      toast.error('Error al crear el rol.');
    }
  };

  const handleUpdate = async () => {
    try {
      await updateRol(currentId, currentRol);
      toast.success('Rol actualizado correctamente.');
      loadRoles();
      closeModals();
    } catch (error) {
      console.error('Error updating rol:', error);
      toast.error('Error al actualizar el rol.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteRol(currentId);
      toast.success('Rol eliminado correctamente.');
      loadRoles();
      closeModals();
    } catch (error) {
      console.error('Error deleting rol:', error);
      toast.error('Error al eliminar el rol.');
    }
  };

  const openEditModal = (role) => {
    setCurrentRol(role);
    setCurrentId(role.RolID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const openDeleteModal = (role) => {
    setCurrentId(role.RolID);
    setDeleteRolName(role.Nombre);
    setIsDeleteModalOpen(true);
  };

  const closeModals = () => {
    setCurrentRol({ Nombre: '', Descripcion: '' });
    setIsEditing(false);
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setSelectedDepartamento(''); 
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let descripcion = ROLE_DESCRIPTIONS[value] || currentRol.Descripcion;
    if (value === 'Jefe de Departamento') {
      descripcion = `Responsable del departamento ${selectedDepartamento}`;
    }

    setCurrentRol(prev => ({
      ...prev,
      [name]: value,
      Descripcion: descripcion
    }));
  };

  const handleDepartamentoChange = (e) => {
    const selected = e.target.value;
    setSelectedDepartamento(selected);

    if (currentRol.Nombre === 'Jefe de Departamento') {
      setCurrentRol(prev => ({
        ...prev,
        Descripcion: `Responsable del departamento ${selected}`
      }));
    }
  };

  return (
    <div className="roles-container">
      <h1>Roles</h1>
      <div className="search-filter">
        <input
          type="text"
          placeholder="Buscar rol..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo Rol</button>
      </div>
      <table className="roles-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredRoles.map((role) => (
            <tr key={role.RolID}>
              <td>{role.RolID}</td>
              <td>{role.Nombre}</td>
              <td>{role.Descripcion}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={() => openEditModal(role)}>
                  <img src={lapiz} alt="Editar" />
                </button>
                <button className="delete-btn" onClick={() => openDeleteModal(role)}>
                  <img src={basura} alt="Eliminar" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal for creating/updating role */}
      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={closeModals}>
          <h2>{isEditing ? 'Editar Rol' : 'Nuevo Rol'}</h2>
          <select
            name="Nombre"
            value={currentRol.Nombre}
            onChange={handleInputChange}
          >
            <option value="">Selecciona un rol</option>
            <option value="Administrador">Administrador</option>
            <option value="Jefe de Departamento">Jefe de Departamento</option>
            <option value="Capacitador">Capacitador</option>
            <option value="Empleado">Empleado</option>
            <option value="Evaluador">Evaluador</option>
          </select>
          {currentRol.Nombre === 'Jefe de Departamento' && (
            <select
              name="Departamento"
              value={selectedDepartamento}
              onChange={handleDepartamentoChange}
            >
              <option value="">Selecciona un departamento</option>
              {departamentos.map(departamento => (
                <option key={departamento.DepartamentoID} value={departamento.Nombre}>
                  {departamento.Nombre}
                </option>
              ))}
            </select>
          )}
          <input
            type="text"
            name="Descripcion"
            value={currentRol.Descripcion}
            readOnly
            placeholder="Descripción"
          />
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

      {/* Modal for deleting role */}
      {isDeleteModalOpen && (
        <Modal isOpen={isDeleteModalOpen} onClose={closeModals}>
          <h2>Confirmar Eliminación</h2>
          <p>¿Estás seguro de que deseas eliminar el rol "{deleteRolName}"?</p>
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

export default RolesPage;
