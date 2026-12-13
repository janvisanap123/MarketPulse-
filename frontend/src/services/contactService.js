import api from './api';

export const listContacts = async (params = {}) => {
  const { data } = await api.get('/contacts', { params });
  return data.data;
};

export const createContact = async (payload) => {
  const { data } = await api.post('/contacts', payload);
  return data.data.contact;
};

export const updateContact = async (id, payload) => {
  const { data } = await api.patch(`/contacts/${id}`, payload);
  return data.data.contact;
};

export const deleteContact = async (id) => {
  const { data } = await api.delete(`/contacts/${id}`);
  return data;
};
