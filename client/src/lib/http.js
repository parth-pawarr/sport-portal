import axios from 'axios';
import { readAuth } from './authStorage.js';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api/v1',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  timeout: 10000,
});

http.interceptors.request.use((config) => {
  const auth = readAuth();
  if (auth?.token) config.headers.Authorization = `Bearer ${auth.token}`;
  return config;
});

export function getApiError(error) {
  return error.response?.data?.error ?? {
    code: 'NETWORK_ERROR',
    message: 'Unable to reach the server. Please try again.',
    fields: {},
  };
}
