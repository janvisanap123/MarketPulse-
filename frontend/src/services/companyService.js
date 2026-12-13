import api from './api';

export const listCompanies = async (params = {}) => {
  const { data } = await api.get('/companies', { params });
  return data.data;
};

export const getCompanyById = async (id) => {
  const { data } = await api.get(`/companies/${id}`);
  return data.data;
};

export const createCompany = async (payload) => {
  const { data } = await api.post('/companies', payload);
  return data.data.company;
};

export const updateCompany = async (id, payload) => {
  const { data } = await api.patch(`/companies/${id}`, payload);
  return data.data.company;
};

export const deleteCompany = async (id, permanent = false) => {
  const { data } = await api.delete(`/companies/${id}`, {
    params: permanent ? { permanent: 'true' } : {},
  });
  return data;
};
