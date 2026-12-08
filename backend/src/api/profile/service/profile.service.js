import bcrypt from 'bcryptjs';

import {
  safeExecute,
} from '../../../../db/config.js';

import {
  BadRequestError,
  NotFoundError,
  UnauthenticatedError,
} from '../../../utils/errors/index.js';

/* ==========================================
   GET AUTHENTICATED USER PROFILE
========================================== */

export const getProfileService = async userId => {
  const rows = await safeExecute(
    `
      SELECT
        user_id AS id,
        first_name AS firstName,
        last_name AS lastName,
        email,
        role,
        status,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM users
      WHERE user_id = ?
      LIMIT 1
    `,
    [userId]
  );

  if (rows.length === 0) {
    throw new NotFoundError(
      'User profile not found.'
    );
  }

  return rows[0];
};

/* ==========================================
   UPDATE PERSONAL INFORMATION
========================================== */

export const updateProfileService = async ({
  userId,
  firstName,
  lastName,
  email,
  currentPassword,
}) => {
  const profile =
    await getProfileService(userId);

  const normalizedEmail =
    email.trim().toLowerCase();

  // Require password verification when
  // changing the account email address.

  if (normalizedEmail !== profile.email) {
    if (!currentPassword) {
      throw new BadRequestError(
        'Current password is required to change email.'
      );
    }

    const passwordRows = await safeExecute(
      `
        SELECT password_hash
        FROM users
        WHERE user_id = ?
        LIMIT 1
      `,
      [userId]
    );

    if (!passwordRows.length) {
      throw new NotFoundError(
        'User profile not found.'
      );
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      passwordRows[0].password_hash
    );

    if (!isMatch) {
      throw new UnauthenticatedError(
        'Current password is incorrect.'
      );
    }
  }

  // Check if email belongs to another user.

  const existingUsers = await safeExecute(
    `
      SELECT user_id
      FROM users
      WHERE email = ?
        AND user_id <> ?
      LIMIT 1
    `,
    [
      normalizedEmail,
      userId,
    ]
  );

  if (existingUsers.length > 0) {
    throw new BadRequestError(
      'Email address is already in use.'
    );
  }

  try {
    await safeExecute(
      `
        UPDATE users
        SET
          first_name = ?,
          last_name = ?,
          email = ?
        WHERE user_id = ?
      `,
      [
        firstName.trim(),
        lastName.trim(),
        normalizedEmail,
        userId,
      ]
    );

  } catch (error) {
    if (error?.code === 'ER_DUP_ENTRY') {
      throw new BadRequestError(
        'Email address is already in use.'
      );
    }

    throw error;
  }

  return getProfileService(userId);
};

/* ==========================================
   CHANGE USER PASSWORD
========================================== */

export const changePasswordService = async ({
  userId,
  currentPassword,
  newPassword,
}) => {
  const rows = await safeExecute(
    `
      SELECT
        user_id,
        password_hash
      FROM users
      WHERE user_id = ?
      LIMIT 1
    `,
    [userId]
  );

  if (rows.length === 0) {
    throw new NotFoundError(
      'User profile not found.'
    );
  }

  const user = rows[0];

  const isMatch = await bcrypt.compare(
    currentPassword,
    user.password_hash
  );

  if (!isMatch) {
    throw new BadRequestError(
      'Current password is incorrect.'
    );
  }

  const isSamePassword =
    await bcrypt.compare(
      newPassword,
      user.password_hash
    );

  if (isSamePassword) {
    throw new BadRequestError(
      'New password must be different from the current password.'
    );
  }

  const salt = await bcrypt.genSalt(10);

  const hashedPassword =
    await bcrypt.hash(newPassword, salt);

  const result = await safeExecute(
    `
      UPDATE users
      SET password_hash = ?
      WHERE user_id = ?
        AND password_hash = ?
    `,
    [
      hashedPassword,
      userId,
      user.password_hash,
    ]
  );

  if (!result.affectedRows) {
    throw new BadRequestError(
      'Password was changed by another request. Please try again.'
    );
  }

  return {
    passwordChanged: true,
  };
};