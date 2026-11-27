import React from 'react';
import { Link } from 'react-router-dom';
import '../css/PreNominaPage.css';

const Prenomina = () => {
  return (
    <div className="prenomina-container">
      <h1 className='nominaP'>Pre-nomina Page</h1>
      <div className='preText'>
        ¿Qué desea realizar en pre-nomina?
      </div>
      <div className="prenomina-content">
        <Link to="/prenomina/hpagos" className="text-box">
          <h2>Historial de pagos</h2>
        </Link>
        <Link to="/prenomina/genpagos" className="text-box">
          <h2>Generar Pagos</h2>
        </Link>
      </div>
    </div>
  );
};

export default Prenomina;
