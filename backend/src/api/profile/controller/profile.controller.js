/**
 * Profile Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { StatusCodes } from "http-status-codes";
import { getProfileService, updateProfileService, changePasswordService, } from "../service/profile.service.js";
/**
 * Get Profile Controller for this module's workflow.
 */
export const getProfileController = async (req, res, next) => {
    try {
        const user = await getProfileService(req.user.id);
        res.status(StatusCodes.OK).json({
            success: true,
            message: "Profile retrieved successfully.",
            user,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Update Profile Controller for this module's workflow.
 */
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
    }
    catch (error) {
        next(error);
    }
};
/**
 * Change Password Controller for this module's workflow.
 */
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
    }
    catch (error) {
        next(error);
    }
};
