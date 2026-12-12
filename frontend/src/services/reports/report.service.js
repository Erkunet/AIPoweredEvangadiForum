import { apiClient } from "../core/api.client.js";

export const reportService = {
  // System overview statistics
  async overview() {
    const { data } = await apiClient.get("/api/reports/overview");

    return data.data;
  },

  // Top 10 most-answered questions
  async topAnswers() {
    const { data } = await apiClient.get("/api/reports/top-answered-questions");

    return data.data;
  },

  // Top 10 unanswered questions
  async leastVotedAnswers(page = 1) {
    const { data } = await apiClient.get(
      `/api/reports/unanswered-questions?page=${page}`,
    );
    return data.data;
  },

  // Monthly user registrations
  async users() {
    const { data } = await apiClient.get("/api/reports/users");

    return data.data;
  },

  // Monthly question and answer activity
  async activity() {
    const { data } = await apiClient.get("/api/reports/activity");

    return data.data;
  },

  // Top 10 most-bookmarked questions
  async comments() {
    const { data } = await apiClient.get(
      "/api/reports/top-bookmarked-questions",
    );

    return data.data;
  },
};
