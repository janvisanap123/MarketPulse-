import { api } from './api';

export const activityService = {
  async getDemoCompanies() {
    const { data } = await api.get('/activities/demo-companies');
    return data;
  },

  async listActivities(params = {}) {
    const { data } = await api.get('/activities', { params });
    return data;
  },

  async recordActivity(payload) {
    const { data } = await api.post('/activities', payload);
    return data;
  },
};
