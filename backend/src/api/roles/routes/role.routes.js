import express from 'express';

import {
  authenticateUser,
} from '../../../middleware/authentication.js';

import {
  authorizeRoles,
} from '../../../middleware/authorization.js';

import {
  getRolesController,
  getRoleStatsController,
  getRoleUsersController,
  updateUserRoleController,
} from '../controller/role.controller.js';

import {
  getRoleUsersValidation,
  updateUserRoleValidation,
} from '../validations/role.validation.js';

const router = express.Router();

router.use(
  authenticateUser,
  authorizeRoles('admin')
);

/**
 * List available roles.
 */
router.get(
  '/',
  getRolesController
);

/**
 * Role statistics.
 */
router.get(
  '/stats',
  getRoleStatsController
);

/**
 * List users with assigned roles.
 */
router.get(
  '/users',
  getRoleUsersValidation,
  getRoleUsersController
);

/**
 * Update user role.
 */
router.patch(
  '/users/:id',
  updateUserRoleValidation,
  updateUserRoleController
);

export default router;