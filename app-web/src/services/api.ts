import axios from 'axios';
import { toast } from 'react-toastify';

const api = axios.create({
  baseURL: ''
});

api.interceptors.response.use(
  (response) => {
    const status = response.status;
    const method = response.config.method?.toUpperCase();
    if (method === 'POST') toast.success(`[Status: ${status}] Recurso creado exitosamente`);
    if (method === 'PUT') toast.success(`[Status: ${status}] Recurso actualizado exitosamente`);
    if (method === 'DELETE') toast.success(`[Status: ${status}] Recurso eliminado exitosamente`);
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    const status = error.response?.status || 'Network Error';
    const msg = error.response?.data?.message || error.message || 'Error desconocido';
    toast.error(`[Status: ${status}] Error: ${msg}`);
    return Promise.reject(error);
  }
);

export default api;
