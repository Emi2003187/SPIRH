import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import Modal from '../components/Modal';
import { fetchContratos } from '../api/contrato';
import { fetchEmpleadoById } from '../api/empleado';
import { fetchAreaById } from '../api/area-trabajo';
import usuarioDefault from '../assets/usuario.png';
import logo from '../assets/RH-logo-text.png';
import '../css/Contrato.css';

const ContratoDetallePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [contrato, setContrato] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [isPdfOpen, setIsPdfOpen] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const pdfOpened = useRef(false);

  const formatFecha = (fecha) => new Date(`${fecha}T00:00:00`).toLocaleDateString('es-MX', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  useEffect(() => {
    const loadContrato = async () => {
      try {
        const contratos = await fetchContratos();
        const base = contratos.find((item) => String(item.ContratacionID) === String(id));
        if (!base) throw new Error('Contrato no encontrado');
        const [empleado, areaTrabajo] = await Promise.all([
          fetchEmpleadoById(base.Empleado),
          fetchAreaById(base.AreaTrabajo)
        ]);
        setContrato({ ...base, Empleado: empleado, AreaTrabajo: areaTrabajo });
      } catch (loadError) {
        setError('No fue posible cargar el detalle del contrato.');
      } finally {
        setLoading(false);
      }
    };
    loadContrato();
  }, [id]);

  const createPdf = async () => {
    if (!contrato) return;
    setIsPdfLoading(true);
    try {
      const employeeName = `${contrato.Empleado?.NombrePila || ''} ${contrato.Empleado?.ApellidoPat || ''}`.trim();
      const element = document.createElement('div');
      element.className = 'contrato-pdf-render';
      element.innerHTML = `
        <div class="contrato-pdf-header">
          <img src="${logo}" alt="SPI RH" />
          <div><h1>Sistema de Gestión de Recursos Humanos</h1><p>Documento de contratación</p></div>
        </div>
        <div class="contrato-pdf-title"><h2>Contrato laboral</h2><span>${formatFecha(contrato.FechaContratacion)}</span></div>
        <div class="contrato-pdf-grid">
          <div><span>Empleado</span><strong>${employeeName}</strong></div>
          <div><span>Área de trabajo</span><strong>${contrato.AreaTrabajo?.Nombre || 'No especificada'}</strong></div>
          <div><span>Tipo de contrato</span><strong>${contrato.TipoContrato}</strong></div>
          <div><span>Duración</span><strong>${contrato.DuracionAnios} años</strong></div>
          <div><span>Salario inicial</span><strong>$${contrato.SalarioInicial}</strong></div>
        </div>
        <p class="contrato-pdf-copy">Por medio del presente, se hace constar que <strong>${employeeName}</strong> ha sido registrado y dado de alta para desempeñarse en el área de <strong>${contrato.AreaTrabajo?.Nombre || 'la organización'}</strong>, con un salario inicial de <strong>$${contrato.SalarioInicial}</strong> semanales, durante un periodo de <strong>${contrato.DuracionAnios} años</strong>.</p>
        <div class="contrato-pdf-signatures"><div>________________________<br/><strong>Administración de RH</strong></div><div>________________________<br/><strong>${employeeName}</strong></div></div>
      `;
      document.body.appendChild(element);
      const blob = await html2pdf().from(element).set({
        margin: 10,
        filename: `contrato-${employeeName.replace(/\s+/g, '-').toLowerCase()}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      }).outputPdf('blob');
      element.remove();
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      setPdfUrl(URL.createObjectURL(blob));
      setIsPdfOpen(true);
    } catch (pdfError) {
      setError('No fue posible generar la previsualización del PDF.');
    } finally {
      setIsPdfLoading(false);
    }
  };

  useEffect(() => {
    if (contrato && searchParams.get('pdf') === '1' && !pdfOpened.current) {
      pdfOpened.current = true;
      createPdf();
    }
  }, [contrato, searchParams]);

  useEffect(() => () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl); }, [pdfUrl]);

  if (loading) return <div className="contrato-detail-page"><p>Cargando contrato...</p></div>;
  if (error || !contrato) return <div className="contrato-detail-page"><p className="contrato-detail-error">{error || 'Contrato no encontrado.'}</p><Link to="/contrato" className="contrato-back-link">Volver a contratos</Link></div>;

  const employeeName = `${contrato.Empleado?.NombrePila || ''} ${contrato.Empleado?.ApellidoPat || ''}`.trim();

  return (
    <div className="contrato-detail-page">
      <Link to="/contrato" className="contrato-back-link">← Volver a contratos</Link>
      <section className="contrato-detail-card">
        <div className="contrato-detail-heading">
          <div><span className="contrato-detail-kicker">DETALLE DEL CONTRATO</span><h1>Contrato de {employeeName}</h1><p>Información laboral y condiciones del contrato.</p></div>
          <img src={contrato.Empleado?.Foto || usuarioDefault} alt={`Foto de ${employeeName}`} className="contrato-detail-photo" />
        </div>
        <div className="contrato-detail-grid">
          <div><span>Fecha de contratación</span><strong>{formatFecha(contrato.FechaContratacion)}</strong></div>
          <div><span>Área de trabajo</span><strong>{contrato.AreaTrabajo?.Nombre || 'No especificada'}</strong></div>
          <div><span>Tipo de contrato</span><strong>{contrato.TipoContrato}</strong></div>
          <div><span>Duración</span><strong>{contrato.DuracionAnios} años</strong></div>
          <div><span>Salario inicial</span><strong>${contrato.SalarioInicial}</strong></div>
        </div>
        <div className="contrato-detail-actions">
          <button type="button" className="cancel-btn" onClick={() => navigate('/contrato')}>Volver</button>
          <button type="button" className="register-btn" onClick={createPdf}>{isPdfLoading ? 'Preparando PDF...' : 'Previsualizar PDF'}</button>
        </div>
      </section>
      <Modal isOpen={isPdfOpen} onClose={() => setIsPdfOpen(false)} className="contrato-pdf-preview-modal">
        <div className="contrato-preview-heading"><span>PREVISUALIZACIÓN</span><h2>Contrato en PDF</h2></div>
        {pdfUrl ? <iframe title="Previsualización del contrato PDF" src={pdfUrl} className="contrato-pdf-iframe" /> : <p>Preparando documento...</p>}
        <div className="contrato-preview-actions"><button type="button" className="cancel-btn" onClick={() => setIsPdfOpen(false)}>Cerrar</button>{pdfUrl && <a className="register-btn" href={pdfUrl} download="contrato.pdf">Descargar PDF</a>}</div>
      </Modal>
    </div>
  );
};

export default ContratoDetallePage;
