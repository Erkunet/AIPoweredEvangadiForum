import { apiClient as api } from "../core/api.client";

// Get all bookmarks belonging to the logged-in user
export const getUserBookmarks = async () => {
  const response = await api.get("/api/bookmarks");
  return response.data;
};

// Remove a question from the user's bookmarks
export const removeBookmark = async (questionId) => {
  const response = await api.delete(`/api/bookmarks/${questionId}`);
  return response.data;
};

// Add a question to bookmarks
export const addBookmark = async (questionId) => {
  const response = await api.post("/api/bookmarks", {
    questionId,
  });
  return response.data;
};
