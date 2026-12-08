import express from 'express';

import {
  authenticateUser,
} from '../../../middleware/authentication.js';

import {
  getNotificationsController,
  getUnreadCountController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
  deleteNotificationController,
} from '../controller/notification.controller.js';

import {
  notificationIdValidation,
  getNotificationsValidation,
} from '../validations/notification.validation.js';

const router = express.Router();

router.use(authenticateUser);


/**
 * NEW - Get notifications.
 */
router.get(
  '/',
  getNotificationsValidation,
  getNotificationsController
);


/**
 * NEW - Get unread notification count.
 */
router.get(
  '/unread-count',
  getUnreadCountController
);


/**
 * NEW - Mark all notifications as read.
 */
router.patch(
  '/read-all',
  markAllNotificationsAsReadController
);


/**
 * NEW - Mark notification as read.
 */
router.patch(
  '/:notificationId/read',
  notificationIdValidation,
  markNotificationAsReadController
);


/**
 * NEW - Delete notification.
 */
router.delete(
  '/:notificationId',
  notificationIdValidation,
  deleteNotificationController
);

export default router;