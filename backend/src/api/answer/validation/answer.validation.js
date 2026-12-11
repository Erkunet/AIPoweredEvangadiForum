import { body, param } from "express-validator";
import { validationErrorHandler } from "../../../middleware/validation-handler.js";

export const createAnswerValidation = [
  body("questionId")
    .notEmpty()
    .withMessage("Question ID is required.")
    .bail()
    .isInt({ min: 1 })
    .withMessage("Question ID must be a positive integer."),

  body("content")
    .notEmpty()
    .withMessage("Answer content is required.")
    .bail()
    .isString()
    .withMessage("Answer content must be a string.")
    .bail()
    .trim()
    .isLength({ min: 20 })
    .withMessage("Answer content must be at least 20 characters long."),

  validationErrorHandler,
];

// Shared rule: the :answerId URL parameter must be a valid positive INT id.
// (max matches the MySQL INT column, so absurdly large ids fail fast with a
// 400 instead of silently falling through to a 404.)
const answerIdParamRule = () =>
  param("answerId")
    .isInt({ min: 1, max: 2147483647 })
    .withMessage("Answer ID must be a positive integer.");

// Update (edit) an answer: PUT /api/answers/:answerId
export const updateAnswerValidation = [
  answerIdParamRule(),

  body("content")
    .notEmpty()
    .withMessage("Answer content is required.")
    .bail()
    .isString()
    .withMessage("Answer content must be a string.")
    .bail()
    .trim()
    .isLength({ min: 20 })
    .withMessage("Answer content must be at least 20 characters long."),

  validationErrorHandler,
];

// Delete an answer: DELETE /api/answers/:answerId
export const deleteAnswerValidation = [
  answerIdParamRule(),

  validationErrorHandler,
];