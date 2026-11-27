import { SERVER_URL } from "../../../env";

const BASE_URL = `${SERVER_URL}/ccp/documento/`;

export const fetchDocumentos = async () => {
  const response = await fetch(BASE_URL);
  const data = await response.json();
  return data;
};

export const createDocumento = async (documento) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    body: documento, 
  });
  return response.json();
};

export const updateDocumento = async (id, documento) => {
  console.log('Sending update request:', documento);
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'PUT',
    body: documento,
    headers: {
      'Accept': 'application/json',
    },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to update documento');
  }
  const result = await response.json();
  console.log('Update response:', result);
  return result;
};

export const deleteDocumento = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`, {
    method: 'DELETE',
  });
  return response.status;
};

export const fetchDocumentoById = async (id) => {
  const response = await fetch(`${BASE_URL}${id}/`);
  const data = await response.json();
  return data;
};
