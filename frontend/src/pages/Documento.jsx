import React, { useEffect, useState } from 'react';
import { fetchDocumentos, createDocumento, updateDocumento, deleteDocumento } from '../api/documento';
import { fetchEmpleados } from '../api/empleado';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/Documento.css';
import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import usuarioDefault from '../assets/usuario.png'; 

const Documento = () => {
  const [documentos, setDocumentos] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [currentDocumento, setCurrentDocumento] = useState({
    Descripcion: '', Tipo: '', Archivo: null, Abreviatura: '', Empleado: ''
  });
  const [currentArchivo, setCurrentArchivo] = useState(null); 
  const [errors, setErrors] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteDocumentoDescripcion, setDeleteDocumentoDescripcion] = useState('');
  const [filtro, setFiltro] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedDocumento, setSelectedDocumento] = useState(null);

  useEffect(() => {
    loadDocumentos();
    loadEmpleados();
  }, []);

  const loadDocumentos = async () => {
    const data = await fetchDocumentos();
    setDocumentos(data);
  };

  const loadEmpleados = async () => {
    const data = await fetchEmpleados();
    setEmpleados(data);
  };

  const resetForm = () => {
    setCurrentDocumento({
      Descripcion: '', Tipo: '', Archivo: null, Abreviatura: '', Empleado: ''
    });
    setCurrentArchivo(null);
    setErrors({});
  };

  const handleCreate = async () => {
    const formData = new FormData();
    formData.append('Descripcion', currentDocumento.Descripcion);
    formData.append('Tipo', currentDocumento.Tipo);
    formData.append('Archivo', currentDocumento.Archivo);
    formData.append('Abreviatura', currentDocumento.Abreviatura);
    formData.append('Empleado', currentDocumento.Empleado);

    const newErrors = {};
    if (!currentDocumento.Descripcion) newErrors.Descripcion = 'Este campo es requerido.';
    if (!currentDocumento.Tipo) newErrors.Tipo = 'Este campo es requerido.';
    if (!currentDocumento.Archivo) newErrors.Archivo = 'Este campo es requerido.';
    if (!currentDocumento.Abreviatura) newErrors.Abreviatura = 'Este campo es requerido.';
    if (!currentDocumento.Empleado) newErrors.Empleado = 'Este campo es requerido.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    await createDocumento(formData);
    resetForm();
    setIsModalOpen(false);
    toast.success('Documento creado correctamente.');
    loadDocumentos();
  };

  const handleUpdate = async () => {
    const formData = new FormData();
    formData.append('Descripcion', currentDocumento.Descripcion);
    formData.append('Tipo', currentDocumento.Tipo);
    formData.append('Abreviatura', currentDocumento.Abreviatura);
    formData.append('Empleado', currentDocumento.Empleado);

    if (currentDocumento.Archivo) { 
      formData.append('Archivo', currentDocumento.Archivo);
    } else {
      const response = await fetch(currentArchivo);
      const blob = await response.blob();
      formData.append('Archivo', new File([blob], currentArchivo.split('/').pop(), { type: blob.type }));
    }

    const newErrors = {};
    if (!currentDocumento.Descripcion) newErrors.Descripcion = 'Este campo es requerido.';
    if (!currentDocumento.Tipo) newErrors.Tipo = 'Este campo es requerido.';
    if (!currentDocumento.Abreviatura) newErrors.Abreviatura = 'Este campo es requerido.';
    if (!currentDocumento.Empleado) newErrors.Empleado = 'Este campo es requerido.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    console.log('FormData before update:', ...formData.entries());

    try {
      await updateDocumento(currentId, formData);
      resetForm();
      setIsModalOpen(false);
      setIsEditing(false);
      toast.success('Documento actualizado correctamente.');
      loadDocumentos();
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Error al actualizar el documento.');
    }
  };

  const handleEdit = (documento) => {
    setCurrentDocumento({
      Descripcion: documento.Descripcion,
      Tipo: documento.Tipo,
      Archivo: null,
      Abreviatura: documento.Abreviatura,
      Empleado: documento.Empleado
    });
    setCurrentArchivo(documento.Archivo); 
    setCurrentId(documento.DocumentoID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (documento) => {
    setDeleteDocumentoDescripcion(documento.Descripcion);
    setCurrentId(documento.DocumentoID);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    await deleteDocumento(currentId);
    toast.success('Documento eliminado correctamente.');
    setIsDeleteModalOpen(false);
    loadDocumentos();
  };

  const handleOpenModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    resetForm();
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const handleDetails = (documento) => {
    setSelectedDocumento(documento);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedDocumento(null);
  };

  const handleFilterChange = (e) => {
    setFiltro(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleTipoChange = (e) => {
    const tipo = e.target.value;
    let abreviatura = '';
    switch (tipo) {
      case 'Identificación':
        abreviatura = 'IDEN';
        break;
      case 'Contrato':
        abreviatura = 'CONT';
        break;
      case 'Certificado':
        abreviatura = 'CERT';
        break;
      case 'Evaluacion':
        abreviatura = 'EVAL';
        break;
      case 'Informe':
        abreviatura = 'INFO';
        break;
      default:
        abreviatura = '';
    }
    setCurrentDocumento({ ...currentDocumento, Tipo: tipo, Abreviatura: abreviatura });
  };

  const filteredDocumentos = documentos.filter((documento) => {
    const empleado = empleados.find(emp => emp.EmpleadoID === documento.Empleado) || {};
    const empleadoName = empleado.NombrePila ? empleado.NombrePila.toLowerCase() : '';
    const empleadoSurname = empleado.ApellidoPat ? empleado.ApellidoPat.toLowerCase() : '';
    const empleadoFullName = `${empleadoName} ${empleadoSurname}`.trim();

    return (
      documento.DocumentoID.toString().includes(searchTerm) ||
      documento.Descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      documento.Tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      documento.Abreviatura.toLowerCase().includes(searchTerm.toLowerCase()) ||
      empleadoFullName.includes(searchTerm.toLowerCase())
    );
  }).sort((a, b) => {
    if (filtro === 'documentoID') {
      return a.DocumentoID - b.DocumentoID;
    } else if (filtro === 'descripcion') {
      return a.Descripcion.localeCompare(b.Descripcion);
    } else if (filtro === 'tipo') {
      return a.Tipo.localeCompare(b.Tipo);
    } else if (filtro === 'abreviatura') {
      return a.Abreviatura.localeCompare(b.Abreviatura);
    } else if (filtro === 'empleado') {
      const empleadoA = empleados.find(emp => emp.EmpleadoID === a.Empleado) || {};
      const empleadoB = empleados.find(emp => emp.EmpleadoID === b.Empleado) || {};
      const fullNameA = `${empleadoA.NombrePila || ''} ${empleadoA.ApellidoPat || ''}`.trim().toLowerCase();
      const fullNameB = `${empleadoB.NombrePila || ''} ${empleadoB.ApellidoPat || ''}`.trim().toLowerCase();
      return fullNameA.localeCompare(fullNameB);
    } else {
      return 0;
    }
  });

  return (
    <div className="documento-container">
      <ToastContainer />
      <h1>Documentos</h1>
      <div className="filter-container">
        <div className="left">
          <label htmlFor="filter">Filtrar por:</label>
          <select id="filter" onChange={handleFilterChange} value={filtro}>
            <option value="">Seleccionar filtro</option>
            <option value="documentoID">ID</option>
            <option value="descripcion">Descripción</option>
            <option value="tipo">Tipo</option>
            <option value="abreviatura">Abreviatura</option>
            <option value="empleado">Empleado</option>
          </select>
        </div>
        <div className="right">
          <button className="nuevo-btn" onClick={handleOpenModal}>+ Nuevo</button>
        </div>
      </div>

      <div className="documento-table-wrap">
      <table className="documento-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Descripción</th>
            <th>Tipo</th>
            <th>Archivo</th>
            <th>Abreviatura</th>
            <th>Empleado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredDocumentos.map((documento) => {
            const empleado = empleados.find(emp => emp.EmpleadoID === documento.Empleado);
            return (
              <tr key={documento.DocumentoID} onClick={() => handleDetails(documento)}>
                <td className="center"><strong>{documento.DocumentoID}</strong></td>
                <td className="center">{documento.Descripcion}</td>
                <td className="center">{documento.Tipo}</td>
                <td className="center">
                  <a href={documento.Archivo} target="_blank" rel="noopener noreferrer">Ver Archivo</a>
                </td>
                <td className="center">{documento.Abreviatura}</td>
                <td className="center">
                  <div className="empleado-info">
                    {empleado && empleado.Foto ? (
                      <img src={empleado.Foto} alt="Foto del empleado" className="empleado-foto" />
                    ) : (
                      <img src={usuarioDefault} alt="Foto del empleado" className="empleado-foto" />
                    )}
                    <span className="empleado-nombre">
                      {empleado ? `${empleado.NombrePila} ${empleado.ApellidoPat}` : ''}
                    </span>
                  </div>
                </td>
                <td className="actions-cell">
                  <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(documento); }}>
                    <img src={lapiz} alt="Editar" />
                  </button>
                  <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(documento); }}>
                    <img src={basura} alt="Eliminar" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{isEditing ? 'Editar Documento' : 'Agregar Documento'}</h2>
        <label>Descripción</label>
        <input
          type="text"
          placeholder="Descripción"
          value={currentDocumento.Descripcion}
          onChange={(e) => setCurrentDocumento({ ...currentDocumento, Descripcion: e.target.value })}
        />
        {errors.Descripcion && <div className="error-message">{errors.Descripcion}</div>}
        <label>Tipo</label>
        <select
          value={currentDocumento.Tipo}
          onChange={handleTipoChange}
        >
          <option value="">Seleccionar Tipo</option>
          <option value="Identificación">Identificación</option>
          <option value="Contrato">Contrato</option>
          <option value="Certificado">Certificado</option>
          <option value="Evaluacion">Evaluación</option>
          <option value="Informe">Informe</option>
        </select>
        {errors.Tipo && <div className="error-message">{errors.Tipo}</div>}
        <label>Archivo</label>
        <input
          type="file"
          onChange={(e) => setCurrentDocumento({ ...currentDocumento, Archivo: e.target.files[0] })}
        />
        {errors.Archivo && <div className="error-message">{errors.Archivo}</div>}
        {currentArchivo && !currentDocumento.Archivo && (
          <p>
            Archivo actual: <a href={currentArchivo} target="_blank" rel="noopener noreferrer">Ver Archivo</a>
          </p>
        )}
        <label>Abreviatura</label>
        <input
          type="text"
          placeholder="Abreviatura"
          value={currentDocumento.Abreviatura}
          readOnly
        />
        {errors.Abreviatura && <div className="error-message">{errors.Abreviatura}</div>}
        <label>Empleado</label>
        <select
          value={currentDocumento.Empleado}
          onChange={(e) => setCurrentDocumento({ ...currentDocumento, Empleado: e.target.value })}
        >
          <option value="">Seleccionar Empleado</option>
          {empleados.map((empleado) => (
            <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>
              {`${empleado.NombrePila} ${empleado.ApellidoPat}`}
            </option>
          ))}
        </select>
        {errors.Empleado && <div className="error-message">{errors.Empleado}</div>}

        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
          <button className="register-btn" onClick={isEditing ? handleUpdate : handleCreate}>
            {isEditing ? 'Actualizar' : 'Registrar'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal}>
        <h2>Eliminar Documento</h2>
        <p>¿Estás seguro que deseas eliminar el documento: "<strong>{deleteDocumentoDescripcion}</strong>"?</p>
        <div className="modal-buttons">
          <button className="register-btn" onClick={confirmDelete}>Eliminar</button>
          <button className="cancel-btn" onClick={handleCloseDeleteModal}>Cancelar</button>
        </div>
      </Modal>

      <Modal isOpen={isDetailsModalOpen} onClose={handleCloseDetailsModal}>
        <h2>Detalles del Documento</h2>
        {selectedDocumento && (
          <div>
            <p><strong>ID:</strong> {selectedDocumento.DocumentoID}</p>
            <p><strong>Descripción:</strong> {selectedDocumento.Descripcion}</p>
            <p><strong>Tipo:</strong> {selectedDocumento.Tipo}</p>
            <p><strong>Archivo:</strong> <a href={selectedDocumento.Archivo} target="_blank" rel="noopener noreferrer">Ver Archivo</a></p>
            <p><strong>Abreviatura:</strong> {selectedDocumento.Abreviatura}</p>
            <p><strong>Empleado:</strong> {(empleados.find(emp => emp.EmpleadoID === selectedDocumento.Empleado) || {}).NombrePila} {(empleados.find(emp => emp.EmpleadoID === selectedDocumento.Empleado) || {}).ApellidoPat}</p>
          </div>
        )}
        <div className="modal-buttons">
          <button className="cancel-btn" onClick={handleCloseDetailsModal}>Cerrar</button>
        </div>
      </Modal>
    </div>
  );
};

export default Documento;
