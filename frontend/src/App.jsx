import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router-dom";
import TopBar from "./components/TopBar";
import Menu from "./components/menu"; 
import EmpleadosPage from "./pages/EmpleadosPage";
import AreaPage from "./pages/AreaPage";
import Home from "./pages/HomePage";
import Departamento from "./pages/DepartamentoPage";
import Tareas from "./pages/TareasPage";
import TareaDetailPage from "./pages/TareaDetailPage";
import Capacitacion from "./pages/CapacitacionPage";
import CapacitacionDetailPage from "./pages/CapacitacionDetailPage";
import Evaluacion from "./pages/Evaluacion";
import EvaluacionDetailPage from "./pages/EvaluacionDetailPage";
import Informes from "./pages/InformesPage";
import Proyectos from "./pages/ProyectoPage";
import ProyectoDetailPage from "./pages/ProyectoDetailPage";
import Contrato from "./pages/Contrato";
import ContratoDetallePage from "./pages/ContratoDetallePage";
import Documento from "./pages/Documento";
import DocumentoDetallePage from "./pages/DocumentoDetallePage";
import NotificacionesPage from "./pages/NotificacionesPage";
import Prenomina from "./pages/PreNominaPage";
import Login from "./pages/LoginPage";
import Hpagos from "./pages/HistorialPagos";
import EmpleadosPageCrud from "./pages/EmpleadosPageCrud";
import HorarioPage from "./pages/HorarioPage";
import PuestoPage from "./pages/PuestoPage";
import CiudadPage from "./pages/CiudadPage";
import CiudadCrudPage from "./pages/CiudadCrudPage";
import EstadoCrudPage from "./pages/EstadoPageCrud";
import PaisPageCrud from "./pages/PaisPageCrud";
import Asistencia from "./pages/Asistencia";
import AsistenciaQRPage from "./pages/AsistenciaQRPage";
import AsistenciaEmpleadoDetailPage from "./pages/AsistenciaEmpleadoDetailPage";
import Roles from "./pages/RolesPage";
import Credenciales from "./pages/CredencialesPage";
import ProfilePage from "./pages/ProfilePage";
import EditProfilePage from "./pages/EditProfilePage";
import Beneficio from "./pages/BeneficioPage";
import Motivo from "./pages/MotivoPage";
import Detail from "./pages/EmpleadoDetailPage";
import "./App.css";

import GenerarPagos from "./pages/GenerarPagos";

const AppContent = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <>
      {!isLoginPage && <TopBar />}
      {!isLoginPage && <Menu />}
      <div className={`content ${isLoginPage ? 'login-content' : ''}`}>
        <Routes>
          <Route path="/empleados" element={<EmpleadosPage />} />
          <Route path="/empleados/crud" element={<EmpleadosPageCrud />} />
          <Route path="/empleados/puesto" element={<PuestoPage />} />
          <Route path="/empleados/Procedencia" element={<CiudadPage />} />
          <Route path="/empleados/ciudadCrud" element={<CiudadCrudPage />} />
          <Route path="/empleados/EstadoCrud" element={<EstadoCrudPage />} />
          <Route path="/empleados/PaisCrud" element={<PaisPageCrud />} />
          <Route path="/empleados/Horario" element={<HorarioPage />} />
          <Route path="/empleados/Asistencia" element={<Asistencia />} />
          <Route path="/asistencias" element={<Asistencia />} />
          <Route path="/asistencias/empleado/:id" element={<AsistenciaEmpleadoDetailPage />} />
          <Route path="/asistencias/qr/:tipo" element={<AsistenciaQRPage />} />
          <Route path="/empleados/Roles" element={<Roles />} />
          <Route path="/empleados/Credenciales" element={<Credenciales/>} />
          <Route path="/administracion/permisos" element={<Roles />} />
          <Route path="/administracion/accesos" element={<Credenciales/>} />
          <Route path="/empleados/Detail/:id"  element={<Detail/>} />
          <Route path="/areatrabajo" element={<AreaPage />} />
          <Route path="/departamento" element={<Departamento />} />
          <Route path="/tarea" element={<Tareas />} />
          <Route path="/tarea/:id" element={<TareaDetailPage />} />
          <Route path="/capacitacion" element={<Capacitacion />} />
          <Route path="/capacitacion/:id" element={<CapacitacionDetailPage />} />
          <Route path="/evaluacion" element={<Evaluacion />} />
          <Route path="/evaluacion/:id" element={<EvaluacionDetailPage />} />
          <Route path="/informe" element={<Informes />} />
          <Route path="/proyecto" element={<Proyectos />} />
          <Route path="/proyecto/:id" element={<ProyectoDetailPage />} />
          <Route path="/contrato" element={<Contrato />} />
          <Route path="/contrato/:id" element={<ContratoDetallePage />} />
          <Route path="/documento" element={<Documento />} />
          <Route path="/documento/:id" element={<DocumentoDetallePage />} />
          <Route path="/notificaciones" element={<NotificacionesPage />} />
          <Route path="/prenomina" element={<Prenomina />} />
          <Route path="/prenomina/hpagos" element={<Hpagos />} />
          <Route path="/prenomina/genpagos" element={<GenerarPagos />} />
          <Route path="/login" element={<Login />} />
          <Route path="/beneficio" element={<Beneficio />} />
          <Route path="/motivo" element={<Motivo />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/edit-profile/:id" element={<EditProfilePage />} /> 
          <Route path="/" element={<Home />} />
        </Routes>
      </div>
    </>
  );
};

function App() {
  return (
    <Router>
      <div className="app">
        {/* <h1>Hola mundo</h1> */}
        <AppContent />
      </div>
    </Router>
  );
}

export default App;
