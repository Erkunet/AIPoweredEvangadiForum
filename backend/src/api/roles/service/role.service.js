import {
  safeExecute,
} from '../../../../db/config.js';

import {
  BadRequestError,
} from '../../../utils/errors/index.js';

import {
  getAllUsersService,
  getUserByIdService,
} from '../../users/service/user.service.js';

const ROLES = [
  'admin',
  'instructor',
  'student',
];

/**
 * List available roles.
 */
export const getRolesService = () => {

  return ROLES.map(role => ({
    role,
    name:
      role[0].toUpperCase() +
      role.slice(1),
  }));
};

/**
 * Count users by role.
 */
export const getRoleStatsService = async () => {

  const rows = await safeExecute(
    `
      SELECT
        role,
        COUNT(*) AS total
      FROM users
      GROUP BY role
    `,
    []
  );

  return ROLES.map(role => ({
    role,

    total: Number(
      rows.find(
        row => row.role === role
      )?.total || 0
    ),
  }));
};

/**
 * List users and their assigned roles.
 */
export const getRoleUsersService =
  getAllUsersService;

/**
 * Update user role.
 */
export const updateUserRoleService = async ({
  id,
  role,
  actorId,
}) => {

  if (Number(id) === Number(actorId)) {
    throw new BadRequestError(
      'You cannot change your own role'
    );
  }

  if (!ROLES.includes(role)) {
    throw new BadRequestError(
      'Invalid role'
    );
  }

  await getUserByIdService(id);

  await safeExecute(
    `
      UPDATE users
      SET role = ?
      WHERE user_id = ?
    `,
    [role, id]
  );

  return getUserByIdService(id);
};