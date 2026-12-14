import { apiClient } from "../core/api.client.js";

const unwrapReport = ({ data }) => {
  if (!data?.success) {
    throw new Error(data?.message || "The report request was unsuccessful.");
  }

  return data.data;
};

export const reportService = {
  async overview() {
    return unwrapReport(await apiClient.get("/api/reports/overview"));
  },

  async topAnswers() {
    return unwrapReport(
      await apiClient.get("/api/reports/top-answered-questions"),
    );
  },

  async unansweredQuestions(page = 1) {
    return unwrapReport(
      await apiClient.get("/api/reports/unanswered-questions", {
        params: { page },
      }),
    );
  },

  async users() {
    return unwrapReport(await apiClient.get("/api/reports/users"));
  },

  async activity() {
    return unwrapReport(await apiClient.get("/api/reports/activity"));
  },

  async topBookmarkedQuestions() {
    return unwrapReport(
      await apiClient.get("/api/reports/top-bookmarked-questions"),
    );
  },
};