import { apiClient as api } from "../core/api.client";

/**
 * Post a new answer to a question.
 * Endpoint: POST /api/answers
 */
export const postAnswer = async (questionId, content) => {
  const response = await api.post("/api/answers", {
    questionId,
    content,
  });

  return response.data;
};
