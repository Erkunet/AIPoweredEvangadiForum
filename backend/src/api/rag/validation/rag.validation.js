/**
 * Rag Validation Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { param, query, body } from 'express-validator';
import { validationErrorHandler } from '../../../middleware/validation-handler.js';
export const searchInDocumentValidation = [
    param("documentId")
        .isInt({ min: 1 })
        .withMessage("Document ID must be a positive integer."),
    query("query")
        .isString()
        .withMessage("Search query must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Search query is required."),
    query("k")
        .optional()
        .isInt({ min: 1, max: 20 })
        .withMessage("k must be an integer between 1 and 20.")
        .toInt(),
    validationErrorHandler,
];
export const queryDocumentValidation = [
    param("documentId")
        .isInt({ min: 1 })
        .withMessage("Document ID must be a positive integer."),
    body("query")
        .isString()
        .withMessage("Query must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Query is required."),
    validationErrorHandler,
];
export const documentIdParamValidation = [
    param("documentId")
        .isInt({ min: 1 })
        .withMessage("Document ID must be a positive integer."),
    validationErrorHandler,
];
