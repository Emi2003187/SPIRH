import { SERVER_URL } from '../../../env';

const BASE_URL = `${SERVER_URL}/ccp/empleadocapacitacion/`;

export const fetchEmpleadosCapacitacion = async (capacitacionId) => {
  const response = await fetch(`${BASE_URL}?capacitacion=${capacitacionId}`);
  const data = await response.json();
  return data.filter((empleadoCapacitacion) => Number(empleadoCapacitacion.Capacitacion) === Number(capacitacionId));
};

// En api/empleadoCapacitacion.js
export const fetchEmpleadosCapacitacionByID = async (empleadoId) => {
  try {
    const response = await fetch(`${BASE_URL}?empleado=${empleadoId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching capacitaciones:', error);
    return [];
  }
};


export const addEmpleadoToCapacitacion = async (empleadoCapacitacion) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(empleadoCapacitacion),
  });
  const data = await response.json();
  return data;
};

export const updateEmpleadoCapacitacion = async (capacitacionId, empleadoId, empleadoCapacitacion) => {
    const response = await fetch(`${BASE_URL}update_empleado/?capacitacion=${capacitacionId}&empleado=${empleadoId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(empleadoCapacitacion),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to update empleado capacitacion');
    }
    const data = await response.json();
    return data;
};

export const removeEmpleadoFromCapacitacion = async (capacitacionId, empleadoId) => {
  const response = await fetch(`${BASE_URL}remove_empleado/?capacitacion=${capacitacionId}&empleado=${empleadoId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to remove empleado from capacitacion');
  }
  if (response.status === 204) {
    return { success: true };
  }
  const data = await response.json();
  return data;
};
