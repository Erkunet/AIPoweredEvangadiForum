import { body } from 'express-validator';

import {
  validationErrorHandler,
} from '../../../middleware/validation-handler.js';

/* ==========================================
   UPDATE PROFILE VALIDATION
========================================== */

export const updateProfileValidation = [
  body('firstName')
    .isString()
    .withMessage(
      'First name must be a string'
    )
    .bail()
    .trim()
    .isLength({
      min: 3,
      max: 50,
    })
    .withMessage(
      'First name must contain 3 to 50 characters'
    ),

  body('lastName')
    .isString()
    .withMessage(
      'Last name must be a string'
    )
    .bail()
    .trim()
    .isLength({
      min: 3,
      max: 50,
    })
    .withMessage(
      'Last name must contain 3 to 50 characters'
    ),

  body('email')
    .isString()
    .withMessage(
      'Email must be a string'
    )
    .bail()
    .trim()
    .isLength({
      max: 320,
    })
    .withMessage(
      'Email must not exceed 320 characters'
    )
    .bail()
    .isEmail()
    .withMessage(
      'A valid email address is required'
    )
    .normalizeEmail(),

  body('currentPassword')
    .optional()
    .isString()
    .withMessage(
      'Current password must be a string'
    )
    .bail()
    .notEmpty()
    .withMessage(
      'Current password must not be empty'
    ),

  body('role')
    .not()
    .exists()
    .withMessage(
      'Role cannot be modified through Profile Settings'
    ),

  body('status')
    .not()
    .exists()
    .withMessage(
      'Account status cannot be modified through Profile Settings'
    ),

  validationErrorHandler,
];

/* ==========================================
   CHANGE PASSWORD VALIDATION
========================================== */

export const changePasswordValidation = [
  body('currentPassword')
    .isString()
    .withMessage(
      'Current password must be a string'
    )
    .bail()
    .notEmpty()
    .withMessage(
      'Current password is required'
    ),

  body('newPassword')
    .isString()
    .withMessage(
      'New password must be a string'
    )
    .bail()
    .isLength({
      min: 8,
    })
    .withMessage(
      'New password must be at least 8 characters long'
    )
    .bail()
    .custom(value => {
      if (Buffer.byteLength(value, 'utf8') > 72) {
        throw new Error(
          'New password must not exceed 72 bytes'
        );
      }

      return true;
    }),

  body('confirmPassword')
    .isString()
    .withMessage(
      'Confirm password must be a string'
    )
    .bail()
    .notEmpty()
    .withMessage(
      'Confirm password is required'
    )
    .bail()
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error(
          'Passwords do not match'
        );
      }

      return true;
    }),

  validationErrorHandler,
];