import axios from 'axios';
import { SERVER_URL } from '../../../env';

const API_URL = `${SERVER_URL}/ccp/departamento/`;

export const fetchDepartamentos = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error('Error fetching departamentos:', error);
    throw error;
  }
};

export const createDepartamento = async (departamento) => {
  try {
    const response = await axios.post(API_URL, departamento);
    return response.data;
  } catch (error) {
    console.error('Error creating departamento:', error);
    throw error;
  }
};

export const updateDepartamento = async (id, departamento) => {
  try {
    const response = await axios.put(`${API_URL}${id}/`, departamento);
    return response.data;
  } catch (error) {
    console.error('Error updating departamento:', error);
    throw error;
  }
};

export const deleteDepartamento = async (id) => {
  try {
    await axios.delete(`${API_URL}${id}/`);
  } catch (error) {
    console.error('Error deleting departamento:', error);
    throw error;
  }
};
