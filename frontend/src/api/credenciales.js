import { SERVER_URL } from "../../../env";
const BASE_URL = `${SERVER_URL}/emp/credenciales/`;

export const fetchCredenciales = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createCredenciales = async (credenciales) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credenciales),
  });
  return response.json();
};

export const updateCredenciales = async (id, credenciales) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credenciales),
  });
  return response.json();
};

export const deleteCredenciales = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};



export const updateCredencialesEstado = async (id, estado, ultimoInicioSesion) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PATCH', // Usa PATCH para actualizaciones parciales
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ Estado: estado, UltimoInicioSesion: ultimoInicioSesion }),
  });
  return response.json();
};

