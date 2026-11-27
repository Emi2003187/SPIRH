import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/emp/pais/`;

export const fetchPaises = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createPais = async (pais) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(pais),
  });
  return response.json();
};

export const updatePais = async (id, pais) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(pais),
  });
  return response.json();
};

export const deletePais = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const fetchPaisById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  const data = await response.json();
  return data;
};
