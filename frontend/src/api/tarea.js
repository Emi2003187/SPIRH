import { SERVER_URL } from "../../../env";

export const fetchTareas = async () => {
    const response = await fetch(`${SERVER_URL}/ccp/tarea/`);
    const data = await response.json();
    return data;
  };
  
  export const createTarea = async (tarea) => {
    const response = await fetch(`${SERVER_URL}/ccp/tarea/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tarea),
    });
    const data = await response.json();
    return data;
  };
  
  export const updateTarea = async (id, tarea) => {
    const response = await fetch(`${SERVER_URL}/ccp/tarea/${id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tarea),
    });
    const data = await response.json();
    return data;
  };
  
  export const deleteTarea = async (id) => {
    await fetch(`${SERVER_URL}/ccp/tarea/${id}/`, {
      method: 'DELETE',
    });
  };
  