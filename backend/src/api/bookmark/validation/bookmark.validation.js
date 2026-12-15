/**
 * Bookmark Validation Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { body, param } from "express-validator";
import { validationErrorHandler } from "../../../middleware/validation-handler.js";
export const addBookmarkValidation = [
    body("questionId")
        .notEmpty()
        .withMessage("Question ID is required.")
        .bail()
        .isInt({ min: 1 })
        .withMessage("Question ID must be a positive integer."),
    validationErrorHandler,
];
export const removeBookmarkValidation = [
    param("questionId")
        .notEmpty()
        .withMessage("Question ID is required.")
        .bail()
        .isInt({ min: 1 })
        .withMessage("Question ID must be a positive integer."),
    validationErrorHandler,
];
