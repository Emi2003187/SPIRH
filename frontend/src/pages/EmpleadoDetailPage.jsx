import React, { useEffect, useState } from 'react';
import { fetchEmpleadoById } from '../api/empleado';
import { fetchAreas } from '../api/area-trabajo';
import { fetchDepartamentos } from '../api/departamento';
import { fetchPuestos } from '../api/puesto';
import { fetchHorarios } from '../api/horario';
import { fetchCiudades } from '../api/ciudad';
import { fetchCredenciales } from '../api/credenciales';
import { fetchEscolaridades } from '../api/Escolaridad';
import { fetchTareas } from '../api/tarea';
import { fetchProyectos } from '../api/proyecto';
import { fetchCapacitacion } from '../api/capacitacion';
import { fetchEmpleadosProyectoByID } from '../api/empleadoProyecto';
import { fetchEmpleadosCapacitacionByID } from '../api/empleadoCapacitacion';
import { fetchEvaluaciones } from '../api/evaluacion';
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
  const [tareas, setTareas] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [capacitaciones, setCapacitaciones] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);

  useEffect(() => {
    const loadEmpleado = async () => {
      try {
        const data = await fetchEmpleadoById(id);
        setEmpleado(data);
      } catch (error) {
        console.error('Error fetching empleado:', error);
      }
    };

    const loadData = async () => {
      try {
        const [
          areasData,
          departamentosData,
          puestosData,
          horariosData,
          ciudadesData,
          credencialesData,
          escolaridadesData,
          tareasData,
          proyectosData,
          capacitacionesData,
          evaluacionesData
        ] = await Promise.all([
          fetchAreas(),
          fetchDepartamentos(),
          fetchPuestos(),
          fetchHorarios(),
          fetchCiudades(),
          fetchCredenciales(),
          fetchEscolaridades(),
          fetchTareas(),
          fetchProyectos(),
          fetchCapacitacion(),
          fetchEvaluaciones()
        ]);

        setAreas(areasData);
        setDepartamentos(departamentosData);
        setPuestos(puestosData);
        setHorarios(horariosData);
        setCiudades(ciudadesData);
        setCredenciales(credencialesData);
        setEscolaridades(escolaridadesData);
        setTareas(tareasData.filter(tarea => tarea.EmpleadoID === parseInt(id)));

        const proyectosEmpleado = await fetchEmpleadosProyectoByID(id);
        const proyectosFiltrados = proyectosData.filter(proyecto =>
          proyectosEmpleado.some(pe => pe.Proyecto === proyecto.ProyectoID)
        );
        setProyectos(proyectosFiltrados);

        const capacitacionesEmpleado = await fetchEmpleadosCapacitacionByID(id);
        const capacitacionesFiltradas = capacitacionesData.filter(capacitacion =>
          capacitacionesEmpleado.some(ce => ce.Capacitacion === capacitacion.CapacitacionID)
        );
        setCapacitaciones(capacitacionesFiltradas);

        setEvaluaciones(evaluacionesData.filter(evaluacion => evaluacion.EmpleadoID === parseInt(id)));
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    loadEmpleado();
    loadData();
  }, [id]);

  const formatFecha = (fecha) => {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getProyectoProgress = (proyectoID) => {
    const proyecto = proyectos.find(p => p.ProyectoID === proyectoID);
    return proyecto ? proyecto.Progreso : 0;
  };

  if (!empleado) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="perfil-container">
      <h2>Detalles del Empleado</h2>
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
            <p><strong>Ciudad:</strong> {ciudades.find(c => c.CiudadID === empleado.Ciudad)?.Nombre || 'No definido'}</p>
            <p><strong>Dirección:</strong> {empleado.Direccion}</p>
          </div>
          <div className="info-section">
            <h3>Datos Empresariales</h3>
            <p><strong>Área de Trabajo:</strong> {areas.find(a => a.AreaID === empleado.AreaTrabajo)?.Nombre || 'No definido'}</p>
            <p><strong>Departamento:</strong> {departamentos.find(d => d.id === empleado.Departamento)?.Nombre || 'No definido'}</p>
            <p><strong>Puesto:</strong> {puestos.find(p => p.PuestoID === empleado.Puesto)?.Nombre || 'No definido'}</p>
            <p><strong>Horario:</strong> {horarios.find(h => h.HorarioID === empleado.Horario)?.Dias || 'No definido'}</p>
            <p><strong>Fecha de Registro:</strong> {empleado.FechaRegistro ? formatFecha(empleado.FechaRegistro) : 'No definido'}</p>
            <p><strong>Usuario:</strong> {credenciales.find(c => c.CredencialID === empleado.Credenciales)?.Usuario || 'No definido'}</p>
          </div>
          <div className="info-section1">
            <h3>Tareas</h3>
            {tareas.length > 0 ? (
              <ul>
                {tareas.map(tarea => (
                  <li key={tarea.TareaID}><p><strong> {tarea.Descripcion}</strong></p></li>
                ))}
              </ul>
            ) : (
              <p>No se encontraron tareas.</p>
            )}
          </div>
          <div className="info-section1">
            <h3>Proyectos</h3>
            {proyectos.length > 0 ? (
              <ul>
                {proyectos.map(proyecto => (
                  <li key={proyecto.ProyectoID}>
                   <p><strong>{proyecto.Nombre}</strong></p>
                    <div className="progreso-container">
                      <div
                        className="progreso-bar"
                        style={{ width: `${getProyectoProgress(proyecto.ProyectoID)}%` }}
                      />
                    </div>
                    <span className="progreso-text">{getProyectoProgress(proyecto.ProyectoID)}%</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No se encontraron proyectos.</p>
            )}
          </div>
          <div className="info-section1">
            <h3>Capacitaciones</h3>
            {capacitaciones.length > 0 ? (
              <ul>
                {capacitaciones.map(capacitacion => (
                  <li key={capacitacion.CapacitacionID}>
                    <p><strong>{capacitacion.Nombre}</strong></p>
                    <p><strong>Fecha de Inicio:</strong> {formatFecha(capacitacion.FechaInicio)}</p>
                    
                  </li>
                ))}
              </ul>
            ) : (
              <p>No se encontraron capacitaciones.</p>
            )}
          </div>
          <div className="info-section1">
            <h3>Evaluaciones</h3>
            {evaluaciones.length > 0 ? (
              <ul>
                {evaluaciones.map(evaluacion => (
                  <li key={evaluacion.EvaluacionID}>
                    <p><strong>{evaluacion.Descripcion}</strong></p>
                    <p><strong>Fecha:</strong> {formatFecha(evaluacion.Fecha)}</p>
                    <p><strong>Calificación:</strong> {evaluacion.Calificacion}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No se encontraron evaluaciones.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
