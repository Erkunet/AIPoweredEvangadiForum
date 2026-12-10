import { body, param } from "express-validator";

// Validate adding a bookmark
export const addBookmarkValidation = [
  body("questionId")
    .notEmpty()
    .withMessage("Question ID is required.")
    .isInt({ min: 1 })
    .withMessage("Question ID must be a positive integer."),
];

// Validate removing a bookmark
export const removeBookmarkValidation = [
  param("questionId")
    .notEmpty()
    .withMessage("Question ID is required.")
    .isInt({ min: 1 })
    .withMessage("Question ID must be a positive integer."),
];
