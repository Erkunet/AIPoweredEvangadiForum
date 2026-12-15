/**
 * Notification Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { safeExecute, } from '../../../../db/config.js';
import { NotFoundError, } from '../../../utils/errors/index.js';
import { emitNotification, } from '../../../socket/socket.js';
/**
 * Create Notification Service for this module's workflow.
 */
export const createNotificationService = async ({ userId, actorId = null, type, title, message, questionHash = null, answerId = null, }) => {
    if (actorId !== null &&
        Number(userId) === Number(actorId)) {
        return;
    }
    await safeExecute(`
    INSERT INTO notifications (
      user_id,
      actor_id,
      type,
      title,
      message,
      question_hash,
      answer_id
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
        userId,
        actorId,
        type,
        title,
        message,
        questionHash,
        answerId,
    ]);
    emitNotification(userId);
};
/**
 * Map Notification for this module's workflow.
 */
const mapNotification = row => ({
    id: String(row.notification_id),
    type: row.type,
    title: row.title,
    message: row.message,
    questionHash: row.question_hash,
    answerId: row.answer_id,
    isRead: Boolean(Number(row.is_read)),
    readAt: row.read_at,
    createdAt: row.created_at,
    actor: row.actor_id
        ? {
            id: row.actor_id,
            firstName: row.first_name,
            lastName: row.last_name,
        }
        : null,
});
/**
 * Get Unread Count Service for this module's workflow.
 */
export const getUnreadCountService = async (userId) => {
    const rows = await safeExecute(`
    SELECT COUNT(*) AS total
    FROM notifications
    WHERE user_id = ?
      AND is_read = 0
    `, [userId]);
    return Number(rows[0].total);
};
/**
 * Get Notifications Service for this module's workflow.
 */
export const getNotificationsService = async ({ userId, unread = false, limit = 50, }) => {
    const conditions = [
        'n.user_id = ?',
    ];
    const params = [
        userId,
    ];
    if (unread) {
        conditions.push('n.is_read = 0');
    }
    const sql = `
    SELECT

      CAST(n.notification_id AS CHAR)
        AS notification_id,

      n.actor_id,
      n.type,
      n.title,
      n.message,
      n.question_hash,
      n.answer_id,
      n.is_read,
      n.read_at,
      n.created_at,

      u.first_name,
      u.last_name

    FROM notifications n

    LEFT JOIN users u
      ON u.user_id = n.actor_id

    WHERE ${conditions.join(' AND ')}

    ORDER BY
      n.created_at DESC,
      n.notification_id DESC

    LIMIT ?
  `;
    const rows = await safeExecute(sql, [
        ...params,
        limit,
    ]);
    const unreadCount = await getUnreadCountService(userId);
    return {
        notifications: rows.map(mapNotification),
        unreadCount,
    };
};
/**
 * Mark Notification As Read Service for this module's workflow.
 */
export const markNotificationAsReadService = async ({ notificationId, userId, }) => {
    const rows = await safeExecute(`
    SELECT notification_id
    FROM notifications
    WHERE notification_id = ?
      AND user_id = ?
    LIMIT 1
    `, [
        notificationId,
        userId,
    ]);
    if (!rows.length) {
        throw new NotFoundError('Notification not found.');
    }
    await safeExecute(`
    UPDATE notifications
    SET
      is_read = 1,
      read_at = CURRENT_TIMESTAMP
    WHERE notification_id = ?
      AND user_id = ?
      AND is_read = 0
    `, [
        notificationId,
        userId,
    ]);
    emitNotification(userId, 'notification:updated');
    return {
        id: String(notificationId),
        isRead: true,
    };
};
/**
 * Mark All Notifications As Read Service for this module's workflow.
 */
export const markAllNotificationsAsReadService = async (userId) => {
    const result = await safeExecute(`
      UPDATE notifications
      SET
        is_read = 1,
        read_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
        AND is_read = 0
      `, [userId]);
    emitNotification(userId, 'notification:updated');
    return {
        updatedCount: result.affectedRows,
    };
};
/**
 * Delete Notification Service for this module's workflow.
 */
export const deleteNotificationService = async ({ notificationId, userId, }) => {
    const result = await safeExecute(`
    DELETE FROM notifications
    WHERE notification_id = ?
      AND user_id = ?
    `, [
        notificationId,
        userId,
    ]);
    if (!result.affectedRows) {
        throw new NotFoundError('Notification not found.');
    }
    emitNotification(userId, 'notification:updated');
    return {
        id: String(notificationId),
        isDeleted: true,
    };
};
