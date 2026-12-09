import express from 'express';

import {
  authenticateUser,
} from '../../../middleware/authentication.js';

import {
  authorizeRoles,
} from '../../../middleware/authorization.js';

import {
  getAllUsersController,
  getUserByIdController,
  updateUserStatusController,
  getUserStatsController,
} from '../controller/user.controller.js';

import {
  updateUserRoleController,
} from '../../roles/controller/role.controller.js';

import {
  getAllUsersValidation,
  getUserByIdValidation,
  updateUserRoleValidation,
  updateUserStatusValidation,
} from '../validations/user.validation.js';

const router = express.Router();

router.use(
  authenticateUser,
  authorizeRoles('admin')
);

router.get(
  '/',
  getAllUsersValidation,
  getAllUsersController
);

router.get(
  '/stats',
  getUserStatsController
);

router.get(
  '/:id',
  getUserByIdValidation,
  getUserByIdController
);

router.patch(
  '/:id/status',
  updateUserStatusValidation,
  updateUserStatusController
);

router.patch(
  '/:id/role',
  updateUserRoleValidation,
  updateUserRoleController
);

export default router;