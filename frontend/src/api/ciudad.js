import { SERVER_URL } from "../../../env";
const BASE_URL = `${SERVER_URL}/emp/ciudad/`;

export const fetchCiudades = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createCiudad = async (ciudad) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(ciudad),
  });
  return response.json();
};

export const updateCiudad = async (id, ciudad) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(ciudad),
  });
  return response.json();
};

export const deleteCiudad = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const fetchCiudadById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  const data = await response.json();
  return data;
};

