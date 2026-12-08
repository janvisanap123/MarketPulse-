import { api } from './api';

export const userService = {
  async listUsers(params = {}) {
    const { data } = await api.get('/users', { params });
    return data;
  },

  async createUser(payload) {
    const { data } = await api.post('/users', payload);
    return data;
  },

  async updateUser(userId, payload) {
    const { data } = await api.put(`/users/${userId}`, payload);
    return data;
  },

  async deleteUser(userId) {
    const { data } = await api.delete(`/users/${userId}`);
    return data;
  },

  async verifyRoleEndpoint(scope) {
    const { data } = await api.get(`/rbac-test/${scope}`);
    return data;
  },
};
