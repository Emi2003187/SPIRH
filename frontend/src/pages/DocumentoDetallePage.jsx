import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchDocumentoById } from '../api/documento';
import { fetchEmpleados } from '../api/empleado';
import Modal from '../components/Modal';
import usuarioDefault from '../assets/usuario.png';
import '../css/Documento.css';

const DocumentoDetallePage = () => {
  const { id } = useParams();
  const [documento, setDocumento] = useState(null);
  const [empleado, setEmpleado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    const loadDocumento = async () => {
      try {
        const data = await fetchDocumentoById(id);
        setDocumento(data);
        const empleados = await fetchEmpleados();
        setEmpleado(empleados.find((item) => item.EmpleadoID === data.Empleado) || null);
      } catch (loadError) {
        setError('No fue posible cargar el documento.');
      } finally {
        setLoading(false);
      }
    };
    loadDocumento();
  }, [id]);

  if (loading) return <div className="documento-detail-page"><p>Cargando documento...</p></div>;
  if (error || !documento) return <div className="documento-detail-page"><p className="documento-detail-error">{error || 'Documento no encontrado.'}</p><Link to="/documento" className="documento-back-link">Volver a documentos</Link></div>;

  const fileUrl = documento.Archivo;
  const fileName = fileUrl?.split('/').pop()?.split('?')[0] || 'archivo';
  const isImage = /\.(png|jpe?g|gif|webp|svg)$/i.test(fileName);
  const employeeName = empleado ? `${empleado.NombrePila} ${empleado.ApellidoPat}` : 'Sin empleado asignado';

  return (
    <div className="documento-detail-page">
      <Link to="/documento" className="documento-back-link">← Volver a documentos</Link>
      <section className="documento-detail-card">
        <div className="documento-detail-heading">
          <div><span className="documento-detail-kicker">DETALLE DEL DOCUMENTO</span><h1>{documento.Descripcion}</h1><p>Consulta la información y visualiza el archivo asociado.</p></div>
          <img src={empleado?.Foto || usuarioDefault} alt={`Foto de ${employeeName}`} className="documento-detail-photo" />
        </div>
        <div className="documento-detail-grid">
          <div><span>Tipo de documento</span><strong>{documento.Tipo}</strong></div>
          <div><span>Abreviatura</span><strong>{documento.Abreviatura}</strong></div>
          <div><span>Empleado</span><strong>{employeeName}</strong></div>
          <div><span>Archivo</span><strong>{fileName}</strong></div>
        </div>
        <div className="documento-detail-actions">
          <Link to="/documento" className="documento-secondary-btn">Volver</Link>
          <button type="button" className="documento-preview-btn" onClick={() => setIsPreviewOpen(true)}>Previsualizar documento</button>
        </div>
      </section>
      <Modal isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} className="documento-file-preview-modal">
        <div className="documento-preview-modal-heading"><span>PREVISUALIZACIÓN</span><h2>{documento.Descripcion}</h2></div>
        {isImage ? <img src={fileUrl} alt={documento.Descripcion} className="documento-file-image" /> : <iframe title={`Previsualización de ${documento.Descripcion}`} src={fileUrl} className="documento-file-frame" />}
        <p className="documento-preview-note">Si el formato no permite visualizarse en el navegador, utiliza el botón Descargar.</p>
        <div className="documento-preview-modal-actions"><button type="button" className="documento-secondary-btn" onClick={() => setIsPreviewOpen(false)}>Cerrar</button><a href={fileUrl} download={fileName} className="documento-download-btn">Descargar</a></div>
      </Modal>
    </div>
  );
};

export default DocumentoDetallePage;
