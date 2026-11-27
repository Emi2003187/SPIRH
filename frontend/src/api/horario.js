import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/emp/horario/`;

export const fetchHorarios = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createHorario = async (horario) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(horario),
  });
  return response.json();
};

export const updateHorario = async (id, horario) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(horario),
  });
  return response.json();
};

export const deleteHorario = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};
