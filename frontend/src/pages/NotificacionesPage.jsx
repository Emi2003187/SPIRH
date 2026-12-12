import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchNotificaciones, marcarNotificacionLeida, marcarTodasLeidas } from '../api/notificaciones';
import '../css/NotificacionesPage.css';

const NotificacionesPage = () => {
  const navigate = useNavigate();
  const employee = JSON.parse(localStorage.getItem('employee') || 'null');
  const [notificaciones, setNotificaciones] = useState([]);
  const [filter, setFilter] = useState('todas');

  const load = async () => {
    if (!employee?.EmpleadoID) return;
    setNotificaciones(await fetchNotificaciones(employee.EmpleadoID));
  };

  useEffect(() => { load(); }, [employee?.EmpleadoID]);

  const visible = filter === 'no-leidas' ? notificaciones.filter((item) => !item.Leida) : notificaciones;
  const open = async (item) => {
    if (!item.Leida) {
      await marcarNotificacionLeida(item.NotificacionID);
      setNotificaciones((items) => items.map((current) => current.NotificacionID === item.NotificacionID ? { ...current, Leida: true } : current));
    }
    if (item.Url) navigate(item.Url);
  };

  return (
    <div className="notifications-page">
      <div className="notifications-page-header"><div><span>SEGUIMIENTO</span><h1>Notificaciones</h1><p>Revisa tareas, fechas límite y actividades importantes.</p></div><button type="button" onClick={async () => { await marcarTodasLeidas(employee?.EmpleadoID); load(); }}>Marcar todas como leídas</button></div>
      <div className="notifications-filters"><button className={filter === 'todas' ? 'active' : ''} onClick={() => setFilter('todas')}>Todas</button><button className={filter === 'no-leidas' ? 'active' : ''} onClick={() => setFilter('no-leidas')}>No leídas</button></div>
      <section className="notifications-list">
        {visible.length === 0 ? <div className="notifications-empty"><strong>No hay notificaciones</strong><span>Te avisaremos cuando haya una actividad importante.</span></div> : visible.map((item) => <button type="button" className={`notification-card ${item.Leida ? 'read' : ''}`} key={item.NotificacionID} onClick={() => open(item)}><span className={`notification-dot ${item.Prioridad}`} /><div><strong>{item.Titulo}</strong><p>{item.Mensaje}</p><small>{new Date(item.FechaCreacion).toLocaleString('es-MX')}</small></div><span className="notification-arrow">→</span></button>)}
      </section>
      <Link to="/" className="notifications-back">Volver al inicio</Link>
    </div>
  );
};

export default NotificacionesPage;
