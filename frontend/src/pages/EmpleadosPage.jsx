import React from 'react';
import { Link } from 'react-router-dom';
import '../css/EmpleadosPage.css';

const Empleados = () => {
  return (
    <main className="empleados-container">
      <h1 className="empleados-title">Empleados</h1>
      <div className="empleados-subtitle">
        ¿Qué deseas realizar?
      </div>
      <div className="empleados-grid">
        <Link to="/empleados/crud" className="empleados-card">
          <h2>Empleados</h2>
        </Link>
        <Link to="/empleados/puesto" className="empleados-card">
          <h2>Puestos</h2>
        </Link>
        <Link to="/empleados/Horario" className="empleados-card">
          <h2>Horarios</h2>
        </Link>
        <Link to="/empleados/Procedencia" className="empleados-card">
          <h2>Ciudades</h2>
        </Link>
        <Link to="/empleados/Asistencia" className="empleados-card">
          <h2>Asistencias</h2>
        </Link>
        </div>
    </main>
   
  );
};

export default Empleados;
