/**
 * Authorization Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { ForbiddenError, UnauthenticatedError } from "../utils/errors/index.js";
/**
 * Authorize Roles for this module's workflow.
 */
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(new UnauthenticatedError("Authentication invalid"));
        }
        if (!roles.includes(req.user.role)) {
            return next(new ForbiddenError("Access denied"));
        }
        next();
    };
};
