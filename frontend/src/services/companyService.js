import { api } from './api';

export const companyService = {
  async listCompanies(params = {}) {
    const { data } = await api.get('/companies', { params });
    return data;
  },

  async getCompanyById(id) {
    const { data } = await api.get(`/companies/${id}`);
    return data;
  },

  async createCompany(payload) {
    const { data } = await api.post('/companies', payload);
    return data;
  },

  async updateCompany(id, payload) {
    const { data } = await api.put(`/companies/${id}`, payload);
    return data;
  },

  async deleteCompany(id, archive = false) {
    const { data } = await api.delete(`/companies/${id}`, {
      params: archive ? { archive: 'true' } : undefined,
    });
    return data;
  },
};
