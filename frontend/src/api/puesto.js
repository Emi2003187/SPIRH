import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/ccp/puesto/`;

export const fetchPuestos = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createPuesto = async (puesto) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(puesto),
  });
  return response.json();
};

export const updatePuesto = async (id, puesto) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(puesto),
  });
  return response.json();
};

export const deletePuesto = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};


export const fetchPuestoById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  const data = await response.json();
  return data;
};
