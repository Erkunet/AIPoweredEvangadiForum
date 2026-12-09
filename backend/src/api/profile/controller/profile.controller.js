import {
  StatusCodes,
} from 'http-status-codes';

import {
  getProfileService,
  updateProfileService,
  changePasswordService,
} from '../service/profile.service.js';

/* ==========================================
   GET USER PROFILE
   GET /api/profile
========================================== */

export const getProfileController = async (
  req,
  res,
  next
) => {
  try {
    const userId = req.user.id;

    const user =
      await getProfileService(userId);

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Profile retrieved successfully.',
      user,
    });

  } catch (error) {
    next(error);
  }
};

/* ==========================================
   UPDATE USER PROFILE
   PATCH /api/profile
========================================== */

export const updateProfileController = async (
  req,
  res,
  next
) => {
  try {
    const userId = req.user.id;

    const {
      firstName,
      lastName,
      email,
      currentPassword,
    } = req.body;

    const user = await updateProfileService({
      userId,
      firstName,
      lastName,
      email,
      currentPassword,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Profile updated successfully.',
      user,
    });

  } catch (error) {
    next(error);
  }
};

/* ==========================================
   CHANGE USER PASSWORD
   PATCH /api/profile/password
========================================== */

export const changePasswordController = async (
  req,
  res,
  next
) => {
  try {
    const userId = req.user.id;

    const {
      currentPassword,
      newPassword,
    } = req.body;

    const result = await changePasswordService({
      userId,
      currentPassword,
      newPassword,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Password changed successfully.',
      data: result,
    });

  } catch (error) {
    next(error);
  }
};