import React, { useEffect, useState } from 'react';
import { fetchEmpleadoById, updateEmpleado } from '../api/empleado';
import { fetchPuestos } from '../api/puesto';
import { fetchHorarios } from '../api/horario';
import { fetchCiudades } from '../api/ciudad';
import { fetchCredenciales } from '../api/credenciales';
import { fetchEscolaridades } from '../api/Escolaridad';
import { useParams, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/EditProfilePage.css';

const EditProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [empleado, setEmpleado] = useState({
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
  const [fotoActual, setFotoActual] = useState(null);
  const [errors, setErrors] = useState({});
  const [puestos, setPuestos] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [ciudades, setCiudades] = useState([]);
  const [credenciales, setCredenciales] = useState([]);
  const [escolaridades, setEscolaridades] = useState([]);

  useEffect(() => {
    const loadEmpleado = async () => {
      try {
        const data = await fetchEmpleadoById(id);
        setEmpleado(data);
        setFotoActual(data.Foto);
      } catch (error) {
        console.error('Error fetching empleado:', error);
      }
    };

    loadEmpleado();
  }, [id]);

  useEffect(() => {
    loadPuestos();
    loadHorarios();
    loadCiudades();
    loadCredenciales();
    loadEscolaridades();
  }, []);

  const loadPuestos = async () => {
    try {
      const data = await fetchPuestos();
      setPuestos(data);
    } catch (error) {
      console.error('Error fetching puestos:', error);
    }
  };

  const loadHorarios = async () => {
    try {
      const data = await fetchHorarios();
      setHorarios(data);
    } catch (error) {
      console.error('Error fetching horarios:', error);
    }
  };

  const loadCiudades = async () => {
    try {
      const data = await fetchCiudades();
      setCiudades(data);
    } catch (error) {
      console.error('Error fetching ciudades:', error);
    }
  };

  const loadCredenciales = async () => {
    try {
      const data = await fetchCredenciales();
      setCredenciales(data);
    } catch (error) {
      console.error('Error fetching credenciales:', error);
    }
  };

  const loadEscolaridades = async () => {
    try {
      const data = await fetchEscolaridades();
      setEscolaridades(data);
    } catch (error) {
      console.error('Error fetching escolaridades:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;

    if (type === 'file') {
      setEmpleado({ ...empleado, [name]: e.target.files[0] });
    } else {
      setEmpleado({ ...empleado, [name]: value });
    }
  };

  const handleUpdate = async () => {
    const formData = new FormData();
    Object.keys(empleado).forEach(key => {
      if (key === 'Foto' && empleado[key] instanceof File) {
        formData.append(key, empleado[key]);
      } else if (key !== 'Foto') {
        formData.append(key, empleado[key]);
      }
    });

    try {
      const updatedEmpleado = await updateEmpleado(id, formData);
      toast.success('Perfil actualizado correctamente.');

      const existingEmpleado = JSON.parse(localStorage.getItem('employee')) || {};
      const mergedEmpleado = { ...existingEmpleado, ...updatedEmpleado };
      localStorage.setItem('employee', JSON.stringify(mergedEmpleado));

      if (!empleado.Foto) {
        setEmpleado(prevState => ({ ...prevState, Foto: existingEmpleado.Foto }));
      }

      navigate(`/profile/${id}`);
    } catch (error) {
      console.error('Error updating empleado:', error);
      toast.error('Error al actualizar el perfil.');
      setErrors(error.response?.data || {});
    }
  };

  return (
    <div className="perfil-container">
      <h2>Editar Perfil</h2>
      <form className="perfil-form">
        <div className="foto-section">
          <label>
            Foto Actual:
            <br />
            {fotoActual && <img src={fotoActual} alt="Foto Actual" className="foto-actual" />}
          </label>
          <label>
            <br />
            Nueva Foto:
            <br />
            <input
              type="file"
              name="Foto"
              onChange={handleInputChange}
            />
          </label>
        </div>
        <div className="profile-section">
          <label>
            Nombre:
            <input
              type="text"
              name="NombrePila"
              value={empleado.NombrePila}
              onChange={handleInputChange}
            />
            {errors.NombrePila && <div className="error-message">{errors.NombrePila}</div>}
          </label>
          <label>
            Ciudad:
            <select
              name="Ciudad"
              value={empleado.Ciudad}
              onChange={handleInputChange}
            >
              <option value="">Seleccionar Ciudad</option>
              {ciudades.map((ciudad) => (
                <option key={ciudad.CiudadID} value={ciudad.CiudadID}>
                  {ciudad.Nombre}
                </option>
              ))}
            </select>
            {errors.Ciudad && <div className="error-message">{errors.Ciudad}</div>}
          </label>
          <label>
            Apellido Paterno:
            <input
              type="text"
              name="ApellidoPat"
              value={empleado.ApellidoPat}
              onChange={handleInputChange}
            />
            {errors.ApellidoPat && <div className="error-message">{errors.ApellidoPat}</div>}
          </label>
          <label>
            Horario:
            <select
              name="Horario"
              value={empleado.Horario}
              onChange={handleInputChange}
            >
              <option value="">Seleccionar Horario</option>
              {horarios.map((horario) => (
                <option key={horario.HorarioID} value={horario.HorarioID}>
                  {horario.Dias}
                </option>
              ))}
            </select>
            {errors.Horario && <div className="error-message">{errors.Horario}</div>}
          </label>
          <label>
            Apellido Materno:
            <input
              type="text"
              name="ApellidoMat"
              value={empleado.ApellidoMat}
              onChange={handleInputChange}
            />
            {errors.ApellidoMat && <div className="error-message">{errors.ApellidoMat}</div>}
          </label>
          <label>
            Puesto:
            <select
              name="Puesto"
              value={empleado.Puesto}
              onChange={handleInputChange}
            >
              <option value="">Seleccionar Puesto</option>
              {puestos.map((puesto) => (
                <option key={puesto.PuestoID} value={puesto.PuestoID}>
                  {puesto.Nombre}
                </option>
              ))}
            </select>
            {errors.Puesto && <div className="error-message">{errors.Puesto}</div>}
          </label>
          <label>
            Fecha de Nacimiento:
            <input
              type="date"
              name="FechaNacimiento"
              value={empleado.FechaNacimiento}
              onChange={handleInputChange}
            />
            {errors.FechaNacimiento && <div className="error-message">{errors.FechaNacimiento}</div>}
          </label>
          <label>
            Escolaridad:
            <select
              name="Escolaridad"
              value={empleado.Escolaridad}
              onChange={handleInputChange}
            >
              <option value="">Seleccionar Escolaridad</option>
              {escolaridades.map((escolaridad) => (
                <option key={escolaridad.EscolaridadID} value={escolaridad.EscolaridadID}>
                  {escolaridad.Descripcion}
                </option>
              ))}
            </select>
            {errors.Escolaridad && <div className="error-message">{errors.Escolaridad}</div>}
          </label>
          <label>
            Género:
            <select
              name="Genero"
              value={empleado.Genero}
              onChange={handleInputChange}
            >
              <option value="">Seleccionar</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
            </select>
            {errors.Genero && <div className="error-message">{errors.Genero}</div>}
          </label>
          {/* <label>
            Credenciales:
            <input
              type="text"
              name="Credenciales"
              value={credenciales.find(c => c.CredencialID === empleado.Credenciales)?.Usuario || 'No definido'}
              onChange={handleInputChange}
            />
            {errors.Credenciales && <div className="error-message">{errors.Credenciales}</div>}
          </label> */}
          <label>
            Dirección:
            <input
              type="text"
              name="Direccion"
              value={empleado.Direccion}
              onChange={handleInputChange}
            />
            {errors.Direccion && <div className="error-message">{errors.Direccion}</div>}
          </label>
        </div>
        <div className="modal-buttons">
          <button type="button" onClick={() => navigate(-1)} className="cancel-btn-profile">Cancelar</button>
          <button type="button" onClick={handleUpdate} className="register-btn">Actualizar</button>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default EditProfilePage;
