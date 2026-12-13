import api from './api';

export const listDemoCompanies = async () => {
  const { data } = await api.get('/activities/demo-companies');
  return data.data.companies;
};

export const trackActivity = async (payload) => {
  const { data } = await api.post('/activities/track', payload);
  return data.data;
};

export const getCompanyActivities = async (companyId, params = {}) => {
  const { data } = await api.get(`/activities/company/${companyId}`, { params });
  return data.data;
};

export const listRecentActivities = async (params = {}) => {
  const { data } = await api.get('/activities', { params });
  return data.data;
};

export const getBrochureDownloadUrl = () => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api';
  return `${baseUrl}/activities/brochure`;
};
