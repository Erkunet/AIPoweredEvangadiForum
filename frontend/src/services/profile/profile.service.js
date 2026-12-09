import {
  apiClient,
} from '../core/api.client.js';

export const profileService = {

  async get() {
    const { data } = await apiClient.get(
      '/api/profile'
    );

    return data.user;
  },

  async update(payload) {
    const { data } = await apiClient.patch(
      '/api/profile',
      payload
    );

    return data.user;
  },

  async changePassword(payload) {
    const { data } = await apiClient.patch(
      '/api/profile/password',
      payload
    );

    return data.data;
  },

};