/**
 * Auth Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { StatusCodes } from 'http-status-codes';
import { registerService, loginService } from '../service/auth.service.js';
/**
 * Register Controller for this module's workflow.
 */
export const registerController = async (req, res, next) => {
    try {
        const { firstName, lastName, email, password } = req.body;
        const newUser = await registerService({
            firstName,
            lastName,
            email,
            password,
        });
        res.status(StatusCodes.CREATED).json({
            success: true,
            message: 'User registered successfully.',
            user: newUser,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Login Controller for this module's workflow.
 */
export const loginController = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const authResult = await loginService({ email, password });
        res.status(StatusCodes.OK).json({
            success: true,
            message: 'Login successful.',
            user: authResult.user,
            token: authResult.token,
        });
    }
    catch (error) {
        next(error);
    }
};
