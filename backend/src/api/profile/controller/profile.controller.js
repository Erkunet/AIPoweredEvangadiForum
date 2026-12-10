import { StatusCodes } from "http-status-codes";

import {
  getProfileService,
  updateProfileService,
  changePasswordService,
} from "../service/profile.service.js";

// GET /api/profile
export const getProfileController = async (req, res, next) => {
  try {
    const user = await getProfileService(req.user.id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Profile retrieved successfully.",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/profile
export const updateProfileController = async (req, res, next) => {
  try {
    const { firstName, lastName, email, currentPassword } = req.body;

    const user = await updateProfileService({
      userId: req.user.id,
      firstName,
      lastName,
      email,
      currentPassword,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Profile updated successfully.",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/profile/password
export const changePasswordController = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const result = await changePasswordService({
      userId: req.user.id,
      currentPassword,
      newPassword,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Password changed successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
