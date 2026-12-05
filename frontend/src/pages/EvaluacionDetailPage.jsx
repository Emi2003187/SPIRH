import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchEvaluacionById } from '../api/evaluacion';
import { fetchEmpleados } from '../api/empleado';
import usuario from '../assets/usuario.png';
import { SERVER_URL } from '../../../env';
import '../css/AdminDetailPages.css';

const formatDate = (value) => (value ? new Date(`${value}T00:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Sin fecha');
const getName = (empleado) => [empleado?.NombrePila, empleado?.ApellidoPat, empleado?.ApellidoMat].filter(Boolean).join(' ').trim() || 'Personal no disponible';
const photoUrl = (foto) => {
  if (!foto) return usuario;
  if (/^https?:\/\//i.test(foto)) return foto.replace(/^https?:\/\/localhost:8000/i, SERVER_URL);
  return `${SERVER_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const EvaluacionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [evaluacion, setEvaluacion] = useState(null);
  const [empleados, setEmpleados] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const [evaluacionData, empleadosData] = await Promise.all([fetchEvaluacionById(id), fetchEmpleados()]);
      setEvaluacion(evaluacionData);
      setEmpleados(empleadosData);
    } catch (error) {
      console.error('Error cargando el detalle de la evaluación:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { loadData(); }, [loadData]);

  if (isLoading) return <main className="admin-detail-page"><p className="admin-detail-feedback">Cargando detalle...</p></main>;
  if (hasError || !evaluacion) return <main className="admin-detail-page"><button className="admin-detail-back" onClick={() => navigate('/evaluacion')}>← Volver a evaluaciones</button><p className="admin-detail-feedback">No se encontró la evaluación.</p></main>;

  const empleado = empleados.find((item) => Number(item.EmpleadoID) === Number(evaluacion.EmpleadoID));
  const evaluador = empleados.find((item) => Number(item.EmpleadoID) === Number(evaluacion.EvaluadorID));

  return (
    <main className="admin-detail-page">
      <button className="admin-detail-back" onClick={() => navigate('/evaluacion')}>← Volver a evaluaciones</button>
      <header className="admin-detail-header">
        <div><p className="admin-detail-kicker">Evaluación de desempeño</p><h1>{evaluacion.Descripcion}</h1></div>
        <span className="admin-detail-status">{evaluacion.Estado}</span>
      </header>

      <section className="admin-detail-summary">
        <div className="admin-detail-person-summary"><span>Persona evaluada</span><div><img src={photoUrl(empleado?.Foto)} alt={`Foto de ${getName(empleado)}`} /><strong>{getName(empleado)}</strong></div></div>
        <div className="admin-detail-person-summary"><span>Evaluador</span><div><img src={photoUrl(evaluador?.Foto)} alt={`Foto de ${getName(evaluador)}`} /><strong>{getName(evaluador)}</strong></div></div>
      </section>

      <section className="admin-detail-score-row">
        <div><span>Calificación</span><strong>{evaluacion.Calificacion}<small> / 10</small></strong></div>
        <div><span>Fecha</span><strong>{formatDate(evaluacion.Fecha)}</strong></div>
        <div><span>Hora</span><strong>{String(evaluacion.Hora || '').slice(0, 5)}</strong></div>
      </section>

      <section className="admin-detail-section admin-detail-description">
        <p className="admin-detail-kicker">Comentarios</p>
        <p>{evaluacion.Comentarios || 'Sin comentarios registrados.'}</p>
      </section>
    </main>
  );
};

export default EvaluacionDetailPage;
