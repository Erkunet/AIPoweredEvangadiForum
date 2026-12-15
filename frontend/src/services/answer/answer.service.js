/**
 * Answer Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { apiClient as api } from "../core/api.client";
/**
 * Post Answer for this module's workflow.
 */
export const postAnswer = async (questionId, content) => {
    const response = await api.post("/api/answers", {
        questionId,
        content,
    });
    return response.data;
};
/**
 * Update Answer for this module's workflow.
 */
export const updateAnswer = async (answerId, content) => {
    const response = await api.put(`/api/answers/${answerId}`, {
        content,
    });
    return response.data;
};
/**
 * Delete Answer for this module's workflow.
 */
export const deleteAnswer = async (answerId) => {
    const response = await api.delete(`/api/answers/${answerId}`);
    return response.data;
};
