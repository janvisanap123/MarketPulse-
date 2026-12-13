import api, { setMemoryToken } from './api';

export const register = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  if (data.token) setMemoryToken(data.token);
  return data;
};

export const login = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  if (data.token) setMemoryToken(data.token);
  return data;
};

export const logout = async () => {
  try {
    await api.post('/auth/logout');
  } finally {
    setMemoryToken(null);
  }
};

export const getMe = async () => {
  const { data } = await api.get('/auth/me');
  return data.data.user;
};

export const updateProfile = async (payload) => {
  const { data } = await api.patch('/auth/profile', payload);
  return data.data.user;
};

export const changePassword = async (payload) => {
  const { data } = await api.patch('/auth/change-password', payload);
  if (data.token) setMemoryToken(data.token);
  return data;
};
