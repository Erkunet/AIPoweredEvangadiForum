/**
 * Validation Handler Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { validationResult } from 'express-validator';
import { BadRequestError } from '../utils/errors/index.js';
/**
 * Validation Error Handler for this module's workflow.
 */
export const validationErrorHandler = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(err => err.msg);
        throw new BadRequestError(errorMessages.join('. '));
    }
    next();
};
