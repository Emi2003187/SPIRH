import { SERVER_URL } from "../../../env";
const BASE_URL = `${SERVER_URL}/ccp/areatrabajo/`;

export const fetchAreas = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createArea = async (area) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(area),
  });
  return response.json();
};

export const updateArea = async (id, area) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(area),
  });
  return response.json();
};

export const deleteArea = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const fetchAreaTrabajoByEmpleado = async (empleadoId) => {
  const response = await fetch(`${BASE_URL}by-empleado/${empleadoId}/`);
  if (!response.ok) {
    throw new Error('Error al obtener el área de trabajo por empleado.');
  }
  const data = await response.json();
  return data;
};

export const fetchAreaById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  if (!response.ok) {
    throw new Error('Error al obtener el área de trabajo.');
  }
  const data = await response.json();
  return data;
};