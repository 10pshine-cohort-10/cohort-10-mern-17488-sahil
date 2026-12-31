import api from './api';

async function registerUser(data) {
  const response = await api.post('/auth/register', data);
  return response.data;
}

async function loginUser(data) {
  const response = await api.post('/auth/login', data);
  return response.data;
}

async function getCurrentUser() {
  const response = await api.get('/auth/me');
  return response.data;
}

async function logoutUser() {
  const response = await api.post('/auth/logout');
  return response.data;
}

export { registerUser, loginUser, getCurrentUser, logoutUser };
