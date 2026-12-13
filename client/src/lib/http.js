import axios from 'axios';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api/v1',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  timeout: 10000,
});

export function getApiError(error) {
  return error.response?.data?.error ?? {
    code: 'NETWORK_ERROR',
    message: 'Unable to reach the server. Please try again.',
    fields: {},
  };
}
