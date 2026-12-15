/**
 * Notification Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { StatusCodes } from 'http-status-codes';
import { matchedData } from 'express-validator';
import { getNotificationsService, getUnreadCountService, markNotificationAsReadService, markAllNotificationsAsReadService, deleteNotificationService, } from '../service/notification.service.js';
/**
 * Get Notifications Controller for this module's workflow.
 */
export const getNotificationsController = async (req, res, next) => {
    try {
        const { unread = false, limit = 50, } = matchedData(req);
        const data = await getNotificationsService({
            userId: req.user.id,
            unread,
            limit,
        });
        res.status(StatusCodes.OK).json({
            success: true,
            data,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Get Unread Count Controller for this module's workflow.
 */
export const getUnreadCountController = async (req, res, next) => {
    try {
        const unreadCount = await getUnreadCountService(req.user.id);
        res.status(StatusCodes.OK).json({
            success: true,
            data: {
                unreadCount,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Mark Notification As Read Controller for this module's workflow.
 */
export const markNotificationAsReadController = async (req, res, next) => {
    try {
        const { notificationId } = matchedData(req);
        const data = await markNotificationAsReadService({
            notificationId,
            userId: req.user.id,
        });
        res.status(StatusCodes.OK).json({
            success: true,
            message: 'Notification marked as read.',
            data,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Mark All Notifications As Read Controller for this module's workflow.
 */
export const markAllNotificationsAsReadController = async (req, res, next) => {
    try {
        const data = await markAllNotificationsAsReadService(req.user.id);
        res.status(StatusCodes.OK).json({
            success: true,
            message: 'All notifications marked as read.',
            data,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Delete Notification Controller for this module's workflow.
 */
export const deleteNotificationController = async (req, res, next) => {
    try {
        const { notificationId } = matchedData(req);
        const data = await deleteNotificationService({
            notificationId,
            userId: req.user.id,
        });
        res.status(StatusCodes.OK).json({
            success: true,
            message: 'Notification deleted successfully.',
            data,
        });
    }
    catch (error) {
        next(error);
    }
};
