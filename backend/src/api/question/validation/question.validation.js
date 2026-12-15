/**
 * Question Validation Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { body, query, param } from "express-validator";
import { validationErrorHandler } from "../../../middleware/validation-handler.js";
export const createQuestionValidation = [
    body("title")
        .isString()
        .withMessage("Question title must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Question title is required.")
        .bail()
        .isLength({ min: 5, max: 255 })
        .withMessage("Question title must be between 5 and 255 characters."),
    body("content")
        .isString()
        .withMessage("Question content must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Question content is required.")
        .bail()
        .isLength({ min: 10 })
        .withMessage("Question content must be at least 10 characters."),
    validationErrorHandler,
];
export const getQuestionsValidation = [
    query("search")
        .optional()
        .isString()
        .withMessage("Search must be a string.")
        .bail()
        .trim(),
    query("mine")
        .optional()
        .isIn(["true", "false"])
        .withMessage("Mine must be either true or false."),
    validationErrorHandler,
];
export const generateQuestionDraftCoachValidation = [
    body("title")
        .optional()
        .isString()
        .withMessage("Question title must be a string.")
        .trim()
        .isLength({ max: 255 })
        .withMessage("Question title cannot exceed 255 characters."),
    body("content")
        .notEmpty()
        .withMessage("Question content is required.")
        .bail()
        .isString()
        .withMessage("Question content must be a string.")
        .trim()
        .notEmpty()
        .withMessage("Question content cannot be empty."),
    validationErrorHandler,
];
export const searchQuestionsSemanticValidation = [
    query("query")
        .isString()
        .withMessage("Search query must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Search query is required.")
        .bail()
        .isLength({ min: 5 })
        .withMessage("Search query must be at least 5 characters long."),
    query("k")
        .optional()
        .isInt({ min: 1, max: 20 })
        .withMessage("K must be an integer between 1 and 20."),
    query("threshold")
        .optional()
        .isFloat({ min: 0, max: 1 })
        .withMessage("Threshold must be a number between 0 and 1."),
    validationErrorHandler,
];
export const getSimilarQuestionsValidation = [
    param("questionHash")
        .matches(/^[a-fA-F0-9]{16}$/)
        .withMessage("Question hash must be exactly 16 hexadecimal characters."),
    query("k")
        .optional()
        .isInt({ min: 1, max: 20 })
        .withMessage("K must be an integer between 1 and 20."),
    query("threshold")
        .optional()
        .isFloat({ min: 0, max: 1 })
        .withMessage("Threshold must be a number between 0 and 1."),
    validationErrorHandler,
];
export const getSingleQuestionValidation = [
    param("questionHash")
        .matches(/^[a-f0-9]{16}$/)
        .withMessage("Question hash must be exactly 16 lowercase hexadecimal characters."),
    validationErrorHandler,
];
export const assessAnswerAgainstQuestionValidation = [
    param("questionHash")
        .matches(/^[a-fA-F0-9]{16}$/)
        .withMessage("Question hash must be exactly 16 hexadecimal characters."),
    body("answerText")
        .notEmpty()
        .withMessage("Answer text is required.")
        .isString()
        .withMessage("Answer text must be a string.")
        .bail()
        .trim()
        .isLength({ min: 20 })
        .withMessage("Answer text must be at least 20 characters long."),
    validationErrorHandler,
];
export const updateQuestionValidation = [
    param("questionHash")
        .matches(/^[a-fA-F0-9]{16}$/)
        .withMessage("Question hash must be exactly 16 hexadecimal characters."),
    body("title")
        .isString()
        .withMessage("Question title must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Question title is required.")
        .bail()
        .isLength({ min: 5, max: 255 })
        .withMessage("Question title must be between 5 and 255 characters."),
    body("content")
        .isString()
        .withMessage("Question content must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Question content is required.")
        .bail()
        .isLength({ min: 10 })
        .withMessage("Question content must be at least 10 characters."),
    validationErrorHandler,
];
