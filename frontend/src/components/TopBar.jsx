import React, { useEffect, useState } from 'react';
import '../css/TopBar.css';
import logo from '../assets/spi-rh.png';
import usuario from '../assets/usuario.png';
import flecha from '../assets/DropArrow.png';
import ojo from '../assets/ojo.png';
import lapiz from '../assets/Lapiz.png';
import cerrarSesionIcon from '../assets/cerrar-sesion.png';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCredenciales, updateCredencialesEstado } from '../api/credenciales';
import { fetchEmpleadoById } from '../api/empleado';
import { SERVER_URL } from '../../../env';
import { fetchNotificaciones } from '../api/notificaciones';

const getFotoUrl = (foto) => {
  if (!foto) return usuario;
  if (/^https?:\/\//i.test(foto)) {
    return foto.replace(/^https?:\/\/localhost:8000/i, SERVER_URL);
  }
  return `${SERVER_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const TopBar = () => {
  const [employee, setEmployee] = useState(null);
  const [credenciales, setCredenciales] = useState([]);
  const [notificaciones, setNotificaciones] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployeeFromLocalStorage = () => {
      const storedEmployee = localStorage.getItem('employee');
      if (storedEmployee) {
        const parsedEmployee = JSON.parse(storedEmployee);
        setEmployee(parsedEmployee);
        if (parsedEmployee.EmpleadoID) {
          fetchEmpleadoById(parsedEmployee.EmpleadoID)
            .then((freshEmployee) => {
              setEmployee(freshEmployee);
              localStorage.setItem('employee', JSON.stringify(freshEmployee));
            })
            .catch((error) => console.error('Error actualizando el perfil:', error));
        }
      } else {
        navigate('/login');
      }
    };

    fetchEmployeeFromLocalStorage();

    const handleStorageChange = (event) => {
      if (event.key === 'employee') {
        fetchEmployeeFromLocalStorage();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [navigate]);

  useEffect(() => {
    loadCredenciales();
  }, []);

  useEffect(() => {
    if (!employee?.EmpleadoID) return undefined;
    const loadNotificaciones = async () => {
      try {
        setNotificaciones(await fetchNotificaciones(employee.EmpleadoID));
      } catch (error) {
        console.error('Error cargando notificaciones:', error);
      }
    };
    loadNotificaciones();
    const interval = window.setInterval(loadNotificaciones, 60000);
    return () => window.clearInterval(interval);
  }, [employee?.EmpleadoID]);

  const loadCredenciales = async () => {
    try {
      const data = await fetchCredenciales();
      setCredenciales(data);
    } catch (error) {
      console.error('Error fetching credenciales:', error);
    }
  };

  const handleLogout = async () => {
    if (employee) {
      try {
        // Actualiza el estado de las credenciales a 'Inactivo'
        await updateCredencialesEstado(employee.Credenciales, 'Inactivo');
      } catch (error) {
        console.error('Error updating credenciales:', error);
      }
    }
    // Limpia el almacenamiento local y redirige al usuario
    localStorage.removeItem('employee');
    navigate('/login');
  };

  return (
    <div className="topbar">
      <div className="logo-section">
        <img src={logo} alt="Logo" className="logo" />
        <Link to="/">
          <span className="title">SPI RH</span>
        </Link>
      </div>
      <div className="user-info">
        <div className="notification-center">
        <button type="button" className="notification-bell" aria-label="Ver notificaciones" onClick={() => setShowNotifications((value) => !value)}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
          {notificaciones.filter((item) => !item.Leida).length > 0 && <b>{notificaciones.filter((item) => !item.Leida).length}</b>}
        </button>
        {showNotifications && <div className="notification-popover">
          <div className="notification-popover-header"><strong>Notificaciones</strong><Link to="/notificaciones" onClick={() => setShowNotifications(false)}>Ver todas</Link></div>
          {notificaciones.length === 0 ? <p className="notification-popover-empty">No hay notificaciones.</p> : notificaciones.slice(0, 4).map((item) => <Link key={item.NotificacionID} to={item.Url || '/notificaciones'} className={`notification-popover-item ${item.Leida ? 'read' : ''}`} onClick={() => setShowNotifications(false)}><span className={`notification-dot ${item.Prioridad}`} /><span><strong>{item.Titulo}</strong><small>{item.Mensaje}</small></span></Link>)}
        </div>}
        </div>
        <img
          src={getFotoUrl(employee?.Foto)}
          alt="User"
          className="user-avatar"
          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = usuario; }}
        />
        <span className="user-name">{credenciales.find(c => c.CredencialID === employee.Credenciales)?.Usuario || 'user'}</span>
        <img src={flecha} alt="Flecha" className="dropdown-icon" />
        <div className="user-menu">
          <Link to={employee ? `/profile/${employee.EmpleadoID}` : ""}>
            <div className="menu-item">
              <img src={ojo} alt="Ver perfil" />
              Ver perfil
            </div>
          </Link>
          <Link to={employee ? `/edit-profile/${employee.EmpleadoID}` : ""}>
            <div className="menu-item">
              <img src={lapiz} alt="Editar perfil" />
              Editar perfil
            </div>
          </Link>
          <hr className="hr-separator" />
          <Link to="/login" onClick={handleLogout} className="menu-item">
            <img src={cerrarSesionIcon} alt="Cerrar sesión" />
            Cerrar sesión
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
