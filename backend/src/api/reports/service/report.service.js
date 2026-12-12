import { safeExecute } from "../../../../db/config.js";

/* ==========================================
   1. DASHBOARD OVERVIEW
========================================== */

export const getReportOverviewService = async () => {
  const rows = await safeExecute(
    `
    SELECT

      (SELECT COUNT(*)
       FROM users) AS totalUsers,

      (SELECT COUNT(*)
       FROM questions) AS totalQuestions,

      (SELECT COUNT(*)
       FROM answers) AS totalAnswers,

      (SELECT COUNT(*)
       FROM documents) AS totalDocuments,

      (SELECT COUNT(*)
       FROM documents
       WHERE status = 'ready') AS readyDocuments,

      (SELECT COUNT(*)
       FROM documents
       WHERE status = 'pending') AS pendingDocuments,

      (SELECT COUNT(*)
       FROM documents
       WHERE status = 'failed') AS failedDocuments,

      (SELECT COUNT(*)
       FROM bookmarks) AS totalBookmarks,

      (SELECT COUNT(*)
       FROM notifications) AS totalNotifications,

      (SELECT COUNT(*)
       FROM notifications
       WHERE is_read = 0) AS unreadNotifications,

      (SELECT COUNT(*)
       FROM notifications
       WHERE is_read = 1) AS readNotifications,

      (
        SELECT COUNT(*)
        FROM questions q
        WHERE NOT EXISTS (
          SELECT 1
          FROM answers a
          WHERE a.question_id = q.question_id
        )
      ) AS unansweredQuestions

    `,
    [],
  );

  return rows[0];
};

/* ==========================================
   2. TOP 10 MOST ANSWERED QUESTIONS
========================================== */

export const getTopAnswersService = async () => {
  const rows = await safeExecute(
    `
    SELECT
      q.question_id AS questionId,
      q.question_hash AS questionHash,
      q.title AS questionTitle,

      CONCAT(
        u.first_name,
        ' ',
        u.last_name
      ) AS author,

      COUNT(a.answer_id) AS totalAnswers,

      q.created_at AS createdAt

    FROM questions q

    INNER JOIN users u
      ON u.user_id = q.user_id

    INNER JOIN answers a
      ON a.question_id = q.question_id

    GROUP BY
      q.question_id,
      q.question_hash,
      q.title,
      u.first_name,
      u.last_name,
      q.created_at

    ORDER BY
      totalAnswers DESC,
      q.question_id ASC

    LIMIT 10
    `,
    [],
  );

  return rows;
};

/* ==========================================
   3. UNANSWERED QUESTIONS WITH PAGINATION
========================================== */

export const getLeastVotedAnswersService = async (page = 1) => {
  const limit = 10;

  const requestedPage = Math.max(1, Number(page) || 1);

  // Count all unanswered questions
  const countRows = await safeExecute(
    `
    SELECT COUNT(*) AS total
    FROM questions q

    WHERE NOT EXISTS (
      SELECT 1
      FROM answers a
      WHERE a.question_id = q.question_id
    )
    `,
    [],
  );

  const totalItems = Number(countRows[0].total);
  const totalPages = Math.ceil(totalItems / limit);

  const currentPage =
    totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);

  const offset = (currentPage - 1) * limit;

  // Retrieve unanswered questions for the current page
  const rows = await safeExecute(
    `
    SELECT
      q.question_id AS questionId,
      q.question_hash AS questionHash,
      q.title AS questionTitle,
      q.content,

      CONCAT(
        u.first_name,
        ' ',
        u.last_name
      ) AS author,

      q.created_at AS createdAt

    FROM questions q

    INNER JOIN users u
      ON u.user_id = q.user_id

    WHERE NOT EXISTS (
      SELECT 1
      FROM answers a
      WHERE a.question_id = q.question_id
    )

    ORDER BY
      q.created_at DESC,
      q.question_id DESC

    LIMIT ? OFFSET ?
    `,
    [limit, offset],
  );

  return {
    questions: rows,

    pagination: {
      currentPage,
      pageSize: limit,
      totalItems,
      totalPages,
    },
  };
};

/* ==========================================
   4. USER ANALYTICS
   MONTHLY USER REGISTRATIONS
========================================== */

export const getUserAnalyticsService = async () => {
  const rows = await safeExecute(
    `
    SELECT
      DATE_FORMAT(
        created_at,
        '%Y-%m'
      ) AS month,

      COUNT(*) AS totalUsers

    FROM users

    WHERE created_at >= DATE_SUB(
      CURDATE(),
      INTERVAL 12 MONTH
    )

    GROUP BY month

    ORDER BY month ASC
    `,
    [],
  );

  return rows;
};

/* ==========================================
   5. MONTHLY FORUM ACTIVITY
========================================== */

export const getActivityAnalyticsService = async () => {
  const rows = await safeExecute(
    `
    SELECT
      DATE_FORMAT(
        created_at,
        '%Y-%m'
      ) AS month,

      SUM(questionCount) AS questions,
      SUM(answerCount) AS answers

    FROM (

      /* Questions */
      SELECT
        created_at,
        1 AS questionCount,
        0 AS answerCount

      FROM questions

      UNION ALL

      /* Answers */
      SELECT
        created_at,
        0 AS questionCount,
        1 AS answerCount

      FROM answers

    ) AS activity

    WHERE created_at >= DATE_SUB(
      CURDATE(),
      INTERVAL 12 MONTH
    )

    AND created_at < DATE_ADD(
      CURDATE(),
      INTERVAL 1 DAY
    )

    GROUP BY month

    ORDER BY month ASC
    `,
    [],
  );

  return rows;
};

/* ==========================================
   6. BOOKMARK ANALYTICS
   TOP 10 MOST BOOKMARKED QUESTIONS
========================================== */

export const getCommentAnalyticsService = async () => {
  const rows = await safeExecute(
    `
    SELECT
      q.question_id AS questionId,
      q.question_hash AS questionHash,
      q.title AS questionTitle,

      CONCAT(
        u.first_name,
        ' ',
        u.last_name
      ) AS author,

      COUNT(b.bookmark_id) AS totalBookmarks

    FROM bookmarks b

    INNER JOIN questions q
      ON q.question_id = b.question_id

    INNER JOIN users u
      ON u.user_id = q.user_id

    GROUP BY
      q.question_id,
      q.question_hash,
      q.title,
      u.first_name,
      u.last_name

    ORDER BY
      totalBookmarks DESC,
      q.question_id ASC

    LIMIT 10
    `,
    [],
  );

  return rows;
};
