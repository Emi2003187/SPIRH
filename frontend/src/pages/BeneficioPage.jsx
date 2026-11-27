import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import atras from '../assets/atras.png';
import '../css/beneficio.css';
import { fetchBeneficios, createBeneficio, updateBeneficio, deleteBeneficio } from '../api/Beneficio'; 

const Beneficio = () => {
  const [beneficios, setBeneficios] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [currentBeneficio, setCurrentBeneficio] = useState({
    Tipo: '',
    Fecha: new Date().toISOString().split('T')[0], // Fecha actual por defecto
    Monto: '',
    Descripcion: '',
    Empleado: '1' // Empleado por defecto
  });
  const [errors, setErrors] = useState({
    Tipo: '',
    Monto: '',
    Descripcion: ''
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteBeneficioName, setDeleteBeneficioName] = useState('');

  useEffect(() => {
    loadBeneficios();
    loadEmpleados();
  }, []);

  const loadBeneficios = async () => {
    try {
      const data = await fetchBeneficios();
      setBeneficios(data);
    } catch (error) {
      console.error('Error fetching beneficios:', error);
      toast.error('Error al cargar beneficios');
    }
  };

  const loadEmpleados = async () => {
    try {
      const response = await fetch('http://localhost:8000/emp/empleado/');
      const data = await response.json();
      setEmpleados(data);
    } catch (error) {
      console.error('Error fetching empleados:', error);
      toast.error('Error al cargar empleados');
    }
  };

  const handleCreate = async () => {
    const { Tipo, Monto, Descripcion } = currentBeneficio;
    if (!Tipo || !Monto || !Descripcion) {
      setErrors({
        Tipo: !Tipo ? "Este campo es requerido." : '',
        Monto: !Monto ? "Este campo es requerido." : '',
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
      });
      return;
    }

    try {
      const newBeneficio = await createBeneficio(currentBeneficio);
      setBeneficios([...beneficios, newBeneficio]);
      toast.success('Beneficio creado correctamente.');
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error creating beneficio:', error);
      toast.error('Error al crear el beneficio. Inténtalo de nuevo.');
    }
  };

  const handleUpdate = async () => {
    const { Tipo, Monto, Descripcion } = currentBeneficio;
    if (!Tipo || !Monto || !Descripcion) {
      setErrors({
        Tipo: !Tipo ? "Este campo es requerido." : '',
        Monto: !Monto ? "Este campo es requerido." : '',
        Descripcion: !Descripcion ? "Este campo es requerido." : '',
      });
      return;
    }

    try {
      const updatedBeneficio = await updateBeneficio(currentId, currentBeneficio);
      setBeneficios(beneficios.map(beneficio =>
        beneficio.BeneficioID === updatedBeneficio.BeneficioID ? updatedBeneficio : beneficio
      ));
      toast.success('Beneficio actualizado correctamente.');
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error updating beneficio:', error);
      toast.error('Error al actualizar el beneficio. Inténtalo de nuevo.');
    }
  };

  const handleEdit = (beneficio) => {
    setCurrentBeneficio(beneficio);
    setCurrentId(beneficio.BeneficioID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (beneficio) => {
    setDeleteBeneficioName(beneficio.Tipo);
    setCurrentId(beneficio.BeneficioID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteBeneficio(currentId);
      setBeneficios(beneficios.filter(beneficio => beneficio.BeneficioID !== currentId));
      toast.success('Beneficio eliminado correctamente.');
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Error deleting beneficio:', error);
      toast.error('Error al eliminar el beneficio. Inténtalo de nuevo.');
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
    setCurrentBeneficio({
      Tipo: '',
      Fecha: new Date().toISOString().split('T')[0],
      Monto: '',
      Descripcion: '',
      Empleado: '1'
    });
    setErrors({
      Tipo: '',
      Monto: '',
      Descripcion: ''
    });
    setIsEditing(false);
  };

  return (
    <div className="beneficio-container">
      <ToastContainer />
      <div className="header">
        <Link to="/informe" className="back-link">
          <img src={atras} alt="Back" className="back-icon" />
        </Link>
      </div>
      <h1 className='center'>Beneficios</h1>
      <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>+ Nuevo Beneficio</button>
      <table className="table">
        <thead>
          <tr>
            <th>Tipo</th>
            <th>Monto</th>
            <th>Descripción</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {beneficios.map((beneficio) => (
            <tr key={beneficio.BeneficioID}>
              <td>{beneficio.Tipo}</td>
              <td>${beneficio.Monto}</td>
              <td>{beneficio.Descripcion}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={() => handleEdit(beneficio)}><img src={lapiz} alt="Editar" /></button>
                <button className="delete-btn" onClick={() => handleDelete(beneficio)}><img src={basura} alt="Eliminar" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Beneficio' : 'Crear Beneficio'}</h2>
        <label>Tipo</label>
        <input
          type="text"
          value={currentBeneficio.Tipo}
          onChange={(e) => setCurrentBeneficio({ ...currentBeneficio, Tipo: e.target.value })}
        />
        {errors.Tipo && <div className="error-message">{errors.Tipo}</div>}
        
        <label>Monto</label>
        <input
          type="number"
          value={currentBeneficio.Monto}
          onChange={(e) => setCurrentBeneficio({ ...currentBeneficio, Monto: e.target.value })}
        />
        {errors.Monto && <div className="error-message">{errors.Monto}</div>}
        
        <label>Descripción</label>
        <input
          type='text'
          value={currentBeneficio.Descripcion}
          onChange={(e) => setCurrentBeneficio({ ...currentBeneficio, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        
        {/* Los campos Fecha y Empleado están ocultos */}
        <input
          type="hidden"
          value={currentBeneficio.Fecha}
        />
        <input
          type="hidden"
          value={currentBeneficio.Empleado}
        />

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
          <p>¿Estás seguro de que deseas eliminar el beneficio {deleteBeneficioName}?</p>
          <div className="modal-buttons">
            <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
            <button className="register-btn" onClick={confirmDelete}>Eliminar</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Beneficio;
