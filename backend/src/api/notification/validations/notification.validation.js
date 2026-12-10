import { param, query } from 'express-validator';

import {
  validationErrorHandler,
} from '../../../middleware/validation-handler.js';


/**
 * NEW - Validate notification ID.
 */
export const notificationIdValidation = [

  param('notificationId')
    .matches(/^[1-9][0-9]{0,19}$/)
    .withMessage('Invalid notification ID')
    .bail()
    .custom(value =>
      BigInt(value) <= 18446744073709551615n
    )
    .withMessage('Invalid notification ID'),

  validationErrorHandler,

];


/**
 * NEW - Validate notification listing.
 */
export const getNotificationsValidation = [

  query('unread')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('Unread must be true or false')
    .bail()
    .customSanitizer(
      value => value === 'true'
    ),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage(
      'Limit must be between 1 and 100'
    )
    .toInt(),

  validationErrorHandler,

];