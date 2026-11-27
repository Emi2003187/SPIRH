-- a) Realizar el DDL de la Base de datos.
-- Equipo: 7.
-- Proyecto: Sistema de Gestión de Recursos Humanos (RH).

---------- Tablas por secciones -------------
-- Seccion Empleados (emp)
-- 1. emp_Ciudad
-- 2. emp_Estado
-- 3. emp_Pais
-- 4. emp_Rol
-- 5. emp_Credenciales
-- 6. emp_Horario
-- 7. emp_Empleado
-- 8. emp_Asistencia

-- Seccion Contratacion, Capacitacion y Proyectos (ccp)
-- 1. ccp_area_de_trabajo
-- 2. ccp_Departamento
-- 3. ccp_Puesto
-- 4. ccp_Contratacion
-- 5. ccp_Capacitacion
-- 6. ccp_EmpleadoCapacitacion
-- 7. ccp_Proyecto
-- 8. ccp_EmpleadoProyecto
-- 9. ccp_Tarea
-- 10. ccp_Documento
-- 11. ccp_Evaluacion

-- Seccion Pre nomina, Beneficios e Informes (nbi)
-- 1. nbi_Derecho_Vacaciones
-- 2. nbi_Informe_Motivo
-- 3. nbi_Informe
-- 4. nbi_Vacaciones
-- 5. nbi_Beneficio
-- 6. nbi_Empleado_Beneficio
-- 7. nbi_Permiso
-- 8. nbi_Ascenso
-- 9. nbi_Prenomina
-----------------------------------------------------------------------------------------------
CREATE DATABASE RHBD;
--------------------------- SOLO PRIMARIAS -----------------------------------------

-- Tabla para Pais
CREATE TABLE emp_Pais (
    PaisID SERIAL PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL
);

-- Tabla para Rol
CREATE TABLE emp_Rol (
    RolID SERIAL PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL,
    Descripcion TEXT NOT NULL
);

-- Tabla para Horario
CREATE TABLE emp_Horario (
    HorarioID SERIAL PRIMARY KEY,
    Dias VARCHAR(50) NOT NULL,
    HoraEntrada TIME NOT NULL,
    HoraSalida TIME NOT NULL
);

-- Tabla para Area de trabajo
CREATE TABLE ccp_AreaTrabajo (
    AreaTrabajoID SERIAL PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Descripcion TEXT NOT NULL
);

-- Tabla para Informe-Motivo
CREATE TABLE nbi_InformeMotivo (
    InformeMotivoID SERIAL PRIMARY KEY,
    Descripcion TEXT NOT NULL,
    Ambito VARCHAR(50) NOT NULL CHECK (Ambito IN ('Asistencia','Desempeño','Capacitación','Pre nómina','Beneficios','Proyectos','Permisos','General'))
);

-- Tabla para Calendario de Pagos
CREATE TABLE calendario_pago (
    id SERIAL PRIMARY KEY,
    semana INTEGER NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL
);

----------------------- FORANEAS ----------------------------
-- Tabla para Estado
CREATE TABLE emp_Estado (
    EstadoID SERIAL PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    PaisID INT,
    FOREIGN KEY (PaisID) REFERENCES emp_Pais(PaisID)
);

-- Tabla Ciudad
CREATE TABLE emp_Ciudad (
    CiudadID SERIAL PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    EstadoID INT,
    FOREIGN KEY (EstadoID) REFERENCES emp_Estado(EstadoID)
);

-- Tabla para Credencial
CREATE TABLE emp_Credencial (
    CredencialID SERIAL PRIMARY KEY,
    Correo VARCHAR(100) NOT NULL UNIQUE,
    Usuario VARCHAR(50) NOT NULL,
    Contrasena VARCHAR(50) NOT NULL,
    Telefono VARCHAR(20) NOT NULL,
    Estado VARCHAR(50) NOT NULL CHECK (Estado IN ('Activo','Inactivo')),
    UltimoInicioSesion TIMESTAMP,
    RolID INT,
    FOREIGN KEY (RolID) REFERENCES emp_Rol(RolID)
);

-- Tabla para Departamento
CREATE TABLE ccp_Departamento (
    DepartamentoID SERIAL PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Descripcion TEXT NOT NULL,
    AreaTrabajoID INT,
    FOREIGN KEY (AreaTrabajoID) REFERENCES ccp_AreaTrabajo(AreaTrabajoID)
);

-- Tabla para Puesto
CREATE TABLE ccp_Puesto (
    PuestoID SERIAL PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Salario DECIMAL(10, 2)NOT NULL CHECK (Salario > 0),
    Descripcion TEXT NOT NULL,
    DepartamentoID INT,
    FOREIGN KEY (DepartamentoID) REFERENCES ccp_Departamento(DepartamentoID)
);


--Tabla para Escolaridad
CREATE TABLE emp_Escolaridad(
    EscolaridadID SERIAL PRIMARY KEY,
    Descripcion TEXT NOT NULL
);

-- Tabla para Empleado
CREATE TABLE emp_Empleado (
    EmpleadoID SERIAL PRIMARY KEY,
    NombrePila VARCHAR(100) NOT NULL,
    ApellidoPat VARCHAR(100) NOT NULL,
    ApellidoMat VARCHAR(100),
    FechaNacimiento DATE NOT NULL CHECK(EXTRACT(YEAR FROM FechaNacimiento) <= EXTRACT(YEAR FROM CURRENT_TIMESTAMP) - 18),
    Genero VARCHAR(20) NOT NULL,
    Foto varchar(20),
    Direccion TEXT NOT NULL,
    FechaRegistro TIMESTAMP NOT NULL,
    PuestoID INT,
    HorarioID INT,
    CiudadID INT,
    CredencialesID INT,
    EscolaridadID INT,
    FOREIGN KEY (PuestoID) REFERENCES ccp_Puesto(PuestoID),
    FOREIGN KEY (HorarioID) REFERENCES emp_Horario(HorarioID),
    FOREIGN KEY (CiudadID) REFERENCES emp_Ciudad(CiudadID),
    FOREIGN KEY (CredencialesID) REFERENCES emp_Credencial(CredencialID),
    FOREIGN KEY (EscolaridadID) REFERENCES emp_Escolaridad(EscolaridadID)
);

-- Tabla para Proyecto
CREATE TABLE ccp_Proyecto (
    ProyectoID SERIAL PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Descripcion TEXT NOT NULL,
    FechaInicio DATE NOT NULL,
    FechaFin DATE NOT NULL,
    Progreso INT NOT NULL,
    AreaTrabajoID INT NOT NULL,
    FOREIGN KEY (AreaTrabajoID) REFERENCES ccp_AreaTrabajo(AreaTrabajoID)
);

--Tabla para Tareas
CREATE TABLE ccp_Tarea (
    TareaID SERIAL PRIMARY KEY,
    Descripcion TEXT NOT NULL,
    Estado VARCHAR(50) NOT NULL CHECK (Estado IN ('Por hacer','En proceso','Revisión','Terminado')),
    EmpleadoID INT,
    ProyectoID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID),
    FOREIGN KEY (ProyectoID) REFERENCES ccp_Proyecto(ProyectoID)
);


-- Tabla para Asistencia
CREATE TABLE emp_Asistencia (
    AsistenciaID SERIAL PRIMARY KEY,
    Fecha DATE NOT NULL,
    HoraLlegada TIME,
    HoraSalida TIME,
    Estado VARCHAR(50) NOT NULL CHECK (Estado IN ('Presente','Ausente','Tarde','Justificado','Vacaciones')),
    EmpleadoID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID)
);

-- Tabla para Contratación
CREATE TABLE ccp_Contratacion (
    ContratacionID SERIAL PRIMARY KEY,
    FechaContratacion DATE NOT NULL,
    SalarioInicial DECIMAL(10, 2) NOT NULL CHECK (SalarioInicial > 0),
    TipoContrato VARCHAR(50) NOT NULL CHECK (TipoContrato IN ('Obra o labor','Término fijo','Término indefinido','Aprendizaje','Temporal, ocasional o accidental')),
    DuracionAnios INT NOT NULL,
    EmpleadoID INT,
    DepartamentoID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID),
    FOREIGN KEY (DepartamentoID) REFERENCES ccp_Departamento(DepartamentoID)
);

-- Tabla para Capacitación
CREATE TABLE ccp_Capacitacion (
    CapacitacionID SERIAL PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Descripcion TEXT NOT NULL,
    FechaInicio DATE NOT NULL,
    FechaFin DATE NOT NULL,
    Estado VARCHAR(50) NOT NULL CHECK (Estado IN ('Pendiente','Iniciado','En proceso','Finalizado')),
    Comentarios TEXT NOT NULL,
    CapacitadorID INT,
    FOREIGN KEY (CapacitadorID) REFERENCES emp_Empleado(EmpleadoID)
);

-- Tabla para Documento
CREATE TABLE ccp_Documento (
    DocumentoID SERIAL PRIMARY KEY,
    Descripcion TEXT NOT NULL,
    Tipo VARCHAR(50) NOT NULL CHECK (Tipo IN ('Identificación','Contratos','Certificados','Evaluaciones','Autorizaciones')),
    Archivo Varchar(20),
    Abreviatura VARCHAR(10),
    EmpleadoID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID)
);

-- Tabla para Evaluación
CREATE TABLE ccp_Evaluacion (
    EvaluacionID SERIAL PRIMARY KEY,
    Fecha DATE NOT NULL,
    Hora TIME NOT NULL,
    Descripcion TEXT NOT NULL,
    Calificacion DECIMAL(5, 2) NOT NULL,
    Comentarios TEXT NOT NULL,
    Estado VARCHAR(50) NOT NULL CHECK (Estado IN ('Pendiente','Completado')),
    EmpleadoID INT,
    EvaluadorID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID),
    FOREIGN KEY (EvaluadorID) REFERENCES emp_Empleado(EmpleadoID)
);

-- Tabla para Pre nómina
CREATE TABLE nbi_Prenomina (
    PrenominaID SERIAL PRIMARY KEY,
    FechaPago DATE NOT NULL,
    SalarioBase DECIMAL(10, 2) NOT NULL CHECK (SalarioBase > 0),
    SalarioNeto DECIMAL(10, 2) NOT NULL CHECK (SalarioNeto > 0),
    OtrosPagos DECIMAL(10, 2) NOT NULL,
    Deducciones DECIMAL(10, 2) NOT NULL CHECK (Deducciones > 0),
    EmpleadoID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID)
    --FOREIGN KEY (EmpleadoID, SalarioBase) REFERENCES ccp_Contratacion(EmpleadoID, SalarioInicial) --quitar de preferencia, se debe validar con trigger
);

-- Tabla para Beneficio
CREATE TABLE nbi_Beneficio (
    BeneficioID SERIAL PRIMARY KEY,
    Tipo VARCHAR(50) NOT NULL CHECK (Tipo IN ('Asistencia','Antigüedad','Otros')),
    Fecha DATE NOT NULL,
    Monto DECIMAL(10, 2) NOT NULL CHECK (Monto > 0),
    Descripcion TEXT NOT NULL,
    EmpleadoID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID)
    --FOREIGN KEY (Fecha) REFERENCES nbi_Prenomina(FechaPago) -- quitar de preferencia, se debe validar con trigger
);

-- Tabla para Informe
CREATE TABLE nbi_Informe (
    InformeID SERIAL PRIMARY KEY,
    Titulo VARCHAR(100) NOT NULL,
    FechaGeneracion DATE NOT NULL,
    AcercaDe TEXT,
    MotivoID INT,
    EmpleadoID INT,
    FOREIGN KEY (MotivoID) REFERENCES nbi_InformeMotivo(InformeMotivoID),
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID)
);

-- Tabla para Permiso
CREATE TABLE nbi_Permiso (
    PermisoID SERIAL PRIMARY KEY,
    Motivo VARCHAR(100) NOT NULL,
    FechaInicio DATE NOT NULL,
    FechaFin DATE NOT NULL,
    Estado VARCHAR(50) NOT NULL CHECK (Estado IN ('Rechazado','Pendiente','Aceptado')),
    EmpleadoID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID)
);

-- Tabla para Ascenso
CREATE TABLE nbi_Ascenso (
    AscensoID SERIAL PRIMARY KEY,
    FechaAscenso DATE NOT NULL,
    NuevoSalario DECIMAL(10, 2) NOT NULL CHECK (NuevoSalario > 0),
    Observaciones TEXT,
    EmpleadoID INT,
    PromotorID INT,
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID),
    FOREIGN KEY (PromotorID) REFERENCES emp_Empleado(EmpleadoID)
);

----------------------- INTERMEDIAS ----------------------------
-- Tabla para Empleado-Capacitación
CREATE TABLE ccp_EmpleadoCapacitacion (
    EmpleadoID INT,
    CapacitacionID INT,
    Conclusion varchar(2) NOT NULL CHECK (Conclusion IN ('Si','No')),
    Certificacion VARCHAR(2) NOT NULL CHECK (Certificacion IN ('Si','No')),
    PRIMARY KEY (EmpleadoID, CapacitacionID),
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID),
    FOREIGN KEY (CapacitacionID) REFERENCES ccp_Capacitacion(CapacitacionID)
);

-- Tabla para Empleado-Proyecto
CREATE TABLE ccp_EmpleadoProyecto (
    EmpleadoID INT,
    ProyectoID INT,
    FechaAsignacion DATE NOT NULL,
    PRIMARY KEY (EmpleadoID, ProyectoID),
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID),
    FOREIGN KEY (ProyectoID) REFERENCES ccp_Proyecto(ProyectoID)
);

-- Tabla para Empleado-Beneficio
CREATE TABLE nbi_EmpleadoBeneficio (
    EmpleadoID INT,
    BeneficioID INT,
    PRIMARY KEY (EmpleadoID, BeneficioID),
    FOREIGN KEY (EmpleadoID) REFERENCES emp_Empleado(EmpleadoID),
    FOREIGN KEY (BeneficioID) REFERENCES nbi_Beneficio(BeneficioID)
);