import { apiClient } from '../core/api.client.js';

export const roleService = {

  // Get available roles
  async list() {
    const { data } = await apiClient.get(
      '/api/roles'
    );

    return data.data;
  },

  // Get role statistics
  async stats() {
    const { data } = await apiClient.get(
      '/api/roles/stats'
    );

    return data.data;
  },

  // Get users with assigned roles
  async users(filters = {}) {
    const { data } = await apiClient.get(
      '/api/roles/users',
      { params: filters }
    );

    return data.users;
  },

  // Update user role
  async updateRole(id, role) {
    const { data } = await apiClient.patch(
      `/api/roles/users/${id}`,
      { role }
    );

    return data.user;
  },

};