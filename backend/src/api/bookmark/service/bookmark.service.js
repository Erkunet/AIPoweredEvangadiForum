/**
 * Bookmark Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { safeExecute } from "../../../../db/config.js";
/**
 * Add Bookmark Service for this module's workflow.
 */
export const addBookmarkService = async ({ userId, questionId }) => {
    const sql = `
    INSERT IGNORE INTO bookmarks (user_id, question_id)
    VALUES (?, ?)
  `;
    const result = await safeExecute(sql, [userId, questionId]);
    return {
        bookmarkId: result.insertId,
        alreadyBookmarked: result.affectedRows === 0,
    };
};
/**
 * Get User Bookmarks Service for this module's workflow.
 */
export const getUserBookmarksService = async (userId) => {
    const sql = `
    SELECT
      b.bookmark_id,
      b.created_at AS bookmarked_at,
      q.question_id,
      q.question_hash,
      q.title,
      q.content,
      q.created_at AS question_created_at,
      u.first_name,
      u.last_name
    FROM bookmarks b
    JOIN questions q
      ON b.question_id = q.question_id
    JOIN users u
      ON q.user_id = u.user_id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `;
    const result = await safeExecute(sql, [userId]);
    return result;
};
/**
 * Remove Bookmark Service for this module's workflow.
 */
export const removeBookmarkService = async ({ userId, questionId }) => {
    const sql = `
    DELETE FROM bookmarks
    WHERE user_id = ? AND question_id = ?
  `;
    const result = await safeExecute(sql, [userId, questionId]);
    return {
        affectedRows: result.affectedRows,
    };
};
