import { param,query,body } from 'express-validator';
import { validationErrorHandler } from '../../../middleware/validation-handler.js';
export const documentIdParamValidation=[param('documentId').isInt({min:1}).withMessage('documentId must be a positive integer.'),validationErrorHandler];
export const searchDocumentValidation=[
  param('documentId').isInt({min:1}),
  query('query').isString().trim().isLength({min:2}).withMessage('Search query is required.'),
  query('k').optional().isInt({min:1,max:20}),
  validationErrorHandler,
];
export const queryDocumentValidation=[
  param('documentId').isInt({min:1}),
  body('query').isString().trim().isLength({min:2,max:4000}).withMessage('Query must be 2–4000 characters.'),
  validationErrorHandler,
];
