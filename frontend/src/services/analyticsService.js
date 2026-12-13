import api from './api';

export const getDashboardAnalytics = async () => {
  const { data } = await api.get('/analytics/dashboard');
  return data.data;
};
