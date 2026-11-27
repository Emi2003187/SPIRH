import React, { useState, useEffect } from 'react';
import { 
  fetchEmpleados, 
  fetchCredenciales, 
  fetchDepartamentos, 
  fetchContratacion, 
  fetchPuestos, 
  fetchAsistencia, 
  fetchBeneficios, 
  fetchPrenomina, 
  createPrenomina 
} from '../api/gp';
import { startOfWeek, endOfWeek, parseISO, isWithinInterval } from 'date-fns';
import '../css/GenerarPagosPage.css';
import usuario from '../assets/usuario.png';
import Modal from '../components/Modal';
import atras from '../assets/atras.png';
import { Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const GenerarPagos = () => {
  const [empleados, setEmpleados] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEmpleados, setFilteredEmpleados] = useState([]);
  const [selectedEmpleado, setSelectedEmpleado] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [salarioBase, setSalarioBase] = useState(0);
  const [deducciones, setDeducciones] = useState(0);
  const [salarioNeto, setSalarioNeto] = useState(0);
  const [otrosPagos, setOtrosPagos] = useState(0);
  const [beneficios, setBeneficios] = useState([]);
  const [selectedBeneficio, setSelectedBeneficio] = useState('');
  const [filtro, setFiltro] = useState('');
  const [fechaPago, setFechaPago] = useState('');
  const [bonoPresente, setBonoPresente] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const employeeData = await fetchEmpleados();
        const credencialesData = await fetchCredenciales();
        const departamentoData = await fetchDepartamentos();
        const contratacionData = await fetchContratacion();
        const puestoData = await fetchPuestos();
        const beneficiosData = await fetchBeneficios();
        const prenominaData = await fetchPrenomina(); 

        const fechaFin = new Date();
        const startOfLastWeek = startOfWeek(fechaFin, { weekStartsOn: 1 });
        const endOfLastWeek = endOfWeek(startOfLastWeek, { weekStartsOn: 1 });

        // Filtrar prenóminas de la última semana
        const prenominasUltimaSemana = prenominaData.filter(prenomina =>
          isWithinInterval(parseISO(prenomina.FechaPago), {
            start: startOfLastWeek,
            end: endOfLastWeek
          })
        );

        const processedEmpleados = employeeData.map((empleado) => {
          const credencial = credencialesData.find((cred) => cred.CredencialID === empleado.Credenciales);
          const contratacion = contratacionData.find((c) => c.Empleado === empleado.EmpleadoID);
          if (!contratacion) return null; // Exclude employees without contracts
          const departamento = departamentoData.find((dep) => dep.DepartamentoID === contratacion.AreaTrabajo);
          const puesto = puestoData.find((p) => p.PuestoID === empleado.Puesto);
          const fullName = `${empleado.NombrePila} ${empleado.ApellidoPat} ${empleado.ApellidoMat}`;
          const foto = empleado.Foto ? empleado.Foto : usuario;
          return {
            ...empleado,
            NombreCompleto: fullName,
            Correo: credencial?.Correo || 'N/A',
            Foto: foto,
            Departamento: departamento ? departamento.Nombre : 'N/A',
            Puesto: puesto ? puesto.Nombre : 'N/A',
          };
        }).filter(Boolean).sort((a, b) => a.EmpleadoID - b.EmpleadoID);

        // Filtrar empleados que ya tienen prenómina en la última semana
        const empleadosSinPrenomina = processedEmpleados.filter(empleado => 
          !prenominasUltimaSemana.some(prenomina => prenomina.Empleado === empleado.EmpleadoID)
        );

        setEmpleados(empleadosSinPrenomina);
        setFilteredEmpleados(empleadosSinPrenomina);
        setBeneficios(beneficiosData);

      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    setFilteredEmpleados(
      empleados.filter((empleado) =>
        empleado.NombreCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
        empleado.Departamento.toLowerCase().includes(searchTerm.toLowerCase()) ||
        empleado.Puesto.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, empleados]);

  useEffect(() => {
    ordenarEmpleados(filtro);
  }, [filtro, empleados]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e) => {
    setFiltro(e.target.value);
  };

  const ordenarEmpleados = (filtro) => {
    const empleadosOrdenados = [...empleados];
    if (filtro === 'nombre') {
      empleadosOrdenados.sort((a, b) => a.NombreCompleto.localeCompare(b.NombreCompleto));
    } else if (filtro === 'puesto') {
      empleadosOrdenados.sort((a, b) => a.Puesto.localeCompare(b.Puesto));
    } else if (filtro === 'departamento') {
      empleadosOrdenados.sort((a, b) => a.Departamento.localeCompare(b.Departamento));
    }
    setFilteredEmpleados(empleadosOrdenados);
  };

  const handleGenerarPago = async (empleado) => {
    try {
      const contratacionData = await fetchContratacion();
      const asistenciaData = await fetchAsistencia();

      const contratacion = contratacionData.find((c) => c.Empleado === empleado.EmpleadoID);
      const salarioBase = contratacion ? parseFloat(contratacion.SalarioInicial) : 0;

      const asistenciaEmpleado = asistenciaData.filter((a) => a.Empleado === empleado.EmpleadoID);

      const deducciones = calcularDeduccionesPorAusencia(asistenciaEmpleado, salarioBase);
      const bonoPresente = calcularBonoPresente(asistenciaEmpleado);

      setSelectedEmpleado(empleado);
      setSalarioBase(salarioBase);
      setDeducciones(deducciones);
      setBonoPresente(bonoPresente);
      setSalarioNeto(salarioBase + bonoPresente + otrosPagos - deducciones);
      setOtrosPagos(0); 
      setFechaPago(new Date().toISOString().split('T')[0]); 
      setIsModalOpen(true);
    } catch (error) {
      console.error('Error generating payment data:', error);
    }
  };

  const calcularDeduccionesPorAusencia = (asistenciaData, salarioBase) => {
    const fechaFin = new Date(); 
    const startOfLastWeek = startOfWeek(fechaFin, { weekStartsOn: 1 });
    const endOfLastWeek = endOfWeek(startOfLastWeek, { weekStartsOn: 1 });

    const asistenciaSemana = asistenciaData.filter(asistencia =>
      isWithinInterval(parseISO(asistencia.Fecha), {
        start: startOfLastWeek,
        end: endOfLastWeek
      })
    );

    const ausencias = asistenciaSemana.filter(asistencia => asistencia.Estado === 'Ausente').length;

    const deduccionesTotales = ausencias >= 5 ? salarioBase : ausencias === 4 ? salarioBase / 2 : ausencias * 80;

    return deduccionesTotales;
  };

  const calcularBonoPresente = (asistenciaData) => {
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

  const handleOtrosPagosChange = (e) => {
    const otrosPagos = parseFloat(e.target.value) || 0;
    setOtrosPagos(otrosPagos);
    setSalarioNeto(salarioBase + bonoPresente + otrosPagos - deducciones);
  };

  const handleDeduccionesChange = (e) => {
    const deducciones = parseFloat(e.target.value) || 0;
    setDeducciones(deducciones);
    setSalarioNeto(salarioBase + bonoPresente + otrosPagos - deducciones);
  };

  const handleBeneficioChange = (e) => {
    const beneficioID = e.target.value;
    setSelectedBeneficio(beneficioID);

    const selectedBeneficio = beneficios.find(b => b.BeneficioID === parseInt(beneficioID));
    if (selectedBeneficio) {
      const monto = parseFloat(selectedBeneficio.Monto);
      setOtrosPagos(monto);
      setSalarioNeto(salarioBase + bonoPresente + monto - deducciones);
    } else {
      setOtrosPagos(0);
      setSalarioNeto(salarioBase + bonoPresente - deducciones);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmpleado(null);
    setSalarioBase(0);
    setDeducciones(0);
    setSalarioNeto(0);
    setOtrosPagos(0);
    setSelectedBeneficio('');
    setBonoPresente(0);
  };

  const handleGenerarPrenomina = async () => {
    try {
      await createPrenomina({
        FechaPago: fechaPago,
        SalarioBase: salarioBase.toFixed(2),
        SalarioNeto: salarioNeto.toFixed(2),
        OtrosPagos: otrosPagos.toFixed(2),
        Deducciones: deducciones.toFixed(2),
        Empleado: selectedEmpleado.EmpleadoID,
      });

      // Eliminar el empleado de la lista al generar el pago
      setEmpleados(empleados.filter(e => e.EmpleadoID !== selectedEmpleado.EmpleadoID));
      setFilteredEmpleados(filteredEmpleados.filter(e => e.EmpleadoID !== selectedEmpleado.EmpleadoID));

      toast.success('Pago generado correctamente.');
      handleCloseModal();
    } catch (error) {
      console.error('Error generating prenomina:', error);
      toast.error('Error al generar el pago.');
    }
  };

  return (
    <div className="generar-pagos-container">
      <ToastContainer />
      <div className="header">
        <Link to="/prenomina/hpagos" className="back-link">
          <img src={atras} alt="Back" className="back-icon" />
        </Link>
      </div>
      <h1>Generar Pagos</h1>
      <div className="filter-container">
        <div className="left">
          <label htmlFor="filter">Filtrar por:</label>
          <select id="filter" onChange={handleFilterChange} value={filtro}>
            <option value="">Seleccionar filtro</option>
            <option value="nombre">Nombre</option>
            <option value="puesto">Puesto</option>
            <option value="departamento">Departamento</option>
          </select>
        </div>
        <div className="center">
          <input
            type="text"
            placeholder="Buscar..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Empleado</th>
            <th>Correo</th>
            <th>Departamento</th>
            <th>Puesto</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredEmpleados.map((empleado, index) => (
            <tr key={empleado.EmpleadoID}>
              <td className='center'>{empleado.EmpleadoID}</td>
              <td className="employee-cell">
                <img src={empleado.Foto} alt="Usuario" className="avatar" />
                <span>{empleado.NombreCompleto}</span>
              </td>
              <td>{empleado.Correo}</td>
              <td>{empleado.Departamento}</td>
              <td>{empleado.Puesto}</td>
              <td className='center'>
                <button className="generar-pago-btn" onClick={() => handleGenerarPago(empleado)}>
                  Generar pago
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
          <h2>Generar Pago para {selectedEmpleado?.NombreCompleto}</h2>
          <div>
            <label>Salario Base: </label>
            <input
              type="number"
              value={salarioBase}
              onChange={(e) => setSalarioBase(parseFloat(e.target.value))}
              readOnly
            />
          </div>
          <div>
            <label>Deducciones: </label>
            <input
              type="number"
              value={deducciones}
              onChange={handleDeduccionesChange}
              readOnly
            />
          </div>
          <div>
            <label>Otros Pagos: </label>
            <select onChange={handleBeneficioChange} value={selectedBeneficio}>
              <option value="">Seleccionar beneficio</option>
              {beneficios.map((beneficio) => (
                <option key={beneficio.BeneficioID} value={beneficio.BeneficioID}>
                  {`${beneficio.Tipo} - $${beneficio.Monto}`}
                </option>
              ))}
            </select>
          </div>
          {bonoPresente > 0 && (
            <div>
              <label>Tiempo Extra: </label>
              <input
                type="number"
                value={bonoPresente}
                readOnly
              />
            </div>
          )}
          <div>
            <label>Salario Neto: </label>
            <span>${salarioNeto.toFixed(2)}</span>
          </div>
          <div>
            <label>Fecha de Pago: </label>
            <span>{fechaPago}</span>
          </div>
          <div className="modal-buttons">
            <button className="cancel-btn" onClick={handleCloseModal}>Cancelar</button>
            <button className="register-btn" onClick={handleGenerarPrenomina}>Generar</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default GenerarPagos;
