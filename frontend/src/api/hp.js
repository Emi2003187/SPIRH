import axios from 'axios';
import { SERVER_URL } from '../../../env';

// Función para obtener los datos de prenomina
export const fetchPrenomina = async () => {
  try {
    const response = await axios.get(`${SERVER_URL}/nbi/prenomina/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching prenomina data:', error);
    throw error;
  }
};

// Función para obtener los datos de contratación
export const fetchContratacion = async () => {
  try {
    const response = await axios.get(`${SERVER_URL}/ccp/contratacion/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching contratacion data:', error);
    throw error;
  }
};

// Función para obtener los datos de asistencia
export const fetchAsistencia = async () => {
  try {
    const response = await axios.get(`${SERVER_URL}/emp/asistencia/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching asistencia data:', error);
    throw error;
  }
};

// Función para obtener los datos de horario
export const fetchHorario = async () => {
  try {
    const response = await axios.get(`${SERVER_URL}/emp/horario/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching horario data:', error);
    throw error;
  }
};

// Función para obtener los datos de empleados
export const fetchEmpleados = async () => {
  try {
    const response = await axios.get(`${SERVER_URL}/emp/empleado/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching empleados data:', error);
    throw error;
  }
};

// Función para obtener los datos de credenciales
export const fetchCredenciales = async () => {
  try {
    const response = await axios.get(`${SERVER_URL}/emp/credenciales/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching credenciales data:', error);
    throw error;
  }
};

// Función para obtener los datos de departamentos
export const fetchDepartamento = async () => {
  try {
    const response = await axios.get(`${SERVER_URL}/ccp/departamento/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching departamento data:', error);
    throw error;
  }
};

// Función para eliminar una prenómina
export const deletePrenomina = async (prenominaID) => {
  try {
    const response = await axios.delete(`${SERVER_URL}/nbi/prenomina/${prenominaID}/`);
    return response.data;
  } catch (error) {
    console.error('Error deleting prenomina:', error);
    throw error;
  }
};
