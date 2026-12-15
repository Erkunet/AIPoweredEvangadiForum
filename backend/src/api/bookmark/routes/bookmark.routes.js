/**
 * Bookmark Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { addBookmark, getUserBookmarks, removeBookmark, } from "../controller/bookmark.controller.js";
import { addBookmarkValidation, removeBookmarkValidation, } from "../validation/bookmark.validation.js";
const router = express.Router();
router.post("/", authenticateUser, addBookmarkValidation, addBookmark);
router.get("/", authenticateUser, getUserBookmarks);
router.delete("/:questionId", authenticateUser, removeBookmarkValidation, removeBookmark);
export default router;
