import { body } from "express-validator";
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

