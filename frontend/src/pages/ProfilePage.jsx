import React, { useEffect, useState } from 'react';
import { fetchEmpleadoById } from '../api/empleado';
import { fetchAreas } from '../api/area-trabajo';
import { fetchDepartamentos } from '../api/departamento';
import { fetchPuestos } from '../api/puesto';
import { fetchHorarios } from '../api/horario';
import { fetchCiudades, fetchCiudadById } from '../api/ciudad'; // Importa fetchCiudadById
import { fetchEstadoById } from '../api/estado'; // Importa fetchEstadoById
import { fetchPaisById } from '../api/pais'; // Importa fetchPaisById
import { fetchCredenciales } from '../api/credenciales';
import { fetchEscolaridades } from '../api/Escolaridad';
import { useParams, Link } from 'react-router-dom';
import usuario from '../assets/usuario.png';
import lapiz from '../assets/Lapiz.png';
import '../css/PerfilPage.css';

const ProfilePage = () => {
  const { id } = useParams();
  const [empleado, setEmpleado] = useState(null);
  const [areas, setAreas] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [puestos, setPuestos] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [ciudades, setCiudades] = useState([]);
  const [credenciales, setCredenciales] = useState([]);
  const [escolaridades, setEscolaridades] = useState([]);
  const [ciudadEstadoPais, setCiudadEstadoPais] = useState('No definido');

  useEffect(() => {
    const loadEmpleado = async () => {
      try {
        const data = await fetchEmpleadoById(id);
        setEmpleado(data);
        if (data.Ciudad) {
          const ciudadData = await fetchCiudadById(data.Ciudad);
          const estadoData = await fetchEstadoById(ciudadData.Estado);
          const paisData = await fetchPaisById(estadoData.Pais);
          setCiudadEstadoPais(`${ciudadData.Nombre}, ${estadoData.Nombre}, ${paisData.Nombre}`);
        }
      } catch (error) {
        console.error('Error fetching empleado:', error);
      }
    };

    loadEmpleado();
  }, [id]);

  useEffect(() => {
    loadAreas();
    loadDepartamentos();
    loadPuestos();
    loadHorarios();
    loadCiudades();
    loadCredenciales();
    loadEscolaridades();
  }, []);

  const loadAreas = async () => {
    try {
      const data = await fetchAreas();
      setAreas(data);
    } catch (error) {
      console.error('Error fetching areas:', error);
    }
  };

  const loadDepartamentos = async () => {
    try {
      const data = await fetchDepartamentos();
      setDepartamentos(data);
    } catch (error) {
      console.error('Error fetching departamentos:', error);
    }
  };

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

  const formatFecha = (fecha) => {
    const date = new Date(fecha);
    date.setDate(date.getDate() + 1); // Sumar un día a la fecha
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatFechaRegistro = (fecha) => {
    const date = new Date(fecha);
    date.setDate(date.getDate());
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (!empleado) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="perfil-container">
      <h2>Perfil de Empleado</h2>
      <div className="perfil-card">
        <div className="perfil-photo">
          <img
            src={empleado.Foto || usuario}
            alt="Foto del Empleado"
            className="perfil-foto"
          />
          <h3>{empleado.NombrePila} {empleado.ApellidoPat}</h3>
          <p>{credenciales.find(c => c.CredencialID === empleado.Credenciales)?.Correo || 'No definido'}</p>
          <div className="perfil-boton">
            <Link to={`/edit-profile/${empleado.EmpleadoID}`} className="boton-editar">
              <img src={lapiz} alt="Editar" className="boton-icono" />
              Editar
            </Link>
          </div>
        </div>
        <div className="perfil-info">
          <div className="info-section">
            <h3>Datos Personales</h3>
            <p><strong>Nombre completo:</strong> {empleado.NombrePila} {empleado.ApellidoPat} {empleado.ApellidoMat}</p>
            <p><strong>Fecha de nacimiento:</strong> {formatFecha(empleado.FechaNacimiento)}</p>
            <p><strong>Género:</strong> {empleado.Genero}</p>
            <p><strong>Escolaridad:</strong> {escolaridades.find(e => e.EscolaridadID === empleado.Escolaridad)?.Descripcion || 'No definido'}</p>
            <p><strong>Teléfono:</strong> {credenciales.find(c => c.CredencialID === empleado.Credenciales)?.Telefono || 'No definido'}</p>
            <p><strong>Ciudad:</strong> {ciudadEstadoPais}</p>
            <p><strong>Dirección:</strong> {empleado.Direccion}</p>
          </div>
          <div className="info-section2">
            <h3>Datos Empresariales</h3>
            <p><strong>Área de Trabajo:</strong> {areas.find(a => a.AreaID === empleado.AreaTrabajo)?.Nombre || 'No definido'}</p>
            <p><strong>Departamento:</strong> {departamentos.find(d => d.id === empleado.Departamento)?.Nombre || 'No definido'}</p>
            <p><strong>Puesto:</strong> {puestos.find(p => p.PuestoID === empleado.Puesto)?.Nombre || 'No definido'}</p>
            <p><strong>Horario:</strong> {horarios.find(h => h.HorarioID === empleado.Horario)?.Dias || 'No definido'}</p>
            <p><strong>Fecha de Registro:</strong> {empleado.FechaRegistro ? formatFechaRegistro(empleado.FechaRegistro) : 'No definido'}</p>
            <p><strong>Usuario:</strong> {credenciales.find(c => c.CredencialID === empleado.Credenciales)?.Usuario || 'No definido'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
