import { SERVER_URL } from "../../../env";
const BASE_URL = `${SERVER_URL}/emp/asistencia/`;

export const fetchAsistencias = async (empleadoId = '') => {
  const query = empleadoId ? `?Empleado=${encodeURIComponent(empleadoId)}` : '';
  const response = await fetch(`${BASE_URL}${query}`);
  const data = await response.json();
  return data;
};


export const fetchAsistenciaById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  const data = await response.json();
  return data;
};


export const createAsistencia = async (asistencia) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(asistencia),
  });
  return response.json();
};


export const updateAsistencia = async (id, asistencia) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(asistencia),
  });
  return response.json();
};


export const deleteAsistencia = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const generarAsistenciaQR = async (tipo = 'entrada', duracionMinutos = 5) => {
  const response = await fetch(`${BASE_URL}qr/generar/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ tipo, duracion_minutos: duracionMinutos }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'No se pudo generar el código QR');
  return data;
};

export const registrarAsistenciaQR = async (token, empleadoId) => {
  const response = await fetch(`${BASE_URL}qr/registrar/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token, Empleado_id: empleadoId }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'No se pudo registrar la asistencia');
  return data;
};
