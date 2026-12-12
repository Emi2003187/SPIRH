import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchContratos, createContrato, updateContrato, deleteContrato } from '../api/contrato';
import { fetchEmpleados, fetchEmpleadoById } from '../api/empleado';
import { fetchPuestoById } from '../api/puesto';
import { fetchAreaById, fetchAreaTrabajoByEmpleado } from '../api/area-trabajo';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import html2pdf from 'html2pdf.js';
import logo from '../assets/RH-logo-text.png';
import '../css/Contrato.css';
import lapiz from '../assets/lapiz-crud.png';
import basura from '../assets/basura.png';
import detail from '../assets/detail.png';
import usuarioDefault from '../assets/usuario.png';
import contratoIcon from '../assets/contratos.png';

const Contrato = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [contrataciones, setContrataciones] = useState([]);
  const [empleadosSinContrato, setEmpleadosSinContrato] = useState([]);
  const [highlightedId, setHighlightedId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [deleteContratoName, setDeleteContratoName] = useState('');
  const [currentContrato, setCurrentContrato] = useState({
    SalarioInicial: '',
    TipoContrato: '',
    DuracionAnios: '',
    AreaTrabajo: '',
    Empleado: ''
  });
  const [errors, setErrors] = useState({});
  const [filtro, setFiltro] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [usuarioLoggeado, setUsuarioLoggeado] = useState(''); // Estado para almacenar el nombre del usuario loggeado
  const [pdfUrl, setPdfUrl] = useState('');
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const empleadoID = query.get('empleadoID');
    if (empleadoID) {
      setHighlightedId(parseInt(empleadoID));
      setTimeout(() => {
        setHighlightedId(null);
      }, 2000);
    }
    loadContrataciones();
    loadEmpleadosSinContrato();
    
    // Obtener el usuario loggeado desde el localStorage
    const employee = JSON.parse(localStorage.getItem('employee'));
    if (employee) {
      const fullName = `${employee.NombrePila} ${employee.ApellidoPat}`;
      setUsuarioLoggeado(fullName);
    } else {
      setUsuarioLoggeado('Usuario no identificado'); // O algún valor por defecto
    }
  }, [location]);

  const formatFecha = (fecha) => {
    const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(fecha).toLocaleDateString('es-ES', opciones);
  };

  const loadContrataciones = async () => {
    try {
      const data = await fetchContratos();
      const contratosConDetalles = await Promise.all(data.map(async (contrato) => {
        const empleado = await fetchEmpleadoById(contrato.Empleado);
        const areaTrabajo = await fetchAreaById(contrato.AreaTrabajo);
        return { ...contrato, Empleado: empleado, AreaTrabajo: areaTrabajo };
      }));
      setContrataciones(contratosConDetalles);
    } catch (error) {
      console.error('Error fetching contrataciones:', error);
      toast.error('Error al cargar contratos.');
    }
  };

  const loadEmpleadosSinContrato = async () => {
    try {
      const empleados = await fetchEmpleados();
      const empleadosConContrato = await fetchContratos();
      const empleadosConContratoIds = empleadosConContrato.map(contrato => contrato.Empleado);
      const empleadosSinContrato = empleados.filter(empleado => !empleadosConContratoIds.includes(empleado.EmpleadoID));
      setEmpleadosSinContrato(empleadosSinContrato);
    } catch (error) {
      console.error('Error fetching empleados sin contrato:', error);
      toast.error('Error al cargar empleados.');
    }
  };

  const handleCreate = async () => {
    const { SalarioInicial, TipoContrato, DuracionAnios, Empleado } = currentContrato;
    if (!SalarioInicial || !TipoContrato || !DuracionAnios || !Empleado) {
      setErrors({
        SalarioInicial: !SalarioInicial ? "Este campo es requerido." : '',
        TipoContrato: !TipoContrato ? "Este campo es requerido." : '',
        DuracionAnios: !DuracionAnios ? "Este campo es requerido." : '',
        Empleado: !Empleado ? "Este campo es requerido." : ''
      });
      return;
    }

    try {
      const areaTrabajo = await fetchAreaTrabajoByEmpleado(currentContrato.Empleado);
      const fechaContratacion = new Date().toISOString().split('T')[0]; // Obtiene la fecha actual en formato YYYY-MM-DD
      const newContrato = { 
        ...currentContrato, 
        AreaTrabajo: areaTrabajo.AreaTrabajoID,
        FechaContratacion: fechaContratacion
      };

      const response = await createContrato(JSON.stringify(newContrato));

      if (response.detail) {
        throw new Error(response.detail);
      }

      toast.success('Contrato creado correctamente.');
      closeModals();
      loadContrataciones();
      loadEmpleadosSinContrato(); // Refresca la lista de empleados sin contrato
    } catch (error) {
      console.error('Error creating contrato:', error);
      toast.error('Error al crear el contrato.');
    }
  };

  const handleUpdate = async () => {
    const { TipoContrato, DuracionAnios, Empleado, AreaTrabajo, FechaContratacion } = currentContrato;
    if (!TipoContrato || !DuracionAnios || !Empleado || !AreaTrabajo || !FechaContratacion) {
      setErrors({
        TipoContrato: !TipoContrato ? "Este campo es requerido." : '',
        DuracionAnios: !DuracionAnios ? "Este campo es requerido." : '',
        Empleado: !Empleado ? "Este campo es requerido." : '',
        AreaTrabajo: !AreaTrabajo ? "Este campo es requerido." : '',
        FechaContratacion: !FechaContratacion ? "Este campo es requerido." : ''
      });
      return;
    }

    try {
      const updatedContrato = {
        SalarioInicial: currentContrato.SalarioInicial,
        TipoContrato,
        DuracionAnios,
        Empleado: typeof Empleado === 'object' ? Empleado.EmpleadoID : Empleado,
        AreaTrabajo: typeof AreaTrabajo === 'object' ? AreaTrabajo.AreaTrabajoID : AreaTrabajo,
        FechaContratacion
      };

      const response = await updateContrato(currentId, JSON.stringify(updatedContrato));

      if (response.detail) {
        throw new Error(response.detail);
      }

      toast.success('Contrato actualizado correctamente.');
      closeModals();
      loadContrataciones();
    } catch (error) {
      console.error('Error updating contrato:', error);
      toast.error('Error al actualizar el contrato.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteContrato(currentId);
      toast.success('Contrato eliminado correctamente.');
      closeModals();
      loadContrataciones();
    } catch (error) {
      console.error('Error deleting contrato:', error);
      toast.error('Error al eliminar el contrato.');
    }
  };

  const openCreateModal = () => {
    setCurrentContrato({
      SalarioInicial: '',
      TipoContrato: '',
      DuracionAnios: '',
      AreaTrabajo: '',
      Empleado: ''
    });
    setErrors({});
    loadEmpleadosSinContrato(); // Refresca la lista de empleados sin contrato al abrir el modal
    setIsCreateModalOpen(true);
  };

  const openEditModal = (contrato) => {
    setCurrentContrato({
      SalarioInicial: contrato.SalarioInicial,
      TipoContrato: contrato.TipoContrato,
      DuracionAnios: contrato.DuracionAnios,
      AreaTrabajo: contrato.AreaTrabajo,
      Empleado: contrato.Empleado,
      FechaContratacion: contrato.FechaContratacion
    });
    setCurrentId(contrato.ContratacionID);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (contrato) => {
    setCurrentId(contrato.ContratacionID);
    setDeleteContratoName(`${contrato.Empleado.NombrePila} ${contrato.Empleado.ApellidoPat}`);
    setIsDeleteModalOpen(true);
  };

  const openDetailModal = (contrato) => {
    navigate(`/contrato/${contrato.ContratacionID}`);
  };

  const closeModals = () => {
    setCurrentContrato({
      SalarioInicial: '',
      TipoContrato: '',
      DuracionAnios: '',
      AreaTrabajo: '',
      Empleado: ''
    });
    setErrors({});
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentContrato({ ...currentContrato, [name]: value });
  };

  const handleEmpleadoChange = async (e) => {
    const empleadoId = e.target.value;
    const empleado = await fetchEmpleadoById(empleadoId);
    console.log("Empleado seleccionado: ", empleado);
    if (empleado) {
      const puestoId = empleado.Puesto;
      const puesto = await fetchPuestoById(puestoId);
      const salarioInicial = puesto ? puesto.Salario : '';
      console.log("Salario inicial asignado: ", salarioInicial);

      const areaTrabajo = await fetchAreaTrabajoByEmpleado(empleadoId);

      setCurrentContrato({ 
        ...currentContrato, 
        Empleado: empleadoId, 
        SalarioInicial: salarioInicial, 
        AreaTrabajo: areaTrabajo.Nombre, // Guardar el nombre para mostrar
        AreaTrabajoID: areaTrabajo.AreaTrabajoID // Guardar el ID para envío
      });
    }
  };

  const handleFilterChange = (e) => {
    setFiltro(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredContrataciones = contrataciones.filter((contrato) => {
    const empleadoName = `${contrato.Empleado.NombrePila} ${contrato.Empleado.ApellidoPat} ${contrato.Empleado.ApellidoMat}`.toLowerCase();
    const areaTrabajoName = contrato.AreaTrabajo.Nombre.toLowerCase();
    const contratoId = contrato.ContratacionID.toString();
    const fechaContratacion = contrato.FechaContratacion.toLowerCase();
    const salarioInicial = contrato.SalarioInicial.toString();
    const tipoContrato = contrato.TipoContrato.toLowerCase();
    const duracionAnios = contrato.DuracionAnios.toString();

    return (
      empleadoName.includes(searchTerm.toLowerCase()) ||
      areaTrabajoName.includes(searchTerm.toLowerCase()) ||
      contratoId.includes(searchTerm.toLowerCase()) ||
      fechaContratacion.includes(searchTerm.toLowerCase()) ||
      salarioInicial.includes(searchTerm.toLowerCase()) ||
      tipoContrato.includes(searchTerm.toLowerCase()) ||
      duracionAnios.includes(searchTerm.toLowerCase())
    );
  }).sort((a, b) => {
    if (filtro === 'empleado') {
      return a.Empleado.NombrePila.localeCompare(b.Empleado.NombrePila);
    } else if (filtro === 'areaTrabajo') {
      return a.AreaTrabajo.Nombre.localeCompare(b.AreaTrabajo.Nombre);
    } else if (filtro === 'id') {
      return a.ContratacionID - b.ContratacionID;
    } else if (filtro === 'fechaContratacion') {
      return new Date(a.FechaContratacion) - new Date(b.FechaContratacion);
    } else if (filtro === 'salarioInicial') {
      return a.SalarioInicial - b.SalarioInicial;
    } else if (filtro === 'tipoContrato') {
      return a.TipoContrato.localeCompare(b.TipoContrato);
    } else if (filtro === 'duracionAnios') {
      return a.DuracionAnios - b.DuracionAnios;
    } else {
      return 0;
    }
  });

  const openPdfPreview = async (contrato) => {
    setIsPdfLoading(true);
    try {
      const employeeName = `${contrato.Empleado?.NombrePila || ''} ${contrato.Empleado?.ApellidoPat || ''}`.trim();
      const element = document.createElement('div');
      element.className = 'contrato-pdf-render';
      element.innerHTML = `
        <div class="contrato-pdf-header"><img src="${logo}" alt="SPI RH" /><div><h1>Sistema de Gestión de Recursos Humanos</h1><p>Documento de contratación</p></div></div>
        <div class="contrato-pdf-title"><h2>Contrato laboral</h2><span>${formatFecha(contrato.FechaContratacion)}</span></div>
        <div class="contrato-pdf-grid"><div><span>Empleado</span><strong>${employeeName}</strong></div><div><span>Área de trabajo</span><strong>${contrato.AreaTrabajo?.Nombre || 'No especificada'}</strong></div><div><span>Tipo de contrato</span><strong>${contrato.TipoContrato}</strong></div><div><span>Duración</span><strong>${contrato.DuracionAnios} años</strong></div><div><span>Salario inicial</span><strong>$${contrato.SalarioInicial}</strong></div></div>
        <p class="contrato-pdf-copy">Por medio del presente, se hace constar que <strong>${employeeName}</strong> ha sido registrado y dado de alta para desempeñarse en el área de <strong>${contrato.AreaTrabajo?.Nombre || 'la organización'}</strong>, con un salario inicial de <strong>$${contrato.SalarioInicial}</strong> semanales, durante un periodo de <strong>${contrato.DuracionAnios} años</strong>.</p>
        <div class="contrato-pdf-signatures"><div>________________________<br/><strong>Administración de RH</strong></div><div>________________________<br/><strong>${employeeName}</strong></div></div>`;
      document.body.appendChild(element);
      const blob = await html2pdf().from(element).set({ margin: 10, filename: 'contrato.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).outputPdf('blob');
      element.remove();
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      setPdfUrl(URL.createObjectURL(blob));
      setIsPdfPreviewOpen(true);
    } catch (error) {
      toast.error('No fue posible generar la previsualización del PDF.');
    } finally {
      setIsPdfLoading(false);
    }
  };
  
  return (
    <div className="contrato-container">
      <ToastContainer />
      <h1>Contratos</h1>
      <div className="filter-container">
        <div className="left">
          <label htmlFor="filter">Filtrar por:</label>
          <select id="filter" onChange={handleFilterChange} value={filtro}>
            <option value="">Seleccionar filtro</option>
            <option value="id">ID</option>
            <option value="empleado">Empleado</option>
            <option value="areaTrabajo">Área de Trabajo</option>
            <option value="fechaContratacion">Fecha de Contratación</option>
            <option value="salarioInicial">Salario Inicial</option>
            <option value="tipoContrato">Tipo de Contrato</option>
            <option value="duracionAnios">Duración del Contrato</option>
          </select>
        </div>
        <div className="right">
          <button className="nuevo-btn" onClick={openCreateModal}>
            + Nuevo
          </button>
        </div>
      </div>
      <div className="contrato-table-wrap">
      <table className="contrato-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha de Contratación</th>
            <th>Salario Inicial</th>
            <th>Tipo de Contrato</th>
            <th>Duración del Contrato</th>
            <th>Empleado</th>
            <th>Área de Trabajo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredContrataciones.map((contrato) => (
            <tr key={contrato.ContratacionID} className={highlightedId === contrato.Empleado.EmpleadoID ? 'highlight-emp' : ''} onClick={() => openDetailModal(contrato)}>
              <td className="center">{contrato.ContratacionID}</td>
              <td className="center">{contrato.FechaContratacion}</td>
              <td className="center">${contrato.SalarioInicial}</td>
              <td className="center">{contrato.TipoContrato}</td>
              <td className="center">{contrato.DuracionAnios} años</td>
              <td className="center">
                <div className="empleado-info">
                  <img src={contrato.Empleado.Foto || usuarioDefault} alt="Foto del empleado" className="empleado-foto" />
                  <span className="contrato-empleado-nombre">
                    {contrato.Empleado?.NombrePila} {contrato.Empleado?.ApellidoPat}
                  </span>
                </div>
              </td>
              <td className="center">{contrato.AreaTrabajo?.Nombre}</td>
              <td className="actions-cell">
                <button className="edit-btn" onClick={(e) => { e.stopPropagation(); openEditModal(contrato); }}>
                  <img src={lapiz} alt="Editar" />
                </button>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); openDeleteModal(contrato); }}>
                  <img src={basura} alt="Eliminar" />
                </button>
                <button className="pdf-btn" onClick={(e) => { e.stopPropagation(); openPdfPreview(contrato); }}>
                  <img src={contratoIcon} alt="Contrato" /> Generar PDF
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
  
      {/* Modal para Crear Contrato */}
      <Modal isOpen={isCreateModalOpen} onClose={closeModals}>
        <h2>Nuevo Contrato</h2>
        <form>
          <label>
            Empleado:
            <select
              name="Empleado"
              value={currentContrato.Empleado}
              onChange={handleEmpleadoChange}
            >
              <option value="">Seleccionar</option>
              {empleadosSinContrato.map((empleado) => (
                <option key={empleado.EmpleadoID} value={empleado.EmpleadoID}>
                  {empleado.NombrePila} {empleado.ApellidoPat}
                </option>
              ))}
            </select>
            {errors.Empleado && <div className="error-message">{errors.Empleado}</div>}
          </label>
          <label>
            Salario Inicial:
            <input
              type="text"
              name="SalarioInicial"
              value={currentContrato.SalarioInicial}
              onChange={handleInputChange}
              readOnly
            />
            {errors.SalarioInicial && <div className="error-message">{errors.SalarioInicial}</div>}
          </label>
          <label>
            Tipo de Contrato:
            <select
              name="TipoContrato"
              value={currentContrato.TipoContrato}
              onChange={handleInputChange}
            >
              <option value="">Seleccionar</option>
              <option value="Obra o labor">Obra o labor</option>
              <option value="Termino fijo">Término fijo</option>
              <option value="Termino indefinido">Término indefinido</option>
              <option value="Aprendizaje">Aprendizaje</option>
              <option value="Temporal">Temporal</option>
            </select>
            {errors.TipoContrato && <div className="error-message">{errors.TipoContrato}</div>}
          </label>
          <label>
            Duración del Contrato (años):
            <input
              type="number"
              name="DuracionAnios"
              min={1}
              max={50}
              value={currentContrato.DuracionAnios}
              onChange={handleInputChange}
            />
            {errors.DuracionAnios && <div className="error-message">{errors.DuracionAnios}</div>}
          </label>
          <label>
            Área de Trabajo:
            <input
              type="text"
              name="AreaTrabajo"
              value={currentContrato.AreaTrabajo}
              readOnly
            />
          </label>
          <div className="modal-buttons">
            <button type="button" onClick={handleCreate} className="register-btn">
              Crear
            </button>
            <button type="button" onClick={closeModals} className="cancel-btn">Cancelar</button>
          </div>
        </form>
      </Modal>
  
      {/* Modal para Editar Contrato */}
      <Modal isOpen={isEditModalOpen} onClose={closeModals}>
        <h2>Editar Contrato</h2>
        <form>
          <label>
            Empleado:
            <input
              type="text"
              name="Empleado"
              value={`${currentContrato.Empleado.NombrePila} ${currentContrato.Empleado.ApellidoPat}`}
              readOnly
            />
            {errors.Empleado && <div className="error-message">{errors.Empleado}</div>}
          </label>
          <label>
            Salario Inicial:
            <input
              type="text"
              name="SalarioInicial"
              value={currentContrato.SalarioInicial}
              readOnly
            />
            {errors.SalarioInicial && <div className="error-message">{errors.SalarioInicial}</div>}
          </label>
          <label>
            Tipo de Contrato:
            <select
              name="TipoContrato"
              value={currentContrato.TipoContrato}
              onChange={handleInputChange}
            >
              <option value="">Seleccionar</option>
              <option value="Obra o labor">Obra o labor</option>
              <option value="Termino fijo">Término fijo</option>
              <option value="Termino indefinido">Término indefinido</option>
              <option value="Aprendizaje">Aprendizaje</option>
              <option value="Temporal">Temporal</option>
            </select>
            {errors.TipoContrato && <div className="error-message">{errors.TipoContrato}</div>}
          </label>
          <label>
            Duración del Contrato (años):
            <input
              type="number"
              name="DuracionAnios"
              min={1}
              max={50}
              value={currentContrato.DuracionAnios}
              onChange={handleInputChange}
            />
            {errors.DuracionAnios && <div className="error-message">{errors.DuracionAnios}</div>}
          </label>
          <label>
            Área de Trabajo:
            <input
              type="text"
              name="AreaTrabajo"
              value={currentContrato.AreaTrabajo.Nombre}
              readOnly
            />
          </label>
          <label>
            Fecha de Contratación:
            <input
              type="text"
              name="FechaContratacion"
              value={currentContrato.FechaContratacion}
              readOnly
            />
          </label>
          <div className="modal-buttons">
            <button type="button" onClick={handleUpdate} className="register-btn">
              Actualizar
            </button>
            <button type="button" onClick={closeModals} className="cancel-btn">Cancelar</button>
          </div>
        </form>
      </Modal>
  
      {/* Modal para Eliminar Contrato */}
      <Modal isOpen={isDeleteModalOpen} onClose={closeModals}>
        <h2>Confirmar Eliminación</h2>
        <p>¿Estás seguro de que quieres eliminar el contrato del empleado <strong>{deleteContratoName}</strong>?</p>
        <div className="modal-buttons">
          <button onClick={handleDelete} className="register-btn">Eliminar</button>
          <button onClick={closeModals} className="cancel-btn">Cancelar</button>
        </div>
      </Modal>

      <Modal isOpen={isPdfPreviewOpen} onClose={() => setIsPdfPreviewOpen(false)} className="contrato-pdf-preview-modal">
        <div className="contrato-preview-heading"><span>PREVISUALIZACIÓN</span><h2>Contrato en PDF</h2></div>
        {isPdfLoading ? <p>Preparando documento...</p> : pdfUrl && <iframe title="Previsualización del contrato PDF" src={pdfUrl} className="contrato-pdf-iframe" />}
        <div className="contrato-preview-actions"><button type="button" className="cancel-btn" onClick={() => setIsPdfPreviewOpen(false)}>Cerrar</button>{pdfUrl && <a className="register-btn" href={pdfUrl} download="contrato.pdf">Descargar PDF</a>}</div>
      </Modal>
  
    </div>
  );
};

export default Contrato;
