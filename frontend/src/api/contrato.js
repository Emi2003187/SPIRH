import { SERVER_URL } from "../../../env";
const BASE_URL = `${SERVER_URL}/ccp/contratacion/`;

export const fetchContratos = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createContrato = async (contrato) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: contrato, // Enviar como JSON string
  });
  return response.json();
};

export const updateContrato = async (id, contrato) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: contrato, // Enviar como JSON string
  });
  return response.json();
};

export const deleteContrato = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const fetchContratosByEmpleado = async (empleadoID) => {
  const response = await fetch(`${BASE_URL}?Empleado=${empleadoID}`);
  const data = await response.json();
  return data;
};

export const fetchContratosByEmpleadoAndArea = async (empleadoID, areaTrabajoID) => {
  const response = await fetch(`${BASE_URL}by_empleado_area/?Empleado=${empleadoID}&AreaTrabajo=${areaTrabajoID}`);
  const data = await response.json();
  return data;
};
