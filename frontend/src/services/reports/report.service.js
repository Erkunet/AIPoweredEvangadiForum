import { apiClient } from '../core/api.client.js';

export const reportService = {

  // System overview statistics

  async overview() {
    const { data } = await apiClient.get(
      '/api/reports/overview'
    );

    return data.data;
  },

  // Top 10 most-voted answers

  async topAnswers() {
    const { data } = await apiClient.get(
      '/api/reports/top-answers'
    );

    return data.data;
  },

  // Top 10 least-voted answers

  async leastVotedAnswers() {
    const { data } = await apiClient.get(
      '/api/reports/least-voted-answers'
    );

    return data.data;
  },

  // User role distribution

  async users() {
    const { data } = await apiClient.get(
      '/api/reports/users'
    );

    return data.data;
  },

  // Monthly forum activity

  async activity() {
    const { data } = await apiClient.get(
      '/api/reports/activity'
    );

    return data.data;
  },

  // Most commented questions

  async comments() {
    const { data } = await apiClient.get(
      '/api/reports/comments'
    );

    return data.data;
  },

};