import api from './api';

export const listLeads = async (params = {}) => {
  const { data } = await api.get('/leads', { params });
  return data.data;
};

export const getLeadById = async (id) => {
  const { data } = await api.get(`/leads/${id}`);
  return data.data.lead;
};

export const createLead = async (payload) => {
  const { data } = await api.post('/leads', payload);
  return data.data.lead;
};

export const updateLead = async (id, payload) => {
  const { data } = await api.patch(`/leads/${id}`, payload);
  return data.data.lead;
};

export const addLeadNote = async (id, text) => {
  const { data } = await api.post(`/leads/${id}/notes`, { text });
  return data.data.lead;
};

export const deleteLead = async (id) => {
  const { data } = await api.delete(`/leads/${id}`);
  return data;
};
