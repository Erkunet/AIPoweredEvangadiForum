/**
 * Notification Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from 'express';
import { authenticateUser, } from '../../../middleware/authentication.js';
import { getNotificationsController, getUnreadCountController, markNotificationAsReadController, markAllNotificationsAsReadController, deleteNotificationController, } from '../controller/notification.controller.js';
import { notificationIdValidation, getNotificationsValidation, } from '../validations/notification.validation.js';
const router = express.Router();
router.use(authenticateUser);
router.get('/', getNotificationsValidation, getNotificationsController);
router.get('/unread-count', getUnreadCountController);
router.patch('/read-all', markAllNotificationsAsReadController);
router.patch('/:notificationId/read', notificationIdValidation, markNotificationAsReadController);
router.delete('/:notificationId', notificationIdValidation, deleteNotificationController);
export default router;
