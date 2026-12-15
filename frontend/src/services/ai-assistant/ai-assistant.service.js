/**
 * Ai Assistant Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { apiClient } from "../core/api.client";
export const aiAssistantService = {
    getAnswer: async (question, history = []) => {
        const response = await apiClient.post("/api/ai-assistant/answer", {
            question,
            history,
        }, { timeout: 90000 });
        return response.data;
    },
};
