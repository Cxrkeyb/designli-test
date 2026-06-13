import axios from 'axios';
import { API_BASE_URL } from '../config/env';
import { useAuthStore } from '../store/auth.store';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
});

// Inyecta el JWT en cada request.
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el token expira/!inválido, cierra sesión.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && useAuthStore.getState().token) {
      void useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);
