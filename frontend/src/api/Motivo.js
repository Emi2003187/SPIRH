import { SERVER_URL } from "../../../env";
const BASE_URL = `${SERVER_URL}/nbi/informemotivo/`;

export const fetchMotivos = async () => {
  const response = await fetch(BASE_URL);
  if (!response.ok) {
    throw new Error('Error al obtener los motivos.');
  }
  const data = await response.json();
  return data;
};

export const createMotivo = async (motivo) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(motivo),
  });

  if (!response.ok) {
    throw new Error('Error al crear el motivo');
  }

  return response.json();
};

export const updateMotivo = async (id, motivo) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(motivo),
  });

  if (!response.ok) {
    throw new Error('Error al actualizar el motivo');
  }

  return response.json();
};

export const deleteMotivo = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Error al eliminar el motivo');
  }

  return response.status;
};
