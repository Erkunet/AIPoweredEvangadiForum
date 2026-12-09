import express from 'express';

import {
  authenticateUser,
} from '../../../middleware/authentication.js';

import {
  getProfileController,
  updateProfileController,
  changePasswordController,
} from '../controller/profile.controller.js';

import {
  updateProfileValidation,
  changePasswordValidation,
} from '../validations/profile.validation.js';

const router = express.Router();

/* ==========================================
   AUTHENTICATION
========================================== */

router.use(authenticateUser);

/* ==========================================
   GET CURRENT USER PROFILE
========================================== */

router.get(
  '/',
  getProfileController
);

/* ==========================================
   UPDATE PERSONAL INFORMATION
========================================== */

router.patch(
  '/',
  updateProfileValidation,
  updateProfileController
);

/* ==========================================
   CHANGE PASSWORD
========================================== */

router.patch(
  '/password',
  changePasswordValidation,
  changePasswordController
);

export default router;