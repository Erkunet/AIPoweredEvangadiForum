import express from "express";

import { authenticateUser } from "../../../middleware/authentication.js";

import {
  addBookmark,
  getUserBookmarks,
  removeBookmark,
} from "../controller/bookmark.controller.js";

import {
  addBookmarkValidation,
  removeBookmarkValidation,
} from "../validation/bookmark.validation.js";

const router = express.Router();

// Add bookmark
router.post("/", authenticateUser, addBookmarkValidation, addBookmark);

// Get all bookmarks belonging to the logged-in user
router.get("/", authenticateUser, getUserBookmarks);

// Remove bookmark
router.delete(
  "/:questionId",
  authenticateUser,
  removeBookmarkValidation,
  removeBookmark,
);

export default router;
