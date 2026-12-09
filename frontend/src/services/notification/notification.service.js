import { apiClient } from '../core/api.client.js';

/**
 * NEW - Get notifications.
 */
async function getNotifications({
  unread = false,
  limit = 50,
  signal,
} = {}) {

  const response = await apiClient.get(
    '/api/notifications',
    {
      params: {
        unread,
        limit,
      },
      signal,
    }
  );

  return response.data;

}


/**
 * NEW - Get unread notification count.
 */
async function getUnreadCount() {

  const response = await apiClient.get(
    '/api/notifications/unread-count'
  );

  return response.data;

}


/**
 * NEW - Mark notification as read.
 */
async function markAsRead(notificationId) {

  const response = await apiClient.patch(
    `/api/notifications/${notificationId}/read`
  );

  return response.data;

}


/**
 * NEW - Mark all notifications as read.
 */
async function markAllAsRead() {

  const response = await apiClient.patch(
    '/api/notifications/read-all'
  );

  return response.data;

}

/**
 * NEW - Delete notification.
 */
async function deleteNotification(notificationId) {

  const response = await apiClient.delete(
    `/api/notifications/${notificationId}`
  );

  return response.data;

}
export const notificationService = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};