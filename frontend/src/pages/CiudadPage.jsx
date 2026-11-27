import React from 'react';
import { Link } from 'react-router-dom';
import '../css/PreNominaPage.css';

const ciudad = () => {
  return (
    <div className="prenomina-container">
      <h1 className="nominaP">PROCEDENCIA</h1>
      <div className="preText">
        ¿Qué desea realizar?
      </div>
      <div className="prenomina-content">
        <Link to="/empleados/ciudadCrud" className="text-box">
          <h2>CIUDAD</h2>
        </Link>
        <Link to="/empleados/EstadoCrud" className="text-box">
          <h2>ESTADO</h2>
        </Link>
        <Link to="/empleados/PaisCrud" className="text-box">
          <h2>PAIS</h2>
          </Link>
        </div>
      </div>
   
  );
};

export default ciudad;
