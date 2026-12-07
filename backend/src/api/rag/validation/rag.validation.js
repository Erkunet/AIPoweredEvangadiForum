import { param,query,body } from 'express-validator';
import { validationErrorHandler } from '../../../middleware/validation-handler.js';

export const documentIdParamValidation=[param('documentId').isInt({min:1}).withMessage('documentId must be a positive integer.'),validationErrorHandler];

export const searchInDocumentValidation = [
  // Validate documentId from the URL
  param("documentId")
    .isInt({ min: 1 })
    .withMessage("Document ID must be a positive integer."),

  // Validate search query
  query("query")
    .isString()
    .withMessage("Search query must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Search query is required."),

  // Validate number of results
  query("k")
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage("k must be an integer between 1 and 20.")
    .toInt(),

  validationErrorHandler,
];

// T-23: Validate AI document query
export const queryDocumentValidation = [
  // Validate document ID from URL
  param("documentId")
    .isInt({ min: 1 })
    .withMessage("Document ID must be a positive integer."),

  // Validate query from request body
  body("query")
    .isString()
    .withMessage("Query must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Query is required."),

  validationErrorHandler,
];
// T-24: Validate document ID parameter
export const documentIdParamValidation = [
  param("documentId")
    .isInt({ min: 1 })
    .withMessage("Document ID must be a positive integer."),
  validationErrorHandler,
];



