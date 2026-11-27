import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/emp/estado/`;

export const fetchEstados = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createEstado = async (estado) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(estado),
  });
  return response.json();
};

export const updateEstado = async (id, estado) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(estado),
  });
  return response.json();
};

export const deleteEstado = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const fetchEstadoById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  const data = await response.json();
  return data;
};
