/**
 * Notification Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { apiClient } from '../core/api.client.js';
/**
 * Get Notifications for this module's workflow.
 */
async function getNotifications({ unread = false, limit = 50, signal, } = {}) {
    const response = await apiClient.get('/api/notifications', {
        params: {
            unread,
            limit,
        },
        signal,
    });
    return response.data;
}
/**
 * Get Unread Count for this module's workflow.
 */
async function getUnreadCount() {
    const response = await apiClient.get('/api/notifications/unread-count');
    return response.data;
}
/**
 * Mark As Read for this module's workflow.
 */
async function markAsRead(notificationId) {
    const response = await apiClient.patch(`/api/notifications/${notificationId}/read`);
    return response.data;
}
/**
 * Mark All As Read for this module's workflow.
 */
async function markAllAsRead() {
    const response = await apiClient.patch('/api/notifications/read-all');
    return response.data;
}
/**
 * Delete Notification for this module's workflow.
 */
async function deleteNotification(notificationId) {
    const response = await apiClient.delete(`/api/notifications/${notificationId}`);
    return response.data;
}
export const notificationService = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
};
