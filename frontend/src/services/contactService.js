import { api } from './api';

export const contactService = {
  async listContacts(params = {}) {
    const { data } = await api.get('/contacts', { params });
    return data;
  },

  async getContactById(id) {
    const { data } = await api.get(`/contacts/${id}`);
    return data;
  },

  async createContact(payload) {
    const { data } = await api.post('/contacts', payload);
    return data;
  },

  async updateContact(id, payload) {
    const { data } = await api.put(`/contacts/${id}`, payload);
    return data;
  },

  async deleteContact(id) {
    const { data } = await api.delete(`/contacts/${id}`);
    return data;
  },
};
