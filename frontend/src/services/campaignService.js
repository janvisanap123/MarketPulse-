import { api } from './api';

export const campaignService = {
  async listCampaigns(params = {}) {
    const { data } = await api.get('/campaigns', { params });
    return data;
  },

  async getCampaignById(id) {
    const { data } = await api.get(`/campaigns/${id}`);
    return data;
  },

  async matchCompanies(params = {}) {
    const { data } = await api.get('/campaigns/match-companies', { params });
    return data;
  },

  async createCampaign(payload) {
    const { data } = await api.post('/campaigns', payload);
    return data;
  },

  async updateCampaign(id, payload) {
    const { data } = await api.put(`/campaigns/${id}`, payload);
    return data;
  },

  async deleteCampaign(id, archive = false) {
    const { data } = await api.delete(`/campaigns/${id}`, {
      params: archive ? { archive: 'true' } : undefined,
    });
    return data;
  },

  async associateCompanies(campaignId, companyIds) {
    const { data } = await api.post(`/campaigns/${campaignId}/companies`, { companyIds });
    return data;
  },

  async removeCompany(campaignId, companyId) {
    const { data } = await api.delete(`/campaigns/${campaignId}/companies/${companyId}`);
    return data;
  },

  async updateAccountEngagement(campaignId, companyId, payload) {
    const { data } = await api.patch(
      `/campaigns/${campaignId}/companies/${companyId}`,
      payload
    );
    return data;
  },
};
