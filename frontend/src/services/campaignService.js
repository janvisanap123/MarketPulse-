import api from './api';

export const listCampaigns = async (params = {}) => {
  const { data } = await api.get('/campaigns', { params });
  return data.data;
};

export const getCampaignById = async (id) => {
  const { data } = await api.get(`/campaigns/${id}`);
  return data.data;
};

export const createCampaign = async (payload) => {
  const { data } = await api.post('/campaigns', payload);
  return data.data;
};

export const updateCampaign = async (id, payload) => {
  const { data } = await api.patch(`/campaigns/${id}`, payload);
  return data.data;
};

export const deleteCampaign = async (id) => {
  const { data } = await api.delete(`/campaigns/${id}`);
  return data;
};

export const previewAudience = async (params = {}) => {
  const { data } = await api.get('/campaigns/audience/preview', { params });
  return data.data.companies;
};

export const addTargetAccounts = async (campaignId, companyIds) => {
  const { data } = await api.post(`/campaigns/${campaignId}/accounts`, { companyIds });
  return data.data;
};

export const updateAccountEngagement = async (campaignId, accountId, engagementStatus) => {
  const { data } = await api.patch(`/campaigns/${campaignId}/accounts/${accountId}`, {
    engagementStatus,
  });
  return data.data;
};

export const removeTargetAccount = async (campaignId, accountId) => {
  const { data } = await api.delete(`/campaigns/${campaignId}/accounts/${accountId}`);
  return data.data;
};
