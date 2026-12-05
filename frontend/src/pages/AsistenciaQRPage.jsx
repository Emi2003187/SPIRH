import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { generarAsistenciaQR } from '../api/Asistencias';
import '../css/AsistenciasPage.css';
import 'react-toastify/dist/ReactToastify.css';

const AsistenciaQRPage = () => {
  const navigate = useNavigate();
  const { tipo: tipoParam } = useParams();
  const tipo = tipoParam === 'salida' ? 'salida' : 'entrada';
  const [qrData, setQrData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const generateQR = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await generarAsistenciaQR(tipo, 5);
      setQrData(data);
    } catch (error) {
      console.error('Error generando QR:', error);
      toast.error(error.message || 'No se pudo generar el código QR.');
    } finally {
      setIsLoading(false);
    }
  }, [tipo]);

  useEffect(() => {
    generateQR();
  }, [generateQR]);

  const label = tipo === 'salida' ? 'salida' : 'entrada';
  const expiration = qrData?.expira_en
    ? new Date(qrData.expira_en).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    : '--:--';

  return (
    <main className="asistencia-container attendance-qr-page">
      <ToastContainer position="top-right" />
      <header className="asistencia-header attendance-dashboard-header">
        <div>
          <p className="attendance-eyebrow">Control de personal</p>
          <h1>QR de {label}</h1>
          <p className="attendance-subtitle">Presenta este código para registrar la {label} del personal.</p>
        </div>
        <button className="attendance-secondary-button" onClick={() => navigate('/asistencias')}>
          Volver a asistencias
        </button>
      </header>

      <section className={`qr-screen-card qr-screen-card-${tipo}`}>
        <div className="qr-screen-heading">
          <span className="qr-screen-label">Registro de {label}</span>
          <h2>Escanea para registrar la {label}</h2>
          <p>El código se actualiza por seguridad y tiene una vigencia de cinco minutos.</p>
        </div>

        {isLoading ? (
          <div className="qr-screen-feedback">Generando código QR...</div>
        ) : qrData ? (
          <>
            <div className="qr-screen-display">
              <img className="attendance-qr-image attendance-qr-image-large" src={qrData.qr_image} alt={`Código QR para registrar la ${label}`} />
            </div>
            <div className="qr-screen-meta">
              <div>
                <span>Vigente hasta</span>
                <strong>{expiration}</strong>
              </div>
              <div>
                <span>Acción</span>
                <strong>Registrar {label}</strong>
              </div>
            </div>
            <div className="qr-screen-actions">
              <button className="qr-generate-btn entry" onClick={generateQR}>Generar nuevo QR</button>
              <button className="attendance-secondary-button" onClick={() => navigate('/asistencias')}>Consultar asistencias</button>
            </div>
          </>
        ) : (
          <div className="qr-screen-feedback qr-screen-error">
            <strong>No se pudo generar el código.</strong>
            <button className="qr-generate-btn entry" onClick={generateQR}>Reintentar</button>
          </div>
        )}
      </section>
    </main>
  );
};

export default AsistenciaQRPage;
