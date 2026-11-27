

//capacitacion.js

import { SERVER_URL } from "../../../env";


export const fetchCapacitacion = async () => {
  const response = await fetch(`${SERVER_URL}/ccp/capacitacion/`);
  const data = await response.json();
  return data;
};

export const createCapacitacion = async (capacitacion) => {
  const response = await fetch(`${SERVER_URL}/ccp/capacitacion/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(capacitacion),
  });
  const data = await response.json();
  return data;
};

export const updateCapacitacion = async (id, capacitacion) => {
  const response = await fetch(`${SERVER_URL}/ccp/capacitacion/${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(capacitacion),
  });
  const data = await response.json();
  return data;
};

export const deleteCapacitacion = async (id) => {
  await fetch(`${SERVER_URL}/ccp/capacitacion/${id}/`, {
    method: 'DELETE',
  });
};

export const fetchEmpleados = async () => {
  const response = await fetch(`${SERVER_URL}/emp/empleado/`);
  const data = await response.json();
  return data;
};
