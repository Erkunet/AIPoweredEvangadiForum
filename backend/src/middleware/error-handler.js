/**
 * Error Handler Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { StatusCodes } from 'http-status-codes';
/**
 * Error Handler for this module's workflow.
 */
export const errorHandler = (err, req, res, next) => {
    let customError = {
        statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
        msg: err.message || 'Something went wrong try again later',
    };
    if (err?.code === 'ER_DUP_ENTRY') {
        customError.statusCode = StatusCodes.BAD_REQUEST;
        customError.msg = 'Duplicate value entered for a unique field';
    }
    return res.status(customError.statusCode).json({ msg: customError.msg });
};
