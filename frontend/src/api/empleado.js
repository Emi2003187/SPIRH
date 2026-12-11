import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/emp/empleado/`;

export const fetchEmpleados = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const fetchEmpleadosEvaluadores = async () => {
  const response = await fetch(`${BASE_URL}?rol=Evaluador`);
  const data = await response.json();
  return data;
};

export const fetchEmpleadosCapacitadores = async () => {
  const response = await fetch(`${BASE_URL}?rol=Capacitador`);
  const data = await response.json();
  return data;
};

export const fetchEmpleadosConRolEmpleado = async () => {
  const response = await fetch(`${BASE_URL}?rol=Empleado`);
  const data = await response.json();
  return data;
};

export const createEmpleado = async (empleado) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    body: empleado, 
  });
  return response.json();
};

export const updateEmpleado = async (id, empleado) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    body: empleado, 
  });
  return response.json();
};

export const deleteEmpleado = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const fetchEmpleadoById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  const data = await response.json();
  return data;
};

export const fetchEmpleadosByAreaTrabajoAndRol = async (areaTrabajoId, rol) => {
  const response = await fetch(`${BASE_URL}by_area_trabajo_and_rol/?area_trabajo_id=${areaTrabajoId}&rol=${rol}`);
  const data = await response.json();
  return data;
};

export const fetchEmpleadosByAreaTrabajo = async (areaTrabajoId) => {
  const response = await fetch(`${BASE_URL}by_area_trabajo/?area_trabajo_id=${areaTrabajoId}`);
  const data = await response.json();
  return Array.isArray(data) ? data : [];
};

export const fetchEmpleadosByProyecto = async (proyectoId) => {
  const response = await fetch(`${BASE_URL}by_proyecto/?proyecto_id=${proyectoId}`);
  const data = await response.json();
  return data;
};
