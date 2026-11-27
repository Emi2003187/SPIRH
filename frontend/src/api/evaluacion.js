import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/ccp/evaluacion/`;

export const fetchEvaluaciones = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createEvaluacion = async (evaluacion) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(evaluacion),
  });
  return response.json();
};

export const updateEvaluacion = async (id, evaluacion) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(evaluacion),
  });
  return response.json();
};

export const deleteEvaluacion = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const fetchEvaluacionById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  const data = await response.json();
  return data;
};
