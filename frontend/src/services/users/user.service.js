import { apiClient } from '../core/api.client.js';

export const userService = {

  // Get all users with optional filters
  async list(filters = {}) {
    const { data } = await apiClient.get(
      '/api/users',
      { params: filters }
    );

    return data.users;
  },

  // Get specific user
  async getById(id) {
    const { data } = await apiClient.get(
      `/api/users/${id}`
    );

    return data.user;
  },

  // Get user statistics
  async stats() {
    const { data } = await apiClient.get(
      '/api/users/stats'
    );

    return data.data;
  },

  // Update account status
  async updateStatus(id, status) {
    const { data } = await apiClient.patch(
      `/api/users/${id}/status`,
      { status }
    );

    return data.user;
  },

};