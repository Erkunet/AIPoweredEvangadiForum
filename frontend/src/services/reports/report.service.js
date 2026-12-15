/**
 * Report Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { apiClient } from "../core/api.client.js";
/**
 * Unwrap Report for this module's workflow.
 */
const unwrapReport = ({ data }) => {
    if (!data?.success) {
        throw new Error(data?.message || "The report request was unsuccessful.");
    }
    return data.data;
};
export const reportService = {
    /**
     * Overview for this module's workflow.
     */
    async overview() {
        return unwrapReport(await apiClient.get("/api/reports/overview"));
    },
    /**
     * Top Answers for this module's workflow.
     */
    async topAnswers() {
        return unwrapReport(await apiClient.get("/api/reports/top-answered-questions"));
    },
    /**
     * Unanswered Questions for this module's workflow.
     */
    async unansweredQuestions(page = 1) {
        return unwrapReport(await apiClient.get("/api/reports/unanswered-questions", {
            params: { page },
        }));
    },
    /**
     * Users for this module's workflow.
     */
    async users() {
        return unwrapReport(await apiClient.get("/api/reports/users"));
    },
    /**
     * Activity for this module's workflow.
     */
    async activity() {
        return unwrapReport(await apiClient.get("/api/reports/activity"));
    },
    /**
     * Top Bookmarked Questions for this module's workflow.
     */
    async topBookmarkedQuestions() {
        return unwrapReport(await apiClient.get("/api/reports/top-bookmarked-questions"));
    },
};
