import { SERVER_URL } from '../../../env';

const BASE_URL = `${SERVER_URL}/notificaciones/`;

export const fetchNotificaciones = async (empleadoId) => {
  const response = await fetch(`${BASE_URL}?empleado=${encodeURIComponent(empleadoId)}`);
  if (!response.ok) throw new Error('No se pudieron cargar las notificaciones.');
  return response.json();
};

export const marcarNotificacionLeida = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/leer/`, { method: 'POST' });
  return response.json();
};

export const marcarTodasLeidas = async (empleadoId) => {
  const response = await fetch(`${BASE_URL}leer_todas/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ Empleado: empleadoId }),
  });
  return response.json();
};
