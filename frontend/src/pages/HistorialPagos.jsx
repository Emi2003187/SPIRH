import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  fetchPrenomina, 
  fetchContratacion, 
  fetchAsistencia, 
  fetchHorario, 
  fetchEmpleados, 
  fetchCredenciales, 
  fetchDepartamento, 
  deletePrenomina
} from '../api/hp';
import { startOfWeek, endOfWeek, format, parseISO, isWithinInterval } from 'date-fns';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/HpagosPage.css';
import usuario from '../assets/usuario.png';
import Modal from '../components/Modal'; // Asumiendo que tienes un componente Modal

const Hpagos = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtro, setFiltro] = useState('');
  const [expandedWeekIndex, setExpandedWeekIndex] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const prenominaData = await fetchPrenomina();
        const contratacionData = await fetchContratacion();
        const asistenciaData = await fetchAsistencia();
        const horarioData = await fetchHorario();
        const employeeData = await fetchEmpleados();
        const credencialesData = await fetchCredenciales();
        const departamentoData = await fetchDepartamento();

        const processedPayments = prenominaData.map((pago) => {
          const contratacion = contratacionData.find((c) => c.Empleado === pago.Empleado);
          const salarioBase = contratacion ? parseFloat(contratacion.SalarioInicial) : parseFloat(pago.SalarioBase);

          const asistenciaEmpleado = asistenciaData.filter((a) => a.Empleado === pago.Empleado);
          const horarioEmpleado = horarioData.find((h) => h.HorarioID === contratacion?.HorarioID);
          let deducciones = parseFloat(pago.Deducciones) || 0;

          if (horarioEmpleado) {
            const diasTrabajo = parseInt(horarioEmpleado.Dias, 10);
            const ausencias = asistenciaEmpleado.filter((asistencia) => asistencia.Estado === 'Ausente').length;
            deducciones = ausencias * 80; // 80 por cada falta
          }

          const empleado = employeeData.find((emp) => emp.EmpleadoID === pago.Empleado);
          const credencial = credencialesData.find((cred) => cred.CredencialID === empleado?.Credenciales);
          const fullName = `${empleado.NombrePila} ${empleado.ApellidoPat} ${empleado.ApellidoMat}`;
          const foto = empleado.Foto ? empleado.Foto : usuario;

          const departamento = departamentoData.find((dep) => dep.DepartamentoID === contratacion?.AreaTrabajo);
          const departamentoNombre = departamento ? departamento.Nombre : 'N/A';

          const otrosPagos = parseFloat(pago.OtrosPagos) || 0;

          const tiempoExtra = calcularTiempoExtra(asistenciaEmpleado);

          const total = (salarioBase + otrosPagos + tiempoExtra - deducciones).toFixed(2);

          return {
            ...pago,
            EmpleadoNombre: fullName,
            SalarioBase: salarioBase.toFixed(2),
            Deducciones: deducciones.toFixed(2),
            Total: total,
            Departamento: departamentoNombre,
            Correo: credencial?.Correo || 'N/A',
            Foto: foto,
            TiempoExtra: tiempoExtra.toFixed(2),
          };
        }).sort((a, b) => new Date(a.FechaPago) - new Date(b.FechaPago));

        setPayments(processedPayments);
        setExpandedWeekIndex(null); // Resetear el índice al cambiar los pagos
      } catch (error) {
        console.error('Error fetching payment data:', error);
      }
    };

    fetchPayments();
  }, []);

  const calcularTiempoExtra = (asistenciaData) => {
    const fechaFin = new Date();
    const startOfLastWeek = startOfWeek(fechaFin, { weekStartsOn: 1 });
    const endOfLastWeek = endOfWeek(startOfLastWeek, { weekStartsOn: 1 });

    const asistenciaSemana = asistenciaData.filter(asistencia =>
      isWithinInterval(parseISO(asistencia.Fecha), {
        start: startOfLastWeek,
        end: endOfLastWeek
      }) && asistencia.Estado === 'Presente'
    );

    return asistenciaSemana.length >= 6 ? 600.00 : 0;
  };

  const handleToggleWeek = (index) => {
    const weekKeys = Object.keys(weeksGroupedPayments);
    if (index < weekKeys.length) {
      setExpandedWeekIndex(prevIndex => prevIndex === index ? null : index);
    }
  };

  const handleRowClick = (payment) => {
    setSelectedPayment(payment);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPayment(null);
  };

  const handleDeletePayment = async () => {
    if (!selectedPayment) return;
    
    try {
      await deletePrenomina(selectedPayment.PrenominaID);
      setPayments(payments.filter(payment => payment.PrenominaID !== selectedPayment.PrenominaID));
      handleCloseModal();
      toast.success('Prenomina eliminada correctamente.');
    } catch (error) {
      console.error('Error deleting payment:', error);
      toast.error('Error al eliminar la prenomina.');
    }
  };

  const groupPaymentsByWeek = (payments) => {
    const weeks = {};
    payments.forEach((payment) => {
      const paymentDate = parseISO(payment.FechaPago);
      const startOfWeekDate = startOfWeek(paymentDate, { weekStartsOn: 1 });
      const endOfWeekDate = endOfWeek(paymentDate, { weekStartsOn: 1 });
      const weekLabel = `Semana ${format(startOfWeekDate, 'yyyy/MM/dd')} - ${format(endOfWeekDate, 'yyyy/MM/dd')}`;

      if (!weeks[weekLabel]) {
        weeks[weekLabel] = [];
      }
      weeks[weekLabel].push(payment);
    });
    return weeks;
  };

  const weeksGroupedPayments = groupPaymentsByWeek(payments);

  const filteredPayments = payments.filter((payment) => {
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    return (
      payment.EmpleadoNombre.toLowerCase().includes(lowerCaseSearchTerm) ||
      payment.Departamento.toLowerCase().includes(lowerCaseSearchTerm) ||
      payment.FechaPago.toLowerCase().includes(lowerCaseSearchTerm)
    );
  });

  const sortedFilteredPayments = filteredPayments.sort((a, b) => {
    if (filtro === 'nombre') {
      return a.EmpleadoNombre.localeCompare(b.EmpleadoNombre);
    } else if (filtro === 'departamento') {
      return a.Departamento.localeCompare(b.Departamento);
    } else if (filtro === 'fecha') {
      return new Date(a.FechaPago) - new Date(b.FechaPago);
    }
    return 0;
  });

  return (
    <div className="hpagos-container">
      <ToastContainer />
      <h1>Historial de pagos</h1>
      <div className="filter-container">
        <div className="left">
          <label htmlFor="filter">Filtrar por:</label>
          <select id="filter" onChange={(e) => setFiltro(e.target.value)} value={filtro}>
            <option value="">Seleccionar filtro</option>
            <option value="nombre">Nombre</option>
            <option value="departamento">Departamento</option>
            <option value="fecha">Fecha</option>
          </select>
        </div>
        <div className="center">
          <input
            type="text"
            placeholder="Buscar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="right">
          <button className="nuevo-btn" onClick={() => navigate('/prenomina/genpagos')}>Generar pagos</button>
        </div>
      </div>
      <div className="weeks-container">
        {Object.keys(weeksGroupedPayments).map((weekLabel, index) => (
          <button
            key={index}
            onClick={() => handleToggleWeek(index)}
            className={`week-button ${expandedWeekIndex === index ? 'active' : ''}`}
          >
            {expandedWeekIndex === index ? `${weekLabel}` : `Semana ${index + 1}`}
          </button>
        ))}
      </div>
      {expandedWeekIndex !== null && (
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Empleado</th>
              <th>Departamento</th>
              <th>Correo</th>
              <th>Monto</th>
              <th>Fecha</th>
              <th>Deducciones</th>
              <th>Otros Pagos</th>
              <th>Tiempo Extra</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {weeksGroupedPayments[Object.keys(weeksGroupedPayments)[expandedWeekIndex]]?.map((payment, index) => (
              <tr key={payment.PrenominaID} onClick={() => handleRowClick(payment)} style={{ cursor: 'pointer' }}>
                <td className='center'>{index + 1}</td>
                <td className="employee-cell">
                  <img src={payment.Foto} alt="Usuario" className="avatar" />
                  <span>{payment.EmpleadoNombre}</span>
                </td>
                <td>{payment.Departamento}</td>
                <td>{payment.Correo}</td>
                <td>${payment.SalarioBase}</td>
                <td>{payment.FechaPago}</td>
                <td>${payment.Deducciones}</td>
                <td>${payment.OtrosPagos}</td>
                <td>${payment.TiempoExtra}</td>
                <td>${payment.Total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {isModalOpen && selectedPayment && (
        <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
          <h2>Detalles del Pago</h2>
          <p><strong>Empleado:</strong> {selectedPayment.EmpleadoNombre}</p>
          <p><strong>Departamento:</strong> {selectedPayment.Departamento}</p>
          <p><strong>Correo:</strong> {selectedPayment.Correo}</p>
          <p><strong>Monto:</strong> ${selectedPayment.SalarioBase}</p>
          <p><strong>Fecha:</strong> {selectedPayment.FechaPago}</p>
          <p><strong>Deducciones:</strong> ${selectedPayment.Deducciones}</p>
          <p><strong>Otros Pagos:</strong> ${selectedPayment.OtrosPagos}</p>
          <p><strong>Tiempo Extra:</strong> ${selectedPayment.TiempoExtra}</p>
          <p><strong>Total:</strong> ${selectedPayment.Total}</p>
          <div className="modal-buttons">
            <button className="cancel-btn2" onClick={handleCloseModal}>Cerrar</button>
            <button className="delete-btn2" onClick={handleDeletePayment}>Eliminar</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Hpagos;
