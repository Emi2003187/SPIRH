import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProyectos, fetchAreasTrabajo } from '../api/proyecto';
import { addEmpleadoToProyecto, fetchEmpleadosProyecto } from '../api/empleadoProyecto';
import { fetchEmpleadoById, fetchEmpleados } from '../api/empleado';
import { createTarea, deleteTarea, fetchTareas, updateTarea } from '../api/tarea';
import Modal from '../components/Modal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import usuario from '../assets/usuario.png';
import { SERVER_URL } from '../../../env';
import '../css/AdminDetailPages.css';
import html2pdf from 'html2pdf.js';
import ExcelJS from 'exceljs';
import spiLogo from '../assets/spi-export-logo.png';

const formatDate = (value) => (value ? new Date(`${value}T00:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Sin fecha');
const photoUrl = (foto) => {
  if (!foto) return usuario;
  if (/^https?:\/\//i.test(foto)) return foto.replace(/^https?:\/\/localhost:8000/i, SERVER_URL);
  return `${SERVER_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const employeeName = (empleado) => (
  [empleado?.NombrePila, empleado?.ApellidoPat, empleado?.ApellidoMat]
    .filter(Boolean)
    .join(' ')
    .trim() || 'Sin responsable'
);

const ProjectStatus = ({ progreso }) => {
  if (Number(progreso) >= 100) return 'Completado';
  if (Number(progreso) > 0) return 'En progreso';
  return 'Por iniciar';
};

const imageToDataUrl = async (source) => {
  const response = await fetch(source);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const exportScheduleAsExcel = async (proyecto, tareas) => {
  const logoData = await imageToDataUrl(spiLogo);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SPI RH';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Cronograma', { views: [{ state: 'frozen', ySplit: 8 }] });
  sheet.properties.defaultRowHeight = 22;
  sheet.columns = [
    { width: 6 }, { width: 36 }, { width: 32 }, { width: 14 }, { width: 16 }, { width: 16 }, { width: 14 },
  ];
  sheet.mergeCells('A1:G1');
  sheet.getCell('A1').value = 'CRONOGRAMA DE ACTIVIDADES';
  sheet.getCell('A1').font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '146C80' } };
  sheet.getCell('A1').alignment = { vertical: 'middle' };
  sheet.getRow(1).height = 34;
  sheet.mergeCells('A2:B4');
  ['A2', 'A3', 'A4', 'B2', 'B3', 'B4'].forEach((cellAddress) => {
    sheet.getCell(cellAddress).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '123F4D' } };
  });
  const imageId = workbook.addImage({ base64: logoData, extension: logoData.includes('svg') ? 'svg' : 'png' });
  sheet.addImage(imageId, { tl: { col: 0.2, row: 1.2 }, ext: { width: 118, height: 56 } });
  sheet.mergeCells('C2:G2');
  sheet.getCell('C2').value = proyecto.Nombre;
  sheet.getCell('C2').font = { name: 'Arial', size: 16, bold: true, color: { argb: '146C80' } };
  sheet.mergeCells('C3:G3');
  sheet.getCell('C3').value = proyecto.Descripcion || 'Sin descripción';
  sheet.getCell('C3').font = { name: 'Arial', size: 10, color: { argb: '5A6C73' } };
  sheet.mergeCells('C4:G4');
  sheet.getCell('C4').value = `Periodo: ${formatDate(proyecto.FechaInicio)} — ${formatDate(proyecto.FechaFin)}`;
  sheet.getCell('C4').font = { name: 'Arial', size: 10, bold: true, color: { argb: '168AAD' } };
  sheet.mergeCells('A6:G6');
  sheet.getCell('A6').value = 'DETALLE DE ACTIVIDADES';
  sheet.getCell('A6').font = { name: 'Arial', size: 11, bold: true, color: { argb: '146C80' } };
  sheet.getRow(6).height = 24;
  const headerRow = sheet.getRow(8);
  ['#', 'Actividad', 'Asignado a', 'Progreso', 'Inicio', 'Fecha límite', 'Estado'].forEach((value, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = value;
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '168AAD' } };
    cell.alignment = { vertical: 'middle', horizontal: index === 0 || index === 3 ? 'center' : 'left' };
    cell.border = { bottom: { style: 'medium', color: { argb: '0C6F8B' } } };
  });
  headerRow.height = 28;
  tareas.forEach((tarea, index) => {
    const row = sheet.addRow([index + 1, tarea.Descripcion, employeeName(tarea.empleado), Number(tarea.Progreso) || 0, proyecto.FechaInicio || '', tarea.FechaLimite || '', tarea.Estado || 'Por Hacer']);
    row.height = 26;
    row.eachCell((cell, column) => {
      cell.font = { name: 'Arial', size: 10, color: { argb: '263942' } };
      cell.alignment = { vertical: 'middle', horizontal: column === 1 || column === 4 ? 'center' : 'left', wrapText: column === 2 || column === 3 };
      cell.border = { bottom: { style: 'thin', color: { argb: 'D7E3E6' } } };
      if (index % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F4F9FA' } };
    });
    row.getCell(4).numFmt = '0"%"';
    row.getCell(4).font = { name: 'Arial', size: 10, bold: true, color: { argb: '168AAD' } };
    row.getCell(5).numFmt = 'dd-mmm-yyyy';
    row.getCell(6).numFmt = 'dd-mmm-yyyy';
    row.getCell(7).font = { name: 'Arial', size: 10, bold: true, color: { argb: Number(tarea.Progreso) >= 100 ? '28A56A' : Number(tarea.Progreso) > 0 ? 'D18A00' : '9A6A75' } };
  });
  sheet.autoFilter = { from: 'A8', to: 'G8' };
  sheet.views = [{ state: 'frozen', ySplit: 8 }];
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  return { blob, fileName: `cronograma-${proyecto.Nombre.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.xlsx`, logoData };
};

const downloadBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const ScheduleExportPreview = ({ preview, proyecto, onClose, onDownload }) => {
  if (!preview) return null;
  const isExcel = preview.type === 'excel';
  return (
    <Modal isOpen={Boolean(preview)} onClose={onClose} className="export-preview-modal">
      <div className="export-preview-header">
        <div><span>PREVISUALIZACIÓN</span><h2>{isExcel ? 'Cronograma en Excel' : 'Cronograma en PDF'}</h2></div>
        <div className="export-preview-logo"><img src={preview.logoData} alt="SPI RH" /></div>
      </div>
      {isExcel ? (
        <div className="export-preview-excel">
          <div className="export-preview-project"><strong>{proyecto.Nombre}</strong><span>{proyecto.Descripcion}</span><small>{formatDate(proyecto.FechaInicio)} — {formatDate(proyecto.FechaFin)}</small></div>
          <div className="export-preview-table-wrap"><table><thead><tr><th>#</th><th>Actividad</th><th>Asignado a</th><th>Progreso</th><th>Inicio</th><th>Fecha límite</th><th>Estado</th></tr></thead><tbody>{preview.tareas.map((tarea, index) => { const progress = Number(tarea.Progreso) || 0; return <tr key={tarea.TareaID || index}><td>{index + 1}</td><td>{tarea.Descripcion}</td><td>{employeeName(tarea.empleado)}</td><td className="preview-progress">{progress}%</td><td>{formatDate(proyecto.FechaInicio)}</td><td>{formatDate(tarea.FechaLimite)}</td><td><span className={`preview-status preview-status-${progress >= 100 ? 'done' : progress > 0 ? 'active' : 'pending'}`}>{tarea.Estado}</span></td></tr>; })}</tbody></table></div>
        </div>
      ) : <iframe className="export-preview-pdf" src={preview.url} title="Previsualización del cronograma en PDF" />}
      <div className="export-preview-actions"><button type="button" className="cancel-btn" onClick={onClose}>Cancelar</button><button type="button" className="register-btn" onClick={onDownload}>Descargar {isExcel ? 'Excel' : 'PDF'}</button></div>
    </Modal>
  );
};

const ProjectSchedule = ({ proyecto, tareas, scheduleRef, logoData, onExportExcel, onExportPdf }) => {
  const start = new Date(`${proyecto.FechaInicio}T00:00:00`);
  const end = new Date(`${proyecto.FechaFin}T00:00:00`);
  const totalDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
  const slotSize = 7;
  const slotCount = Math.ceil(totalDays / slotSize);
  const slots = Array.from({ length: slotCount }, (_, index) => {
    const date = new Date(start);
    date.setDate(date.getDate() + index * slotSize);
    return date;
  });
  const getDayIndex = (date) => {
    if (!date) return totalDays - 1;
    return Math.max(0, Math.min(totalDays - 1, Math.round((new Date(`${date}T00:00:00`).getTime() - start.getTime()) / 86400000)));
  };

  return (
    <section className="project-schedule-panel">
      <div className="project-schedule-intro">
        <div><h2>Cronograma de actividades</h2><p>Vista generada automáticamente con las tareas y fechas del proyecto.</p></div>
        <div className="project-schedule-export-actions"><button type="button" onClick={onExportExcel}>Exportar Excel</button><button type="button" onClick={onExportPdf}>Exportar PDF</button></div>
      </div>
      <div ref={scheduleRef} className="project-schedule-export-content"><div className="project-schedule-export-brand"><img src={logoData || spiLogo} alt="SPI RH" /><div><strong>{proyecto.Nombre}</strong><span>{formatDate(proyecto.FechaInicio)} — {formatDate(proyecto.FechaFin)}</span></div></div>
      {tareas.length ? <div className="project-excel-schedule">
        <div className="project-excel-header">
          <span>Actividad</span><span>Asignado a</span><span>Progreso</span><span>Inicio</span><span>Fin</span><span>Días</span>
          <div className="project-excel-timeline-header">{slots.map((date, index) => <span key={index}>{date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}</span>)}</div>
        </div>
        <div className="project-excel-rows">{[...tareas].sort((a, b) => String(a.FechaLimite || '').localeCompare(String(b.FechaLimite || ''))).map((tarea, index) => {
        const avance = Math.max(0, Math.min(100, Number(tarea.Progreso) || 0));
        const endIndex = getDayIndex(tarea.FechaLimite);
        const duration = endIndex + 1;
        const completedDays = Math.round(duration * (avance / 100));
        const statusClass = avance >= 100 ? 'status-complete' : avance > 0 ? 'status-active' : 'status-pending';
        return <article className={`project-schedule-row ${statusClass}`} key={tarea.TareaID}>
          <span className="project-excel-activity"><b>{String(index + 1).padStart(2, '0')}</b><strong>{tarea.Descripcion}</strong></span>
          <span className="project-excel-assignee">{employeeName(tarea.empleado)}</span>
          <span className="project-excel-progress">{avance}%</span>
          <span>{formatDate(proyecto.FechaInicio)}</span>
          <span>{formatDate(tarea.FechaLimite)}</span>
          <span>{duration} días</span>
          <div className="project-excel-timeline" style={{ gridTemplateColumns: `repeat(${slotCount}, minmax(24px, 1fr))` }}>{slots.map((_, slotIndex) => { const dayStart = slotIndex * slotSize; const active = dayStart <= endIndex; const done = dayStart < completedDays; return <span className={`${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`} key={slotIndex} />; })}</div>
        </article>;
      })}</div></div> : <p className="admin-detail-empty">Aún no hay tareas para mostrar en el cronograma.</p>}
      <div className="project-schedule-legend"><span><i className="legend-progress" />Avance realizado</span><span><i className="legend-plan" />Periodo de la tarea</span><span><i className="legend-empty" />Sin actividad</span></div></div>
    </section>
  );
};

const ProyectoDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proyecto, setProyecto] = useState(null);
  const [area, setArea] = useState(null);
  const [personas, setPersonas] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isEditingTask, setIsEditingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isDeleteTaskModalOpen, setIsDeleteTaskModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isAssignEmployeeModalOpen, setIsAssignEmployeeModalOpen] = useState(false);
  const [availableEmployees, setAvailableEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [employeeError, setEmployeeError] = useState('');
  const [newTask, setNewTask] = useState({ Descripcion: '', EmpleadoID: '', Progreso: 0, FechaLimite: '' });
  const [taskError, setTaskError] = useState('');
  const [activeTab, setActiveTab] = useState('resumen');
  const [scheduleLogo, setScheduleLogo] = useState('');
  const [exportPreview, setExportPreview] = useState(null);
  const scheduleRef = useRef(null);

  useEffect(() => {
    imageToDataUrl(spiLogo).then(setScheduleLogo).catch(() => setScheduleLogo(spiLogo));
  }, []);

  const handleExportExcel = async () => {
    try { const result = await exportScheduleAsExcel(proyecto, tareas); setExportPreview({ type: 'excel', ...result, tareas }); } catch (error) { console.error(error); toast.error('No se pudo preparar el Excel.'); }
  };

  const handleExportPdf = async () => {
    if (!scheduleRef.current) return;
    try {
      const logoData = scheduleLogo || await imageToDataUrl(spiLogo);
      const exportNode = scheduleRef.current.cloneNode(true);
      exportNode.classList.add('project-schedule-pdf-content');
      exportNode.querySelectorAll('img').forEach((image) => { image.src = logoData; });
      exportNode.style.background = '#ffffff';
      exportNode.style.padding = '18px';
      exportNode.style.width = '1120px';
      const blob = await html2pdf().set({ margin: 6, filename: `cronograma-${proyecto.Nombre.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' } }).from(exportNode).outputPdf('blob');
      setExportPreview({ type: 'pdf', blob, url: URL.createObjectURL(blob), fileName: `cronograma-${proyecto.Nombre.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`, logoData, tareas });
    } catch (error) { console.error(error); toast.error('No se pudo exportar el PDF.'); }
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const [proyectos, areas, asignaciones, todasLasTareas] = await Promise.all([
        fetchProyectos(),
        fetchAreasTrabajo(),
        fetchEmpleadosProyecto(id),
        fetchTareas(),
      ]);
      const found = proyectos.find((item) => Number(item.ProyectoID) === Number(id));
      if (!found) {
        setHasError(true);
        return;
      }
      const empleadosConDetalles = await Promise.all(asignaciones.map(async (asignacion) => ({
        ...asignacion,
        empleado: await fetchEmpleadoById(asignacion.Empleado),
      })));
      const tareasProyecto = todasLasTareas.filter((tarea) => Number(tarea.ProyectoID) === Number(id));
      const tareasConResponsable = await Promise.all(tareasProyecto.map(async (tarea) => ({
        ...tarea,
        empleado: await fetchEmpleadoById(tarea.EmpleadoID),
      })));
      setProyecto(found);
      setArea(areas.find((item) => Number(item.AreaTrabajoID) === Number(found.AreaTrabajoID)) || null);
      setPersonas(empleadosConDetalles);
      setTareas(tareasConResponsable);
    } catch (error) {
      console.error('Error cargando el detalle del proyecto:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { loadData(); }, [loadData]);

  const closeTaskModal = () => {
    setIsTaskModalOpen(false);
    setIsEditingTask(false);
    setEditingTaskId(null);
    setNewTask({ Descripcion: '', EmpleadoID: '', Progreso: 0, FechaLimite: '' });
    setTaskError('');
  };

  const openCreateTaskModal = () => {
    setIsEditingTask(false);
    setEditingTaskId(null);
    setNewTask({ Descripcion: '', EmpleadoID: '', Progreso: 0, FechaLimite: '' });
    setTaskError('');
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (tarea) => {
    setIsEditingTask(true);
    setEditingTaskId(tarea.TareaID);
    setNewTask({
      Descripcion: tarea.Descripcion || '',
      EmpleadoID: tarea.EmpleadoID,
      Progreso: Number(tarea.Progreso) || 0,
      FechaLimite: tarea.FechaLimite || '',
    });
    setTaskError('');
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async () => {
    if (!newTask.Descripcion.trim() || !newTask.EmpleadoID || !newTask.FechaLimite) {
      setTaskError('Captura la descripción, fecha límite y empleado.');
      return;
    }

    try {
      const progreso = Number(newTask.Progreso) || 0;
      const taskPayload = {
        Descripcion: newTask.Descripcion.trim(),
        Estado: progreso >= 100 ? 'Terminado' : progreso > 0 ? 'En Proceso' : 'Por Hacer',
        Progreso: progreso,
        FechaLimite: newTask.FechaLimite,
        EmpleadoID: newTask.EmpleadoID,
        ProyectoID: id,
      };
      if (isEditingTask) {
        await updateTarea(editingTaskId, taskPayload);
      } else {
        await createTarea(taskPayload);
      }
      closeTaskModal();
      await loadData();
      toast.success(isEditingTask ? 'Tarea actualizada correctamente.' : 'Tarea creada correctamente.');
    } catch (error) {
      console.error('Error creando la tarea:', error);
      setTaskError('No se pudo crear la tarea. Intenta nuevamente.');
    }
  };

  const openDeleteTaskModal = (tarea) => {
    setTaskToDelete(tarea);
    setIsDeleteTaskModalOpen(true);
  };

  const closeDeleteTaskModal = () => {
    setTaskToDelete(null);
    setIsDeleteTaskModalOpen(false);
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await deleteTarea(taskToDelete.TareaID);
      closeDeleteTaskModal();
      await loadData();
      toast.success('Tarea eliminada correctamente.');
    } catch (error) {
      console.error('Error eliminando la tarea:', error);
      toast.error('No se pudo eliminar la tarea.');
    }
  };

  const openAssignEmployeeModal = async () => {
    setEmployeeError('');
    setSelectedEmployeeId('');
    try {
      const employees = await fetchEmpleados();
      const assignedIds = new Set(personas.map((item) => Number(item.Empleado)));
      setAvailableEmployees(employees.filter((employee) => !assignedIds.has(Number(employee.EmpleadoID))));
      setIsAssignEmployeeModalOpen(true);
    } catch (error) {
      console.error('Error cargando empleados disponibles:', error);
      setEmployeeError('No se pudieron cargar los empleados disponibles.');
    }
  };

  const closeAssignEmployeeModal = () => {
    setIsAssignEmployeeModalOpen(false);
    setSelectedEmployeeId('');
    setEmployeeError('');
  };

  const handleAssignEmployee = async () => {
    if (!selectedEmployeeId) {
      setEmployeeError('Selecciona un empleado.');
      return;
    }
    try {
      await addEmpleadoToProyecto({ Empleado: selectedEmployeeId, Proyecto: id, FechaAsignacion: new Date().toISOString().split('T')[0] });
      closeAssignEmployeeModal();
      await loadData();
      toast.success('Empleado asignado al proyecto.');
    } catch (error) {
      console.error('Error asignando empleado:', error);
      setEmployeeError('No se pudo asignar el empleado.');
    }
  };

  if (isLoading) return <main className="admin-detail-page"><p className="admin-detail-feedback">Cargando detalle...</p></main>;
  if (hasError || !proyecto) return <main className="admin-detail-page"><button className="admin-detail-back" onClick={() => navigate('/proyecto')}>← Volver a proyectos</button><p className="admin-detail-feedback">No se encontró el proyecto.</p></main>;

  const progreso = Math.max(0, Math.min(100, Number(proyecto.Progreso) || 0));
  const tareasTerminadas = tareas.filter((tarea) => Number(tarea.Progreso) >= 100).length;

  return (
    <main className="admin-detail-page project-detail-page">
      <ToastContainer />
      <ScheduleExportPreview preview={exportPreview} proyecto={proyecto} onClose={() => { if (exportPreview?.url) URL.revokeObjectURL(exportPreview.url); setExportPreview(null); }} onDownload={() => downloadBlob(exportPreview.blob, exportPreview.fileName)} />
      <button className="admin-detail-back" onClick={() => navigate('/proyecto')}>← Volver a proyectos</button>
      <header className="admin-detail-header project-detail-hero">
        <div><p className="admin-detail-kicker">Proyecto</p><h1>{proyecto.Nombre}</h1><p className="admin-detail-lead">{proyecto.Descripcion}</p></div>
        <div className="project-detail-progress-number"><strong>{progreso}%</strong><span>{ProjectStatus({ progreso })}</span></div>
      </header>

      <section className="admin-detail-summary project-detail-summary">
        <div><span>Área de trabajo</span><strong>{area?.Nombre || 'Sin área asignada'}</strong></div>
        <div><span>Periodo</span><strong>{formatDate(proyecto.FechaInicio)} — {formatDate(proyecto.FechaFin)}</strong></div>
        <div><span>Equipo</span><strong>{personas.length} integrantes</strong></div>
      </section>

      <nav className="project-detail-tabs" aria-label="Secciones del proyecto">
        <button type="button" className={activeTab === 'resumen' ? 'is-active' : ''} onClick={() => setActiveTab('resumen')}>Resumen</button>
        <button type="button" className={activeTab === 'cronograma' ? 'is-active' : ''} onClick={() => setActiveTab('cronograma')}>Cronograma</button>
      </nav>

      {activeTab === 'resumen' ? <>
      <section className="admin-detail-section">
        <div className="admin-detail-section-heading"><div><p className="admin-detail-kicker">Seguimiento</p><h2>Avance del proyecto</h2></div><strong>{progreso}%</strong></div>
        <div className="admin-detail-progress"><span style={{ width: `${progreso}%` }} /></div>
        <div className="admin-detail-dates"><span>{formatDate(proyecto.FechaInicio)}</span><span>{formatDate(proyecto.FechaFin)}</span></div>
      </section>

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading project-task-heading">
          <div><p className="admin-detail-kicker">Trabajo</p><h2>Tareas del proyecto</h2></div>
          <div className="project-task-actions"><div className="project-task-summary"><strong>{tareas.length}</strong><span>tareas · {tareasTerminadas} terminadas</span></div><button type="button" className="project-assign-employee-btn" onClick={openAssignEmployeeModal}>+ Asignar empleado</button><button type="button" className="project-add-task-btn" onClick={openCreateTaskModal}>+ Nueva tarea</button></div>
        </div>
        {tareas.length ? (
          <div className="project-detail-task-list">
            {tareas.map((tarea, index) => {
              const avance = Math.max(0, Math.min(100, Number(tarea.Progreso) || 0));
              return (
                <article className="project-detail-task" key={tarea.TareaID}>
                  <div className="project-detail-task-index">{String(index + 1).padStart(2, '0')}</div>
                  <div className="project-detail-task-content">
                    <div className="project-detail-task-main">
                      <div><span className="project-detail-task-label">Tarea</span><h3>{tarea.Descripcion}</h3></div>
                      <strong className={`project-task-status task-status-${String(tarea.Estado).toLocaleLowerCase().replaceAll(' ', '-')}`}>{tarea.Estado}</strong>
                    </div>
                    <div className="project-detail-task-footer">
                      <div className="project-task-assignee">
                        <img src={photoUrl(tarea.empleado?.Foto)} alt={`Foto de ${employeeName(tarea.empleado)}`} />
                        <div><span>Responsable</span><strong>{employeeName(tarea.empleado)}</strong></div>
                      </div>
                      <span className="project-task-deadline">Límite: {formatDate(tarea.FechaLimite)}</span>
                      <div className="project-detail-task-progress"><div className="task-progress-bar"><span style={{ width: `${avance}%` }} /></div><strong>{avance}%</strong></div>
                    </div>
                    <div className="project-detail-task-actions">
                      <button type="button" className="project-task-edit-btn" onClick={() => openEditTaskModal(tarea)}>Editar</button>
                      <button type="button" className="project-task-delete-btn" onClick={() => openDeleteTaskModal(tarea)}>Eliminar</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <p className="admin-detail-empty">Aún no hay tareas registradas.</p>}
      </section>

      </> : <ProjectSchedule proyecto={proyecto} tareas={tareas} scheduleRef={scheduleRef} logoData={scheduleLogo} onExportExcel={handleExportExcel} onExportPdf={handleExportPdf} />}

      <Modal isOpen={isTaskModalOpen} onClose={closeTaskModal}>
        <h2>{isEditingTask ? 'Editar tarea' : 'Nueva tarea'}</h2>
        <label htmlFor="project-task-description">Descripción</label>
        <input
          id="project-task-description"
          type="text"
          placeholder="Ej. Validar documentos del expediente"
          value={newTask.Descripcion}
          onChange={(event) => setNewTask({ ...newTask, Descripcion: event.target.value })}
        />
        <label htmlFor="project-task-assignee">Empleado asignado</label>
        <select
          id="project-task-assignee"
          value={newTask.EmpleadoID}
          onChange={(event) => setNewTask({ ...newTask, EmpleadoID: event.target.value })}
        >
          <option value="">Selecciona un integrante</option>
          {personas.map((asignacion) => (
            <option key={asignacion.Empleado} value={asignacion.Empleado}>
              {employeeName(asignacion.empleado)}
            </option>
          ))}
        </select>
        {!personas.length && <p className="project-task-form-note">Primero asigna integrantes al proyecto para poder crear tareas.</p>}
        <label htmlFor="project-task-deadline">Fecha límite</label>
        <input
          id="project-task-deadline"
          type="date"
          min={proyecto.FechaInicio}
          max={proyecto.FechaFin}
          value={newTask.FechaLimite}
          onChange={(event) => setNewTask({ ...newTask, FechaLimite: event.target.value })}
        />
        <label htmlFor="project-task-progress">Avance inicial: {newTask.Progreso}%</label>
        <input
          id="project-task-progress"
          type="range"
          min="0"
          max="100"
          value={newTask.Progreso}
          onChange={(event) => setNewTask({ ...newTask, Progreso: Number(event.target.value) })}
        />
        {taskError && <div className="error-message">{taskError}</div>}
        <div className="modal-buttons">
          <button type="button" className="cancel-btn" onClick={closeTaskModal}>Cancelar</button>
          <button type="button" className="register-btn" onClick={handleSaveTask}>{isEditingTask ? 'Guardar cambios' : 'Crear tarea'}</button>
        </div>
      </Modal>

      <Modal isOpen={isDeleteTaskModalOpen} onClose={closeDeleteTaskModal}>
        <h2>Eliminar tarea</h2>
        <p>¿Deseas eliminar la tarea <strong>{taskToDelete?.Descripcion}</strong>?</p>
        <div className="modal-buttons">
          <button type="button" className="cancel-btn" onClick={closeDeleteTaskModal}>Cancelar</button>
          <button type="button" className="project-task-delete-confirm" onClick={handleDeleteTask}>Eliminar</button>
        </div>
      </Modal>

      <Modal isOpen={isAssignEmployeeModalOpen} onClose={closeAssignEmployeeModal}>
        <h2>Asignar empleado</h2>
        <p className="project-assignment-modal-copy">El empleado podrá recibir tareas de este proyecto después de ser asignado.</p>
        <label htmlFor="project-employee-select">Empleado disponible</label>
        <select id="project-employee-select" value={selectedEmployeeId} onChange={(event) => setSelectedEmployeeId(event.target.value)}>
          <option value="">Selecciona un empleado</option>
          {availableEmployees.map((employee) => <option key={employee.EmpleadoID} value={employee.EmpleadoID}>{employee.NombrePila} {employee.ApellidoPat}</option>)}
        </select>
        {!availableEmployees.length && <p className="project-task-form-note">No hay empleados disponibles del área que aún no estén asignados.</p>}
        {employeeError && <div className="error-message">{employeeError}</div>}
        <div className="modal-buttons">
          <button type="button" className="cancel-btn" onClick={closeAssignEmployeeModal}>Cancelar</button>
          <button type="button" className="register-btn" onClick={handleAssignEmployee} disabled={!availableEmployees.length}>Asignar</button>
        </div>
      </Modal>
    </main>
  );
};

export default ProyectoDetailPage;
