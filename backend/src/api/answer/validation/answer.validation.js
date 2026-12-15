/**
 * Answer Validation Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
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
/**
 * Answer Id Param Rule for this module's workflow.
 */
const answerIdParamRule = () => param("answerId")
    .isInt({ min: 1, max: 2147483647 })
    .withMessage("Answer ID must be a positive integer.");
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
export const deleteAnswerValidation = [
    answerIdParamRule(),
    validationErrorHandler,
];
