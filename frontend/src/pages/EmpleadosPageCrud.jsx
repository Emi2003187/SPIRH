import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import { SERVER_URL } from '../../../env';
import 'react-toastify/dist/ReactToastify.css';
import { fetchEmpleados, createEmpleado, updateEmpleado, deleteEmpleado } from '../api/empleado';
import { fetchPuestos } from '../api/puesto';
import { fetchHorarios } from '../api/horario';
import { fetchCiudades } from '../api/ciudad';
import { fetchCredenciales } from '../api/credenciales';
import { fetchEscolaridades } from '../api/Escolaridad';
import { fetchAreaTrabajoByEmpleado } from '../api/area-trabajo';
import { createContrato, fetchContratosByEmpleadoAndArea } from '../api/contrato';
import usuarioDefault from '../assets/usuario.png';

import { useNavigate } from 'react-router-dom';

import basura from '../assets/basura.png';
import lapiz from '../assets/lapiz-crud.png';
import detail from '../assets/detail.png';
import '../css/EmpleadoPage.css';

const EmpleadoPageCrud = () => {
  const [empleados, setEmpleados] = useState([]);
  const [puestos, setPuestos] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [ciudades, setCiudades] = useState([]);
  const [credenciales, setCredenciales] = useState([]);
  const [escolaridades, setEscolaridades] = useState([]);
  const [currentEmpleado, setCurrentEmpleado] = useState({
    NombrePila: '',
    ApellidoPat: '',
    ApellidoMat: '',
    FechaNacimiento: '',
    Escolaridad: '',
    Genero: '',
    Foto: null,
    Direccion: '',
    Puesto: '',
    Horario: '',
    Ciudad: '',
    Credenciales: '',
  });
  const [errors, setErrors] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteEmpleadoName, setDeleteEmpleadoName] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailEmpleado, setDetailEmpleado] = useState(null);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [hasContract, setHasContract] = useState(false);  // Nuevo estado
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEmpleados, setFilteredEmpleados] = useState([]);
  const [contrato, setContrato] = useState({
    SalarioInicial: '',
    TipoContrato: '',
    DuracionAnios: '',
    AreaTrabajo: '',
  });
  const [credencialesDisponibles, setCredencialesDisponibles] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    setFilteredEmpleados(
      empleados.filter((empleado) =>
        `${empleado.NombrePila} ${empleado.ApellidoPat} ${empleado.ApellidoMat}`.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, empleados]);

  useEffect(() => {
    loadEmpleados();
    loadPuestos();
    loadHorarios();
    loadCiudades();
    loadCredenciales();
    loadEscolaridades();
  }, []);

  const loadEmpleados = async () => {
    try {
      const data = await fetchEmpleados();
      setEmpleados(data);
    } catch (error) {
      console.error('Error fetching empleados:', error);
      toast.error('Error al cargar empleados.');
    }
  };

  const loadPuestos = async () => {
    try {
      const data = await fetchPuestos();
      setPuestos(data);
    } catch (error) {
      console.error('Error fetching puestos:', error);
      toast.error('Error al cargar puestos.');
    }
  };

  const loadHorarios = async () => {
    try {
      const data = await fetchHorarios();
      setHorarios(data);
    } catch (error) {
      console.error('Error fetching horarios:', error);
      toast.error('Error al cargar horarios.');
    }
  };

  const loadCiudades = async () => {
    try {
      const data = await fetchCiudades();
      setCiudades(data);
    } catch (error) {
      console.error('Error fetching ciudades:', error);
      toast.error('Error al cargar ciudades.');
    }
  };

  const loadCredenciales = async () => {
    try {
      const data = await fetchCredenciales();
      setCredenciales(data);
      const empleados = await fetchEmpleados();
      const assignedCredenciales = empleados.map(e => e.Credenciales);
      const availableCredenciales = data.filter(c => !assignedCredenciales.includes(c.CredencialID));
      setCredencialesDisponibles(availableCredenciales);
    } catch (error) {
      console.error('Error fetching credenciales:', error);
      toast.error('Error al cargar credenciales.');
    }
  };

  const loadEscolaridades = async () => {
    try {
      const data = await fetchEscolaridades();
      setEscolaridades(data);
    } catch (error) {
      console.error('Error fetching escolaridades:', error);
      toast.error('Error al cargar escolaridades.');
    }
  };

  const handleCreate = async () => {
    const formData = new FormData();
    formData.append('NombrePila', currentEmpleado.NombrePila);
    formData.append('ApellidoPat', currentEmpleado.ApellidoPat);
    formData.append('ApellidoMat', currentEmpleado.ApellidoMat);
    formData.append('FechaNacimiento', currentEmpleado.FechaNacimiento);
    formData.append('Escolaridad', parseInt(currentEmpleado.Escolaridad) || null);
    formData.append('Genero', currentEmpleado.Genero);
    formData.append('Direccion', currentEmpleado.Direccion);
    formData.append('Puesto', parseInt(currentEmpleado.Puesto) || null);
    formData.append('Horario', parseInt(currentEmpleado.Horario) || null);
    formData.append('Ciudad', parseInt(currentEmpleado.Ciudad) || null);
    formData.append('Credenciales', parseInt(currentEmpleado.Credenciales) || null);
    formData.append('FechaRegistro', new Date().toISOString().split('T')[0]);
    if (currentEmpleado.Foto) {
      formData.append('Foto', currentEmpleado.Foto);
    }

    try {
      await createEmpleado(formData);
      resetForm();
      toast.success('Empleado creado correctamente.');
      loadEmpleados();
      closeModals();
    } catch (error) {
      console.error('Error creating empleado:', error.response?.data || error.message);
      setErrors(error.response?.data || {});
      toast.error('Error al crear el empleado.');
    }
  };

  const handleUpdate = async () => {
    const formData = new FormData();
    formData.append('NombrePila', currentEmpleado.NombrePila);
    formData.append('ApellidoPat', currentEmpleado.ApellidoPat);
    formData.append('ApellidoMat', currentEmpleado.ApellidoMat);
    formData.append('FechaNacimiento', currentEmpleado.FechaNacimiento);
    formData.append('Escolaridad', parseInt(currentEmpleado.Escolaridad) || null);
    formData.append('Genero', currentEmpleado.Genero);
    formData.append('Direccion', currentEmpleado.Direccion);
    formData.append('Puesto', parseInt(currentEmpleado.Puesto) || null);
    formData.append('Horario', parseInt(currentEmpleado.Horario) || null);
    formData.append('Ciudad', parseInt(currentEmpleado.Ciudad) || null);
    formData.append('Credenciales', parseInt(currentEmpleado.Credenciales) || null);
    formData.append('FechaRegistro', new Date().toISOString().split('T')[0]);

    // Solo agregar 'Foto' si es un archivo
    if (currentEmpleado.Foto && currentEmpleado.Foto instanceof File) {
      formData.append('Foto', currentEmpleado.Foto);
    }

    try {
      await updateEmpleado(currentId, formData);
      resetForm();
      toast.success('Empleado actualizado correctamente.');
      loadEmpleados();
      closeModals();
    } catch (error) {
      console.error('Error updating empleado:', error);
      toast.error('Error al actualizar el empleado.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteEmpleado(currentId);
      setIsDeleteModalOpen(false);
      toast.success('Empleado eliminado correctamente.');
      loadEmpleados();
    } catch (error) {
      console.error('Error deleting empleado:', error);
      toast.error('Error al eliminar el empleado.');
    }
  };

  const openEditModal = (empleado) => {
    setCurrentEmpleado({
      ...empleado,
      Escolaridad: empleado.Escolaridad,
      Puesto: empleado.Puesto,
      Horario: empleado.Horario,
      Ciudad: empleado.Ciudad,
      Credenciales: empleado.Credenciales,
    });
    setCurrentId(empleado.EmpleadoID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const openDeleteModal = (empleado) => {
    setCurrentId(empleado.EmpleadoID);
    setDeleteEmpleadoName(`${empleado.NombrePila} ${empleado.ApellidoPat} ${empleado.ApellidoMat}`);
    setIsDeleteModalOpen(true);
  };

  const openDetailModal = (empleado) => {
    navigate(`/empleados/Detail/${empleado.EmpleadoID}`); 
  };


  const openContractModal = async (empleado) => {
    try {
      const areaTrabajo = await fetchAreaTrabajoByEmpleado(empleado.EmpleadoID);
      const puesto = puestos.find(p => p.PuestoID === empleado.Puesto);
      setContrato({
        SalarioInicial: puesto ? puesto.Salario : '',
        TipoContrato: '',
        DuracionAnios: '',
        AreaTrabajo: areaTrabajo.AreaTrabajoID, // Usar el ID en lugar del nombre
        AreaTrabajoNombre: areaTrabajo.Nombre, // Mostrar el nombre en el formulario
      });
      setIsContractModalOpen(true);
    } catch (error) {
      console.error('Error fetching area de trabajo:', error);
      toast.error('Error al obtener el área de trabajo.');
    }
  };

  const closeModals = () => {
    resetForm();
    setIsEditing(false);
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setIsDetailModalOpen(false);
    setIsContractModalOpen(false);
  };

  const resetForm = () => {
    setCurrentEmpleado({
      NombrePila: '',
      ApellidoPat: '',
      ApellidoMat: '',
      FechaNacimiento: '',
      Escolaridad: '',
      Genero: '',
      Foto: null,
      Direccion: '',
      Puesto: '',
      Horario: '',
      Ciudad: '',
      Credenciales: '',
    });
    setErrors({});
    setContrato({
      SalarioInicial: '',
      TipoContrato: '',
      DuracionAnios: '',
      AreaTrabajo: '',
      AreaTrabajoNombre: '', // Añadir esto para mostrar el nombre del área de trabajo en el formulario
    });
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;

    if (type === 'file') {
      setCurrentEmpleado({ ...currentEmpleado, [name]: e.target.files[0] });
    } else {
      setCurrentEmpleado({ ...currentEmpleado, [name]: value });
    }
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    setCurrentEmpleado({ ...currentEmpleado, [name]: value });
  };

  const handleContractChange = (e) => {
    const { name, value } = e.target;
    setContrato({ ...contrato, [name]: value });
  };

  const handleGenerateContract = async () => {
    const newContract = {
      SalarioInicial: contrato.SalarioInicial,
      TipoContrato: contrato.TipoContrato, // Asegúrate de que este valor es uno de los permitidos por tu modelo
      DuracionAnios: contrato.DuracionAnios,
      AreaTrabajo: parseInt(contrato.AreaTrabajo), // Convertir a entero si es necesario
      Empleado: detailEmpleado.EmpleadoID,
      FechaContratacion: new Date().toISOString().split('T')[0],
    };
  
    try {
      const response = await fetch(`${SERVER_URL}/ccp/contratacion/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newContract),
      });
  
      if (response.ok) {
        toast.success('Contrato generado correctamente.');
        closeModals();
      } else {
        const errorData = await response.json();
        console.error('Error creating contract:', errorData);
        toast.error('Error al generar el contrato.');
      }
    } catch (error) {
      console.error('Error creating contract:', error);
      toast.error('Error al generar el contrato.');
    }
  };

  const viewContracts = (empleadoID) => {
    navigate(`/contrato?empleadoID=${empleadoID}`);
  };

  return (
    <div className="empleado-container">
      <h1>Empleados</h1>
      <div className="search-filter-container">
        <div className="search-filter">
          <input
            type="text"
            placeholder="Buscar empleado..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="nuevo-btn" onClick={() => setIsModalOpen(true)}>
          + Nuevo
        </button>
      </div>
      <table className="empleado-table">
        <thead>
          <tr>
            <th className="center">ID</th>
            <th className="center">Nombre</th>
            <th className="center">Fecha Nacimiento</th>
            <th className="center">Género</th>
            <th className="center">Escolaridad</th>
            <th className="center">Puesto</th>
            <th className="center">Horario</th>
            <th className="center">Ciudad</th>
            <th className="center">Estatus</th>
            <th className="center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredEmpleados.map((empleado) => (
            <tr key={empleado.EmpleadoID}>
              <td className="center">{empleado.EmpleadoID}</td>
              <td className="center">
                <div className="empleado-info">
                  {empleado.Foto ? (
                    <img src={empleado.Foto} className="empleado-foto" />
                  ) : (
                    <img src={usuarioDefault} alt="Foto del empleado" className="empleado-foto" />
                  )}
                  {empleado ? `${empleado.NombrePila} ${empleado.ApellidoPat}` : ''}
                </div>
              </td>
              <td className="center">{empleado.FechaNacimiento}</td>
              <td className="center">{empleado.Genero}</td>
              <td className="center">
                {escolaridades.find(e => e.EscolaridadID === empleado.Escolaridad)?.Descripcion || 'No definido'}
              </td>
              <td className="center">
                {puestos.find(p => p.PuestoID === empleado.Puesto)?.Nombre || 'No definido'}
              </td>
              <td className="center">
                {horarios.find(h => h.HorarioID === empleado.Horario)?.Dias || 'No definido'}
              </td>
              <td className="center">
                {ciudades.find(c => c.CiudadID === empleado.Ciudad)?.Nombre || 'No definido'}
              </td>
              <td className="center">
                {credenciales.find(c => c.CredencialID === empleado.Credenciales)?.Estado || 'No definido'}
              </td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={() => openEditModal(empleado)}>
                  <img src={lapiz} alt="Editar" />
                </button>
                <button className="delete-btn" onClick={() => openDeleteModal(empleado)}>
                  <img src={basura} alt="Eliminar" />
                </button>
                <button className="detail-btn" onClick={() => openDetailModal(empleado)}>
                  <img src={detail} alt="Detail" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Modal para Crear/Editar Empleado */}
      <Modal isOpen={isModalOpen} onClose={closeModals}>
        <h2>{isEditing ? 'Editar Empleado' : 'Nuevo Empleado'}</h2>
        <form>
          <label>
            Nombre:
            <input
              type="text"
              name="NombrePila"
              value={currentEmpleado.NombrePila}
              onChange={handleInputChange}
            />
            {errors.NombrePila && <div className="error-message">{errors.NombrePila}</div>}
          </label>
          <label>
            Apellido Paterno:
            <input
              type="text"
              name="ApellidoPat"
              value={currentEmpleado.ApellidoPat}
              onChange={handleInputChange}
            />
            {errors.ApellidoPat && <div className="error-message">{errors.ApellidoPat}</div>}
          </label>
          <label>
            Apellido Materno:
            <input
              type="text"
              name="ApellidoMat"
              value={currentEmpleado.ApellidoMat}
              onChange={handleInputChange}
            />
            {errors.ApellidoMat && <div className="error-message">{errors.ApellidoMat}</div>}
          </label>
          <label>
            Fecha de Nacimiento:
            <input
              type="date"
              name="FechaNacimiento"
              value={currentEmpleado.FechaNacimiento}
              onChange={handleInputChange}
            />
            {errors.FechaNacimiento && <div className="error-message">{errors.FechaNacimiento}</div>}
          </label>
          <label>
            Género:
            <select
              name="Genero"
              value={currentEmpleado.Genero}
              onChange={handleSelectChange}
            >
              <option value="">Seleccionar</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
            </select>
            {errors.Genero && <div className="error-message">{errors.Genero}</div>}
          </label>
          <label>
            Escolaridad:
            <select
              name="Escolaridad"
              value={currentEmpleado.Escolaridad}
              onChange={handleSelectChange}
            >
              <option value="">Seleccionar</option>
              {escolaridades.map(e => (
                <option key={e.EscolaridadID} value={e.EscolaridadID}>
                  {e.Descripcion}
                </option>
              ))}
            </select>
            {errors.Escolaridad && <div className="error-message">{errors.Escolaridad}</div>}
          </label>
          <label>
            Dirección:
            <input
              type="text"
              name="Direccion"
              value={currentEmpleado.Direccion}
              onChange={handleInputChange}
            />
            {errors.Direccion && <div className="error-message">{errors.Direccion}</div>}
          </label>
          <label>
            Puesto:
            <select
              name="Puesto"
              value={currentEmpleado.Puesto}
              onChange={handleSelectChange}
            >
              <option value="">Seleccionar</option>
              {puestos.map(p => (
                <option key={p.PuestoID} value={p.PuestoID}>
                  {p.Nombre}
                </option>
              ))}
            </select>
            {errors.Puesto && <div className="error-message">{errors.Puesto}</div>}
          </label>
          <label>
            Horario:
            <select
              name="Horario"
              value={currentEmpleado.Horario}
              onChange={handleSelectChange}
            >
              <option value="">Seleccionar</option>
              {horarios.map(h => (
                <option key={h.HorarioID} value={h.HorarioID}>
                  {h.Dias}
                </option>
              ))}
            </select>
            {errors.Horario && <div className="error-message">{errors.Horario}</div>}
          </label>
          <label>
            Ciudad:
            <select
              name="Ciudad"
              value={currentEmpleado.Ciudad}
              onChange={handleSelectChange}
            >
              <option value="">Seleccionar</option>
              {ciudades.map(c => (
                <option key={c.CiudadID} value={c.CiudadID}>
                  {c.Nombre}
                </option>
              ))}
            </select>
            {errors.Ciudad && <div className="error-message">{errors.Ciudad}</div>}
          </label>
          <label>
            Credenciales:
            {isEditing ? (
              <input
                type="text"
                name="Credenciales"
                value={
                  credenciales.find(c => c.CredencialID === currentEmpleado.Credenciales)?.Usuario || 'No definido'
                }
                readOnly
              />
            ) : (
              <select
                name="Credenciales"
                value={currentEmpleado.Credenciales}
                onChange={handleSelectChange}
              >
                <option value="">Seleccionar</option>
                {credencialesDisponibles.map(c => (
                  <option key={c.CredencialID} value={c.CredencialID}>
                    {c.Usuario}
                  </option>
                ))}
              </select>
            )}
            {errors.Credenciales && <div className="error-message">{errors.Credenciales}</div>}
          </label>


          <label>
            Foto:
            <input
              type="file"
              name="Foto"
              onChange={handleInputChange}
            />
          </label>
          <div className="modal-buttons">
            <button type="button" onClick={isEditing ? handleUpdate : handleCreate} className="register-btn">
              {isEditing ? 'Actualizar' : 'Crear'}
            </button>
            <button type="button" onClick={closeModals} className="cancel-btn">Cancelar</button>
          </div>
        </form>
      </Modal>

      {/* Modal para Eliminar Empleado */}
      <Modal isOpen={isDeleteModalOpen} onClose={closeModals}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro de que quieres eliminar al empleado {deleteEmpleadoName}?</p>
        <div className="modal-buttons">
          <button onClick={handleDelete} className="register-btn">Eliminar</button>
          <button onClick={closeModals} className="cancel-btn">Cancelar</button>
        </div>
      </Modal>

      {/* Modal para Detalle de Empleado */}
      <Modal isOpen={isDetailModalOpen} onClose={closeModals}>
        <h2>Detalles del Empleado</h2>
        {detailEmpleado && (
          <div>
            <p><strong>ID:</strong> {detailEmpleado.EmpleadoID}</p>
            <p><strong>Nombre:</strong> {detailEmpleado.NombrePila}</p>
            <p><strong>Apellido Paterno:</strong> {detailEmpleado.ApellidoPat}</p>
            <p><strong>Apellido Materno:</strong> {detailEmpleado.ApellidoMat}</p>
            <p><strong>Fecha de Nacimiento:</strong> {detailEmpleado.FechaNacimiento}</p>
            <p><strong>Género:</strong> {detailEmpleado.Genero}</p>
            <p><strong>Escolaridad:</strong> {escolaridades.find(e => e.EscolaridadID === detailEmpleado.Escolaridad)?.Descripcion || 'No definido'}</p>
            <p><strong>Dirección:</strong> {detailEmpleado.Direccion}</p>
            <p><strong>Puesto:</strong> {puestos.find(p => p.PuestoID === detailEmpleado.Puesto)?.Nombre || 'No definido'}</p>
            <p><strong>Horario:</strong> {horarios.find(h => h.HorarioID === detailEmpleado.Horario)?.Dias || 'No definido'}</p>
            <p><strong>Ciudad:</strong> {ciudades.find(c => c.CiudadID === detailEmpleado.Ciudad)?.Nombre || 'No definido'}</p>
            <p><strong>Credenciales:</strong> {credenciales.find(c => c.CredencialID === detailEmpleado.Credenciales)?.Usuario || 'No definido'}</p>
            {detailEmpleado.Foto && <img src={detailEmpleado.Foto} alt="Foto" className="foto" />}
          </div>
        )}
        <div className="modal-buttons">
          {hasContract ? (
            <button className="modal-button ver-contrato-btn" onClick={() => viewContracts(detailEmpleado.EmpleadoID)}>Ver Contrato</button>
          ) : (
            <button className="modal-button generar-contrato-btn" onClick={() => openContractModal(detailEmpleado)}>Generar Contrato</button>
          )}
          <button className="modal-button cancel-btn" onClick={closeModals}>Cerrar</button>
        </div>
      </Modal>


      {/* Modal para Generar Contrato */}
      <Modal isOpen={isContractModalOpen} onClose={closeModals}>
        <h2>Generar Contrato</h2>
        <form>
          <label>
            Salario Inicial:
            <input
              type="text"
              name="SalarioInicial"
              value={contrato.SalarioInicial}
              readOnly
            />
          </label>
          <label>
            Tipo de Contrato:
            <select
              name="TipoContrato"
              value={contrato.TipoContrato}
              onChange={handleContractChange}
            >
              <option value="">Seleccionar</option>
              <option value="Obra o labor">Obra o labor</option>
              <option value="Termino fijo">Término fijo</option>
              <option value="Termino indefinido">Término indefinido</option>
              <option value="Aprendizaje">Aprendizaje</option>
              <option value="Temporal">Temporal</option>
            </select>
          </label>
          <label>
            Duración del Contrato (años):
            <input
              type="number"
              name="DuracionAnios"
              value={contrato.DuracionAnios}
              onChange={handleContractChange}
            />
          </label>
          <label>
            Área de Trabajo:
            <input
              type="text"
              name="AreaTrabajoNombre"
              value={contrato.AreaTrabajoNombre}
              readOnly
            />
          </label>
          <div className="modal-buttons">
            <button type="button" className="modal-button generar-contrato-btn" onClick={handleGenerateContract}>Generar</button>
            <button type="button" className="modal-button cancel-btn" onClick={closeModals}>Cancelar</button>
          </div>
        </form>
      </Modal>

      <ToastContainer />
    </div>
  );
};

export default EmpleadoPageCrud;
