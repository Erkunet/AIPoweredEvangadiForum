/**
 * Ai Assistant Validation Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { body } from "express-validator";
export const assistantAnswerValidation = [
    body("question")
        .isString()
        .withMessage("Question must be text.")
        .trim()
        .notEmpty()
        .withMessage("Please enter a question.")
        .isLength({ max: 4000 })
        .withMessage("Question cannot exceed 4,000 characters."),
    body("history")
        .optional()
        .isArray({ max: 20 })
        .withMessage("Conversation history must contain no more than 20 messages."),
    body("history.*.role")
        .optional()
        .isIn(["user", "ai", "model"])
        .withMessage("Conversation message role is invalid."),
    body("history.*.content")
        .optional()
        .isString()
        .withMessage("Conversation message content must be text.")
        .isLength({ max: 4000 })
        .withMessage("Each conversation message cannot exceed 4,000 characters."),
];
