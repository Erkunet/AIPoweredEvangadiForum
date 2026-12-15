/**
 * Bookmark Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { StatusCodes } from "http-status-codes";
import { addBookmarkService, getUserBookmarksService, removeBookmarkService, } from "../service/bookmark.service.js";
/**
 * Add Bookmark for this module's workflow.
 */
export const addBookmark = async (req, res, next) => {
    try {
        const result = await addBookmarkService({
            userId: req.user.id,
            questionId: Number(req.body.questionId),
        });
        return res.status(StatusCodes.CREATED).json({
            success: true,
            message: result.alreadyBookmarked
                ? "Question is already bookmarked."
                : "Question bookmarked successfully.",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Get User Bookmarks for this module's workflow.
 */
export const getUserBookmarks = async (req, res, next) => {
    try {
        const result = await getUserBookmarksService(req.user.id);
        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Bookmarks retrieved successfully.",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Remove Bookmark for this module's workflow.
 */
export const removeBookmark = async (req, res, next) => {
    try {
        const result = await removeBookmarkService({
            userId: req.user.id,
            questionId: Number(req.params.questionId),
        });
        if (result.affectedRows === 0) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Bookmark not found.",
            });
        }
        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Bookmark removed successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
