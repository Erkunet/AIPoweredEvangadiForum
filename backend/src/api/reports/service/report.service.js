/**
 * Report Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { safeExecute } from "../../../../db/config.js";
const UNANSWERED_PAGE_SIZE = 10;
/**
 * Get Report Overview Service for this module's workflow.
 */
export const getReportOverviewService = async () => {
    const rows = await safeExecute(`
      SELECT
        (SELECT COUNT(*) FROM users) AS totalUsers,
        (SELECT COUNT(*) FROM users WHERE role = 'admin') AS totalAdmins,
        (SELECT COUNT(*) FROM questions) AS totalQuestions,
        (SELECT COUNT(*) FROM answers) AS totalAnswers,
        (SELECT COUNT(*) FROM documents) AS totalDocuments,
        (SELECT COUNT(*) FROM documents WHERE status = 'ready') AS readyDocuments,
        (SELECT COUNT(*) FROM documents WHERE status = 'pending') AS pendingDocuments,
        (SELECT COUNT(*) FROM documents WHERE status = 'failed') AS failedDocuments,
        (SELECT COUNT(*) FROM bookmarks) AS totalBookmarks,
        (SELECT COUNT(*) FROM notifications) AS totalNotifications,
        (SELECT COUNT(*) FROM notifications WHERE is_read = 0) AS unreadNotifications,
        (SELECT COUNT(*) FROM notifications WHERE is_read = 1) AS readNotifications,
        (
          SELECT COUNT(*)
          FROM questions q
          WHERE NOT EXISTS (
            SELECT 1 FROM answers a WHERE a.question_id = q.question_id
          )
        ) AS unansweredQuestions
    `, []);
    return rows[0] ?? {};
};
/**
 * Get Top Answers Service for this module's workflow.
 */
export const getTopAnswersService = async () => safeExecute(`
      SELECT
        q.question_id AS questionId,
        q.question_hash AS questionHash,
        q.title AS questionTitle,
        CONCAT(u.first_name, ' ', u.last_name) AS author,
        COUNT(a.answer_id) AS totalAnswers,
        q.created_at AS createdAt
      FROM questions q
      INNER JOIN users u ON u.user_id = q.user_id
      INNER JOIN answers a ON a.question_id = q.question_id
      GROUP BY q.question_id, q.question_hash, q.title,
               u.first_name, u.last_name, q.created_at
      ORDER BY totalAnswers DESC, q.created_at DESC
      LIMIT 10
    `, []);
/**
 * Get Unanswered Questions Service for this module's workflow.
 */
export const getUnansweredQuestionsService = async (page = 1) => {
    const requestedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const countRows = await safeExecute(`
      SELECT COUNT(*) AS total
      FROM questions q
      WHERE NOT EXISTS (
        SELECT 1 FROM answers a WHERE a.question_id = q.question_id
      )
    `, []);
    const totalItems = Number(countRows[0]?.total ?? 0);
    const totalPages = Math.ceil(totalItems / UNANSWERED_PAGE_SIZE);
    const currentPage = totalPages ? Math.min(requestedPage, totalPages) : 1;
    const offset = (currentPage - 1) * UNANSWERED_PAGE_SIZE;
    const questions = await safeExecute(`
      SELECT
        q.question_id AS questionId,
        q.question_hash AS questionHash,
        q.title AS questionTitle,
        q.content,
        CONCAT(u.first_name, ' ', u.last_name) AS author,
        q.created_at AS createdAt
      FROM questions q
      INNER JOIN users u ON u.user_id = q.user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM answers a WHERE a.question_id = q.question_id
      )
      ORDER BY q.created_at DESC, q.question_id DESC
      LIMIT ? OFFSET ?
    `, [UNANSWERED_PAGE_SIZE, offset]);
    return {
        questions,
        pagination: {
            currentPage,
            pageSize: UNANSWERED_PAGE_SIZE,
            totalItems,
            totalPages,
            hasPreviousPage: currentPage > 1,
            hasNextPage: currentPage < totalPages,
        },
    };
};
/**
 * Get User Analytics Service for this module's workflow.
 */
export const getUserAnalyticsService = async () => safeExecute(`
      SELECT
        DATE_FORMAT(created_at, '%Y-%m') AS month,
        COUNT(*) AS totalUsers
      FROM users
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
        AND created_at < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month ASC
    `, []);
/**
 * Get Activity Analytics Service for this module's workflow.
 */
export const getActivityAnalyticsService = async () => safeExecute(`
      SELECT
        DATE_FORMAT(activity.created_at, '%Y-%m') AS month,
        SUM(activity.questionCount) AS questions,
        SUM(activity.answerCount) AS answers
      FROM (
        SELECT created_at, 1 AS questionCount, 0 AS answerCount
        FROM questions
        UNION ALL
        SELECT created_at, 0 AS questionCount, 1 AS answerCount
        FROM answers
      ) AS activity
      WHERE activity.created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
        AND activity.created_at < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
      GROUP BY DATE_FORMAT(activity.created_at, '%Y-%m')
      ORDER BY month ASC
    `, []);
/**
 * Get Top Bookmarked Questions Service for this module's workflow.
 */
export const getTopBookmarkedQuestionsService = async () => safeExecute(`
      SELECT
        q.question_id AS questionId,
        q.question_hash AS questionHash,
        q.title AS questionTitle,
        CONCAT(u.first_name, ' ', u.last_name) AS author,
        COUNT(b.bookmark_id) AS totalBookmarks,
        q.created_at AS createdAt
      FROM bookmarks b
      INNER JOIN questions q ON q.question_id = b.question_id
      INNER JOIN users u ON u.user_id = q.user_id
      GROUP BY q.question_id, q.question_hash, q.title,
               u.first_name, u.last_name, q.created_at
      ORDER BY totalBookmarks DESC, q.created_at DESC
      LIMIT 10
    `, []);
