import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/emp/escolaridad/`;

export const fetchEscolaridades = async () => {
  const response = await fetch(BASE_URL);
  if (!response.ok) {
    throw new Error(`Error al cargar las escolaridades: ${response.statusText}`);
  }
  return await response.json();
};

export const createEscolaridad = async (escolaridad) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(escolaridad),
  });
  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(`Error al crear la escolaridad: ${errorMessage}`);
  }
  return await response.json();
};

export const updateEscolaridad = async (id, escolaridad) => {
  const url = `${BASE_URL}${id}/`;
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(escolaridad),
  });
  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(`Error al actualizar la escolaridad: ${errorMessage}`);
  }
  return await response.json();
};

export const deleteEscolaridad = async (id) => {
  const url = `${BASE_URL}${id}/`;
  const response = await fetch(url, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(`Error al eliminar la escolaridad: ${errorMessage}`);
  }
};

export const fetchEscolaridadById = async (id) => {
  const url = `${BASE_URL}${id}/`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error al cargar la escolaridad con ID ${id}: ${response.statusText}`);
  }
  return await response.json();
};
