import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';  
import '../css/menu.css';
import lineasImg from '../assets/lista.png'; 
import Usuario from '../assets/empleado.png'; 
import area from '../assets/area.png';
import departamentos from '../assets/departamentos.png';
import tareas from '../assets/tareas.png';
import Capacitaciones from '../assets/capacitacion.png';
import reportes from '../assets/reportes.png';
import contratacion from '../assets/contratos.png';
import prenomina from '../assets/prenomina.png';
import cerrarSesion from '../assets/cerrar-sesion.png';
import candado from '../assets/candado.png';
import homeIcon from '../assets/home.svg';

const Menu = () => {
  const [activeItem, setActiveItem] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate(); 

  const menuItems = [
    { name: "", image: lineasImg }, 
    { name: 'Inicio', image: homeIcon, route: '/' },
    { name: 'Notificaciones', image: reportes, route: '/notificaciones'},
    { name: 'Empleados', image: Usuario, route: '/empleados' },
    { name: 'Asistencias', image: prenomina, route: '/asistencias' },
    { name: 'Áreas de trabajo', image: area, route: '/areatrabajo'},
    { name: 'Departamentos', image: departamentos, route: '/departamento' },
    { name: 'Tareas', image: tareas, route: '/tarea' },
    { name: 'Capacitaciones', image: Capacitaciones, route: '/capacitacion' },
    { name: 'Evaluaciones', image: Capacitaciones, route: '/evaluacion' },
    { name: 'Informes', image: reportes, route: '/informe' },
    { name: 'Proyectos', image: contratacion, route: '/proyecto'},
    { name: 'Contratos', image: contratacion, route: '/contrato'},
    { name: 'Documentos', image: contratacion, route: '/documento'},
    { name: 'Pre nómina', image: prenomina, route: '/prenomina'},
    { name: 'Permisos de acceso', image: candado, route: '/administracion/permisos'},
    { name: 'Accesos', image: candado, route: '/administracion/accesos'},
    { name: 'Cerrar sesión', image: cerrarSesion, route: '/login'}
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.sidebar')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // const handleToggleMenu = () => {
  //   setIsOpen(!isOpen);
  // };

  const handleItemClick = (item) => {
    setActiveItem(item.name);
    if (item.name === '') { 
      setIsOpen(!isOpen);
    }
    if (item.route) {  
      navigate(item.route);
    }
  };

  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`}>
      {/* <div className="sidebar-toggle" onClick={handleToggleMenu}> */}
        {/* <i className="fa fa-bars"></i> */}
      {/* </div> */}
      <div className="sidebar-inner">
        {menuItems.map(item => (
          <div
            key={item.name}
            className={`menu-item ${activeItem === item.name ? 'active' : ''}`}
            onClick={() => handleItemClick(item)}
          >
            {item.image ? (
              <img
                src={item.image}
                alt={item.name}
                className={`menu-icon ${item.name === 'Inicio' ? 'home-icon' : ''}`}
              />
            ) : null}
            <span>{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Menu;
