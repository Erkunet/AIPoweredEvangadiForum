import {
  safeExecute,
} from '../../../../db/config.js';

import {
  BadRequestError,
  NotFoundError,
} from '../../../utils/errors/index.js';

import {
  getReportOverviewService,
} from '../../reports/service/report.service.js';

import {
  disconnectUserSockets,
} from '../../../socket/socket.js';

/**
 * List and filter users.
 */
export const getAllUsersService = async ({
  role,
  status,
  search,
} = {}) => {

  let query = `
    SELECT
      user_id,
      first_name,
      last_name,
      email,
      role,
      status,
      created_at
    FROM users
    WHERE 1 = 1
  `;

  const values = [];

  if (role) {
    query += ' AND role = ?';
    values.push(role);
  }

  if (status) {
    query += ' AND status = ?';
    values.push(status);
  }

  if (search) {
    query += `
      AND (
        first_name LIKE ?
        OR last_name LIKE ?
        OR email LIKE ?
      )
    `;

    const searchValue = `%${search}%`;

    values.push(
      searchValue,
      searchValue,
      searchValue
    );
  }

  query += `
    ORDER BY
      created_at DESC,
      user_id DESC
  `;

  return safeExecute(query, values);
};

/**
 * Retrieve a specific user.
 */
export const getUserByIdService = async id => {

  const rows = await safeExecute(
    `
      SELECT
        user_id,
        first_name,
        last_name,
        email,
        role,
        status,
        created_at,
        updated_at
      FROM users
      WHERE user_id = ?
      LIMIT 1
    `,
    [id]
  );

  if (!rows.length) {
    throw new NotFoundError(
      'User not found'
    );
  }

  return rows[0];
};

/**
 * Update user account status.
 */
/**
 * Update user account status.
 */
export const updateUserStatusService = async ({
  id,
  status,
  actorId,
}) => {

  if (Number(id) === Number(actorId)) {
    throw new BadRequestError(
      'You cannot change your own status'
    );
  }

  if (
    !['pending', 'active', 'suspended']
      .includes(status)
  ) {
    throw new BadRequestError(
      'Invalid status'
    );
  }

  await getUserByIdService(id);

  await safeExecute(
    `
      UPDATE users
      SET status = ?
      WHERE user_id = ?
    `,
    [status, id]
  );

  // NEW - Disconnect inactive user sockets.

  if (status !== 'active') {
    disconnectUserSockets(id);
  }

  return getUserByIdService(id);
};

/**
 * Reuse existing report statistics.
 */
export const getUserStatsService =
  getReportOverviewService;