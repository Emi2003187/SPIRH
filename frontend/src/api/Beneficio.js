import { SERVER_URL } from "../../../env";
const BASE_URL = `${SERVER_URL}/nbi/beneficio/`;

export const fetchBeneficios = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createBeneficio = async (beneficio) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(beneficio),
  });

  if (!response.ok) {
    throw new Error('Error al crear el beneficio');
  }

  return response.json();
};

export const updateBeneficio = async (id, beneficio) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(beneficio),
  });

  if (!response.ok) {
    throw new Error('Error al actualizar el beneficio');
  }

  return response.json();
};

export const deleteBeneficio = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Error al eliminar el beneficio');
  }

  return response.status;
};
