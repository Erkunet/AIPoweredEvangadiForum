/**
 * Bookmark Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { apiClient as api } from "../core/api.client";
/**
 * Get User Bookmarks for this module's workflow.
 */
export const getUserBookmarks = async () => {
    const response = await api.get("/api/bookmarks");
    return response.data;
};
/**
 * Remove Bookmark for this module's workflow.
 */
export const removeBookmark = async (questionId) => {
    const response = await api.delete(`/api/bookmarks/${questionId}`);
    return response.data;
};
/**
 * Add Bookmark for this module's workflow.
 */
export const addBookmark = async (questionId) => {
    const response = await api.post("/api/bookmarks", {
        questionId,
    });
    return response.data;
};
