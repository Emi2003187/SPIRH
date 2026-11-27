import { SERVER_URL } from "../../../env";

export const fetchProyectos = async () => {
    const response = await fetch(`${SERVER_URL}/ccp/proyecto/`);
    const data = await response.json();
    return data;
  };
  
  export const createProyecto = async (proyecto) => {
    const response = await fetch(`${SERVER_URL}/ccp/proyecto/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(proyecto),
    });
    const data = await response.json();
    return data;
  };
  
  export const updateProyecto = async (id, proyecto) => {
    const response = await fetch(`${SERVER_URL}/ccp/proyecto/${id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(proyecto),
    });
    const data = await response.json();
    return data;
  };
  
  export const deleteProyecto = async (id) => {
    const response = await fetch(`${SERVER_URL}/ccp/proyecto/${id}/`, {
      method: 'DELETE',
    });
    return response.status;
  };
  
  export const fetchDepartamentos = async () => {
    const response = await fetch(`${SERVER_URL}/ccp/departamento/`);
    const data = await response.json();
    return data;
  };
  
const BASE_URL = `${SERVER_URL}/ccp/areatrabajo/`;

export const fetchAreasTrabajo = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};
