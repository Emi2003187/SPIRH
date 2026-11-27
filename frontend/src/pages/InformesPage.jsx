import React, { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/Informes.css';
import { Link } from 'react-router-dom';
import { fetchInformes, createInforme, updateInforme, deleteInforme } from '../api/Informe';

const Informes = () => {
  const [informes, setInformes] = useState([]);
  const [motivos, setMotivos] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [criterio, setCriterio] = useState('id'); 
  const [menuVisible, setMenuVisible] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentInforme, setCurrentInforme] = useState(null);
  const [modalMode, setModalMode] = useState('');
  const [descripcionEditada, setDescripcionEditada] = useState('');
  const [motivoEditado, setMotivoEditado] = useState('');
  const [empleadoEditado, setEmpleadoEditado] = useState('');

  useEffect(() => {
    loadInformes();
    fetch('http://localhost:8000/nbi/informemotivo/')
      .then(response => response.json())
      .then(data => setMotivos(data))
      .catch(error => console.error('Error fetching motivos:', error));

    fetch('http://localhost:8000/emp/empleado/')
      .then(response => response.json())
      .then(data => setEmpleados(data))
      .catch(error => console.error('Error fetching empleados:', error));
  }, []);

  const loadInformes = async () => {
    try {
      const data = await fetchInformes();
      setInformes(data);
    } catch (error) {
      console.error('Error fetching informes:', error);
      toast.error('Error al cargar informes');
    }
  };

  const handleCriterioChange = (event) => {
    setCriterio(event.target.value);
  };

  const getAmbito = (motivoID) => {
    const motivo = motivos.find(m => m.InformeMotivoID === motivoID);
    return motivo ? motivo.Ambito : 'No definido';
  };

  const getEmpleadoNombre = (empleadoID) => {
    const empleado = empleados.find(e => e.EmpleadoID === empleadoID);
    return empleado ? `${empleado.NombrePila} ${empleado.ApellidoPat} ${empleado.ApellidoMat}` : 'Desconocido';
  };

  const sortedInformes = [...informes].sort((a, b) => {
    if (criterio === 'acercaDe') {
      const nombreA = getEmpleadoNombre(a.Empleado).toLowerCase();
      const nombreB = getEmpleadoNombre(b.Empleado).toLowerCase();
      return nombreA.localeCompare(nombreB);
    } else if (criterio === 'motivo') {
      const motivoA = getAmbito(a.Motivo).toLowerCase();
      const motivoB = getAmbito(b.Motivo).toLowerCase();
      return motivoA.localeCompare(motivoB);
    } else if (criterio === 'fecha') {
      return new Date(b.Fecha) - new Date(a.Fecha);
    } else {
      return a.InformeID - b.InformeID; 
    }
  });

  const toggleMenu = (id) => {
    setMenuVisible(menuVisible === id ? null : id);
  };

  const openCreateModal = () => {
    setCurrentInforme(null);
    setDescripcionEditada('');
    setMotivoEditado('');
    setEmpleadoEditado('');
    setModalMode('create');
    setIsModalOpen(true);
  };

  const openEditModal = (informe) => {
    setCurrentInforme(informe);
    setDescripcionEditada(informe.Descripcion);
    setMotivoEditado(informe.Motivo);
    setEmpleadoEditado(informe.Empleado);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const openDeleteModal = (informe) => {
    setCurrentInforme(informe);
    setModalMode('delete');
    setIsModalOpen(true);
  };

  const openDetailsModal = (informe) => {
    setCurrentInforme(informe);
    setModalMode('details');
    setIsModalOpen(true);
  };

  const handleCreate = async () => {
    try {
      const fechaActual = new Date().toISOString().split('T')[0];
      const newInforme = await createInforme({
        Descripcion: descripcionEditada,
        Motivo: motivoEditado,
        Empleado: empleadoEditado,
        Fecha: fechaActual, 
      });

      setInformes([...informes, newInforme].sort((a, b) => a.InformeID - b.InformeID));
      toast.success('Informe creado correctamente.');
    } catch (error) {
      console.error('Error creating informe:', error);
      toast.error(error.message || 'Error al crear el informe. Inténtalo de nuevo.');
    }

    setIsModalOpen(false);
    setCurrentInforme(null);
  };

  const handleUpdate = async () => {
    try {
      const updatedInforme = await updateInforme(currentInforme.InformeID, {
        ...currentInforme,
        Descripcion: descripcionEditada,
        Motivo: motivoEditado,
        Empleado: empleadoEditado,
      });

      setInformes(informes.map(informe =>
        informe.InformeID === updatedInforme.InformeID ? updatedInforme : informe
      ));
      toast.success('Informe actualizado correctamente.');
    } catch (error) {
      console.error('Error updating informe:', error);
      toast.error('Error al actualizar el informe. Inténtalo de nuevo.');
    }

    setIsModalOpen(false);
    setCurrentInforme(null);
  };

  const handleDelete = async () => {
    try {
      await deleteInforme(currentInforme.InformeID);
      setInformes(informes.filter(informe => informe.InformeID !== currentInforme.InformeID));
      toast.success('Informe eliminado correctamente.');
    } catch (error) {
      console.error('Error deleting informe:', error);
      toast.error('Error al eliminar el informe. Inténtalo de nuevo.');
    }

    setIsModalOpen(false);
    setCurrentInforme(null);
  };

  return (
    <div className="informes-container">
      <ToastContainer />
      <h1>Informes</h1>
      <div className="header">
        <div className="left">
          <label htmlFor="criterio">Ordenar por:</label>
          <select id="criterio" className="filter-select" value={criterio} onChange={handleCriterioChange}>
            <option value="id">ID</option>
            <option value="acercaDe">Acerca de</option>
            <option value="motivo">Motivo</option>
            <option value="fecha">Fecha</option>
          </select>
        </div>
        <div className="button-container">
        <Link to="/beneficio" >  <button className="nuevo-btn">Beneficio</button> </Link>
         <Link to="/motivo"> <button className="nuevo-btn">Motivo</button> </Link>
        </div>
        <div className="right">
          <button className="nuevo-btn" onClick={openCreateModal}>+ Nuevo</button>
        </div>
      </div>
      <div className="informes-list">
        {sortedInformes.map(informe => (
          <div key={informe.InformeID} className="informe-card" onClick={() => openDetailsModal(informe)}>
            <div className="card-header">
              <h2 className='titulo'>Informe {informe.InformeID}</h2>
              <button className="menu-btn" onClick={(e) => { e.stopPropagation(); toggleMenu(informe.InformeID); }}>...</button>
            </div>
            {menuVisible === informe.InformeID && (
              <div className="menu" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => openEditModal(informe)}>Editar</button>
                <button onClick={() => openDeleteModal(informe)}>Eliminar</button>
              </div>
            )}
            <p><strong>Acerca de:</strong> {getEmpleadoNombre(informe.Empleado)}</p>
            <p><strong>Motivo:</strong> {getAmbito(informe.Motivo)}</p>
            <p><strong>Fecha de Generación:</strong> {new Date(informe.Fecha).toLocaleDateString()}</p>
            <p><strong>Descripción:</strong> {informe.Descripcion}</p>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        {modalMode === 'edit' || modalMode === 'create' ? (
          <>
            <h2>{modalMode === 'edit' ? 'Editar Informe' : 'Crear Informe'}</h2>
            <label>Acerca de</label>
            <select
              value={empleadoEditado}
              onChange={(e) => setEmpleadoEditado(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">Seleccionar</option>
              {empleados.map(empleado => (
                <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>
                  {getEmpleadoNombre(empleado.EmpleadoID)}
                </option>
              ))}
            </select>
            <label>Motivo</label>
            <select
              value={motivoEditado}
              onChange={(e) => setMotivoEditado(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">Seleccionar</option>
              {motivos.map(motivo => (
                <option key={motivo.InformeMotivoID} value={motivo.InformeMotivoID}>
                  {motivo.Ambito}
                </option>
              ))}
            </select>
            <label>Descripción</label>
            <textarea
              value={descripcionEditada}
              onChange={(e) => setDescripcionEditada(e.target.value)}
              rows={4}
              style={{ width: '100%' }}
            />
            <div className="modal-buttons">
              <button className="cancel-btn" onClick={() => setIsModalOpen(false)}>Cancelar</button>
              <button className="register-btn" onClick={modalMode === 'edit' ? handleUpdate : handleCreate}>
                {modalMode === 'edit' ? 'Guardar' : 'Crear'}
              </button>
            </div>
          </>
        ) : modalMode === 'delete' ? (
          <>
            <h2>Eliminar Informe</h2>
            <p>¿Estás seguro que deseas eliminar el informe <strong>{currentInforme?.InformeID}</strong>?</p>
            <div className="modal-buttons">
              <button className="cancel-btn" onClick={() => setIsModalOpen(false)}>Cancelar</button>
              <button className="register-btn" onClick={handleDelete}>Aceptar</button>
            </div>
          </>
        ) : (
          <>
            <h2>Detalles del Informe</h2>
            <p><strong>ID:</strong> {currentInforme?.InformeID}</p>
            <p><strong>Acerca de:</strong> {getEmpleadoNombre(currentInforme?.Empleado)}</p>
            <p><strong>Motivo:</strong> {getAmbito(currentInforme?.Motivo)}</p>
            <p><strong>Fecha de Generación:</strong> {new Date(currentInforme?.Fecha).toLocaleDateString()}</p>
            <p><strong>Descripción:</strong> {currentInforme?.Descripcion}</p>
            <div className="modal-buttons">
              <button className="register-btn" onClick={() => setIsModalOpen(false)}>Cerrar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Informes;
