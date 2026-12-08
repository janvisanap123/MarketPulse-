import { api } from './api';

export const leadService = {
  async listLeads(params = {}) {
    const { data } = await api.get('/leads', { params });
    return data;
  },

  async getLeadById(id) {
    const { data } = await api.get(`/leads/${id}`);
    return data;
  },

  async createLead(payload) {
    const { data } = await api.post('/leads', payload);
    return data;
  },

  async updateLead(id, payload) {
    const { data } = await api.put(`/leads/${id}`, payload);
    return data;
  },

  async addNote(leadId, text) {
    const { data } = await api.post(`/leads/${leadId}/notes`, { text });
    return data;
  },

  async updateNote(leadId, noteId, text) {
    const { data } = await api.put(`/leads/${leadId}/notes/${noteId}`, { text });
    return data;
  },

  async deleteNote(leadId, noteId) {
    const { data } = await api.delete(`/leads/${leadId}/notes/${noteId}`);
    return data;
  },

  async deleteLead(id) {
    const { data } = await api.delete(`/leads/${id}`);
    return data;
  },
};
