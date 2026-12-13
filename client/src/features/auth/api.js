import { http } from '../../lib/http.js';

export async function registerAccount(values) {
  const response = await http.post('/auth/register', values);
  return response.data;
}

export async function loginAccount(values) {
  const response = await http.post('/auth/login', values);
  return response.data;
}

export async function loadCurrentUser() {
  const response = await http.get('/auth/me');
  return response.data.user;
}
