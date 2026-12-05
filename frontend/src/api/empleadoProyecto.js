
//empleadoProyecto.js

import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/ccp/empleadoproyecto/`;


export const fetchEmpleadosProyecto = async (proyectoId) => {
  const response = await fetch(`${BASE_URL}?proyecto=${proyectoId}`);
  const data = await response.json();
  return data.filter((empleadoProyecto) => Number(empleadoProyecto.Proyecto) === Number(proyectoId));
};



export const fetchEmpleadosProyectoByID = async (empleadoId) => {
  try {
    const response = await fetch(`${BASE_URL}?empleado=${empleadoId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching proyectos:', error);
    return [];
  }
};

// export const fetchEmpleadosByProyectoId = async (proyectoId) => {
//   const response = await fetch(`${BASE_URL}?proyecto=${proyectoId}`);
//   const data = await response.json();
//   return data.map(empleadoProyecto => empleadoProyecto.Empleado);
// };


export const addEmpleadoToProyecto = async (empleadoProyecto) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(empleadoProyecto),
  });
  const data = await response.json();
  return data;
};

export const removeEmpleadoFromProyecto = async (proyectoId, empleadoId) => {
  const response = await fetch(`${BASE_URL}remove_empleado/?proyecto=${proyectoId}&empleado=${empleadoId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to remove empleado from proyecto');
  }
  if (response.status === 204) {
    return { success: true };
  }
  const data = await response.json();
  return data;
};
