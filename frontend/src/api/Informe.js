import { SERVER_URL } from "../../../env";
const BASE_URL = `${SERVER_URL}/nbi/informe/`;

export const fetchInformes = async () => {
  const response = await fetch(BASE_URL);
  if (!response.ok) {
    throw new Error('Error al obtener los informes.');
  }
  const data = await response.json();
  return data.sort((a, b) => a.InformeID - b.InformeID); // Ordenar por ID
};

export const createInforme = async (informe) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(informe),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Error al crear el informe: ${errorData.message || 'Detalles no disponibles'}`);
  }

  return response.json();
};

export const updateInforme = async (id, informe) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(informe),
  });

  if (!response.ok) {
    throw new Error('Error al actualizar el informe');
  }

  return response.json();
};

export const deleteInforme = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Error al eliminar el informe');
  }

  return response.status;
};
