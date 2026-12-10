import { StatusCodes } from 'http-status-codes';
import { matchedData } from 'express-validator';

import {
  getNotificationsService,
  getUnreadCountService,
  markNotificationAsReadService,
  markAllNotificationsAsReadService,
  deleteNotificationService,
} from '../service/notification.service.js';


/**
 * NEW - Get notifications.
 */
export const getNotificationsController = async (
  req,
  res,
  next
) => {
  try {

    const {
      unread = false,
      limit = 50,
    } = matchedData(req);

    const data = await getNotificationsService({
      userId: req.user.id,
      unread,
      limit,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data,
    });

  } catch (error) {

    next(error);

  }
};


/**
 * NEW - Get unread notification count.
 */
export const getUnreadCountController = async (
  req,
  res,
  next
) => {
  try {

    const unreadCount =
      await getUnreadCountService(req.user.id);

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        unreadCount,
      },
    });

  } catch (error) {

    next(error);

  }
};


/**
 * NEW - Mark notification as read.
 */
export const markNotificationAsReadController =
  async (req, res, next) => {

    try {

      const { notificationId } =
        matchedData(req);

      const data =
        await markNotificationAsReadService({
          notificationId,
          userId: req.user.id,
        });

      res.status(StatusCodes.OK).json({
        success: true,
        message: 'Notification marked as read.',
        data,
      });

    } catch (error) {

      next(error);

    }

  };


/**
 * NEW - Mark all notifications as read.
 */
export const markAllNotificationsAsReadController =
  async (req, res, next) => {

    try {

      const data =
        await markAllNotificationsAsReadService(
          req.user.id
        );

      res.status(StatusCodes.OK).json({
        success: true,
        message: 'All notifications marked as read.',
        data,
      });

    } catch (error) {

      next(error);

    }

  };


/**
 * NEW - Delete notification.
 */
export const deleteNotificationController = async (
  req,
  res,
  next
) => {
  try {

    const { notificationId } =
      matchedData(req);

    const data = await deleteNotificationService({
      notificationId,
      userId: req.user.id,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Notification deleted successfully.',
      data,
    });

  } catch (error) {

    next(error);

  }
};