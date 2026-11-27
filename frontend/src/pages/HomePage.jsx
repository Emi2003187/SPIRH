import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchEmpleados, fetchCredenciales, fetchDepartamento } from '../api/hp';
import empleadoIcon from '../assets/empleado.png';
import asistenciaIcon from '../assets/prenomina.png';
import contratoIcon from '../assets/contratos.png';
import informeIcon from '../assets/reportes.png';
import '../css/HomePage.css';
import '../css/EmpleadosPage.css';

const Home = () => {
  const [employeeCount, setEmployeeCount] = useState(0);
  const [activeAccessCount, setActiveAccessCount] = useState(0);
  const [departmentCount, setDepartmentCount] = useState(0);
  const employee = JSON.parse(localStorage.getItem('employee') || 'null');
  const fullName = employee ? `${employee.NombrePila} ${employee.ApellidoPat}` : 'Usuario';

  useEffect(() => {
    const loadDashboardData = async () => {
      const [employeesResult, credentialsResult, departmentsResult] = await Promise.allSettled([
        fetchEmpleados(),
        fetchCredenciales(),
        fetchDepartamento(),
      ]);

      if (employeesResult.status === 'fulfilled') setEmployeeCount(employeesResult.value.length);
      if (credentialsResult.status === 'fulfilled') {
        setActiveAccessCount(credentialsResult.value.filter(({ Estado }) => Estado === 'Activo').length);
      }
      if (departmentsResult.status === 'fulfilled') setDepartmentCount(departmentsResult.value.length);
    };

    loadDashboardData();
  }, []);

  return (
    <main className="home-container empleados-container">
      <h1 className="empleados-title">Inicio</h1>
      <section className="home-welcome">
        <h2>Bienvenido, <span className="name-home">{fullName}</span></h2>
        <p>Selecciona una opción para comenzar.</p>
      </section>

      <section className="dashboard-summary" aria-label="Resumen general">
        <span><strong>{employeeCount}</strong> empleados</span>
        <span><strong>{activeAccessCount}</strong> accesos activos</span>
        <span><strong>{departmentCount}</strong> departamentos</span>
      </section>

      <section className="home-actions">
        <div className="empleados-subtitle">Accesos rápidos</div>
        <div className="empleados-grid">
          <Link to="/empleados" className="empleados-card home-action-card">
            <img src={empleadoIcon} alt="" />
            <h2>Empleados</h2>
            <p>Consulta el personal registrado</p>
          </Link>
          <Link to="/empleados/Asistencia" className="empleados-card home-action-card">
            <img src={asistenciaIcon} alt="" />
            <h2>Asistencias</h2>
            <p>Revisa entradas y horarios</p>
          </Link>
          <Link to="/contrato" className="empleados-card home-action-card">
            <img src={contratoIcon} alt="" />
            <h2>Contratos</h2>
            <p>Consulta la información laboral</p>
          </Link>
          <Link to="/informe" className="empleados-card home-action-card">
            <img src={informeIcon} alt="" />
            <h2>Informes</h2>
            <p>Revisa los reportes disponibles</p>
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Home;
