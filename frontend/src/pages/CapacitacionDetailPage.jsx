import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchCapacitacion } from '../api/capacitacion';
import { fetchEmpleadosCapacitacion } from '../api/empleadoCapacitacion';
import { fetchEmpleados } from '../api/empleado';
import usuario from '../assets/usuario.png';
import { SERVER_URL } from '../../../env';
import '../css/AdminDetailPages.css';

const formatDate = (value) => (
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Sin fecha'
);

const getName = (empleado) => [empleado?.NombrePila, empleado?.ApellidoPat, empleado?.ApellidoMat].filter(Boolean).join(' ').trim() || 'Personal asignado';

const photoUrl = (foto) => {
  if (!foto) return usuario;
  if (/^https?:\/\//i.test(foto)) return foto.replace(/^https?:\/\/localhost:8000/i, SERVER_URL);
  return `${SERVER_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const getProgress = (inicio, fin) => {
  if (!inicio || !fin) return 0;
  const total = new Date(`${fin}T00:00:00`) - new Date(`${inicio}T00:00:00`);
  const elapsed = Date.now() - new Date(`${inicio}T00:00:00`).getTime();
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
};

const CapacitacionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [capacitacion, setCapacitacion] = useState(null);
  const [empleados, setEmpleados] = useState([]);
  const [asignados, setAsignados] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const [capacitaciones, empleadosData, asignadosData] = await Promise.all([
        fetchCapacitacion(),
        fetchEmpleados(),
        fetchEmpleadosCapacitacion(id),
      ]);
      const found = capacitaciones.find((item) => Number(item.CapacitacionID) === Number(id));
      if (!found) {
        setHasError(true);
        return;
      }
      setCapacitacion(found);
      setEmpleados(empleadosData);
      setAsignados(asignadosData);
    } catch (error) {
      console.error('Error cargando el detalle de la capacitación:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { loadData(); }, [loadData]);

  if (isLoading) return <main className="admin-detail-page"><p className="admin-detail-feedback">Cargando detalle...</p></main>;
  if (hasError || !capacitacion) {
    return <main className="admin-detail-page"><button className="admin-detail-back" onClick={() => navigate('/capacitacion')}>← Volver a capacitaciones</button><p className="admin-detail-feedback">No se encontró la capacitación.</p></main>;
  }

  const capacitador = empleados.find((empleado) => Number(empleado.EmpleadoID) === Number(capacitacion.Capacitador));
  const progress = getProgress(capacitacion.FechaInicio, capacitacion.FechaFin);

  return (
    <main className="admin-detail-page">
      <button className="admin-detail-back" onClick={() => navigate('/capacitacion')}>← Volver a capacitaciones</button>
      <header className="admin-detail-header">
        <div><p className="admin-detail-kicker">Capacitación</p><h1>{capacitacion.Nombre}</h1></div>
        <span className="admin-detail-status">{capacitacion.Estado}</span>
      </header>

      <section className="admin-detail-summary">
        <div><span>Facilitador</span><strong>{getName(capacitador)}</strong></div>
        <div><span>Periodo</span><strong>{formatDate(capacitacion.FechaInicio)} — {formatDate(capacitacion.FechaFin)}</strong></div>
      </section>

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading"><div><p className="admin-detail-kicker">Seguimiento</p><h2>Duración</h2></div><strong>{progress}%</strong></div>
        <div className="admin-detail-progress"><span style={{ width: `${progress}%` }} /></div>
      </section>

      <section className="admin-detail-section admin-detail-description">
        <p className="admin-detail-kicker">Descripción</p>
        <p>{capacitacion.Descripcion}</p>
        {capacitacion.Comentarios && <p className="admin-detail-note">{capacitacion.Comentarios}</p>}
      </section>

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading"><div><p className="admin-detail-kicker">Participantes</p><h2>Personal inscrito</h2></div><span>{asignados.length} participantes</span></div>
        {asignados.length ? (
          <div className="admin-detail-people-list">
            {asignados.map((item) => {
              const empleado = empleados.find((candidate) => Number(candidate.EmpleadoID) === Number(item.Empleado));
              return <div className="admin-detail-person" key={`${item.Capacitacion}-${item.Empleado}`}><img src={photoUrl(empleado?.Foto)} alt={`Foto de ${getName(empleado)}`} /><div><strong>{getName(empleado)}</strong><span>{item.Certificacion === 'Si' ? 'Certificación registrada' : 'Participación en curso'}</span></div></div>;
            })}
          </div>
        ) : <p className="admin-detail-empty">Aún no hay personal inscrito.</p>}
      </section>
    </main>
  );
};

export default CapacitacionDetailPage;
