import { apiClient as api } from "../core/api.client";

/**
 * Post a new answer to a question._BIRHAN
 * Endpoint: POST /api/answers
 */
export const postAnswer = async (questionId, content) => {
  const response = await api.post("/api/answers", {
    questionId,
    content,
  });

  return response.data;
};

/**
 * Update (edit) an answer you posted.--KALEB
 * Endpoint: PUT /api/answers/:answerId
 */
export const updateAnswer = async (answerId, content) => {
  const response = await api.put(`/api/answers/${answerId}`, {
    content,
  });

  return response.data;
};

/**
 * Delete an answer you posted.
 * Endpoint: DELETE /api/answers/:answerId
 */
export const deleteAnswer = async (answerId) => {
  const response = await api.delete(`/api/answers/${answerId}`);

  return response.data;
};