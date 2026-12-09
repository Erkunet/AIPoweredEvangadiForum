import { safeExecute } from '../../../../db/config.js';

/* ==========================================
   1. DASHBOARD OVERVIEW
========================================== */

export const getReportOverviewService = async () => {

  const rows = await safeExecute(
    `
    SELECT

      (SELECT COUNT(*) FROM users)
        AS totalUsers,

      (SELECT COUNT(*) FROM users
       WHERE status = 'active')
        AS activeUsers,

      (SELECT COUNT(*) FROM users
       WHERE status = 'pending')
        AS pendingUsers,

      (SELECT COUNT(*) FROM users
       WHERE status = 'suspended')
        AS suspendedUsers,

      (SELECT COUNT(*) FROM users
       WHERE role = 'admin')
        AS totalAdmins,

      (SELECT COUNT(*) FROM users
       WHERE role = 'instructor')
        AS totalInstructors,

      (SELECT COUNT(*) FROM users
       WHERE role = 'student')
        AS totalStudents,

      (
        SELECT COUNT(*)
        FROM questions
        WHERE is_deleted = 0
      ) AS totalQuestions,

      (
        SELECT COUNT(*)
        FROM answers a

        JOIN questions q
          ON q.question_id = a.question_id

        WHERE q.is_deleted = 0
      ) AS totalAnswers,

      (
        SELECT COUNT(*)
        FROM answers a

        JOIN questions q
          ON q.question_id = a.question_id

        WHERE q.is_deleted = 0
          AND a.is_deleted = 0
          AND a.moderation_status = 'visible'
      ) AS visibleAnswers,

      (
        SELECT COUNT(*)
        FROM answer_comments c

        JOIN answers a
          ON a.answer_id = c.answer_id

        JOIN questions q
          ON q.question_id = a.question_id

        WHERE q.is_deleted = 0
      ) AS totalComments,

      (
        SELECT COUNT(*)
        FROM answer_votes v

        JOIN answers a
          ON a.answer_id = v.answer_id

        JOIN questions q
          ON q.question_id = a.question_id

        WHERE q.is_deleted = 0
          AND v.vote_value = 1
      ) AS totalUpvotes,

      (SELECT COUNT(*) FROM documents)
        AS totalDocuments,

      (SELECT COUNT(*) FROM documents
       WHERE status = 'ready')
        AS readyDocuments,

      (
        SELECT COUNT(*)
        FROM answer_reports r

        JOIN answers a
          ON a.answer_id = r.answer_id

        JOIN questions q
          ON q.question_id = a.question_id

        WHERE q.is_deleted = 0
          AND r.status = 'pending'
      ) AS pendingReports,

      (
        SELECT COUNT(*)
        FROM questions q

        WHERE q.is_deleted = 0

          AND NOT EXISTS (
            SELECT 1
            FROM answers a
            WHERE a.question_id = q.question_id
          )

      ) AS unansweredQuestions
    `,
    []
  );

  return rows[0];

};


/* ==========================================
   2. TOP 10 MOST-VOTED ANSWERS
========================================== */

export const getTopAnswersService = async () => {

  const rows = await safeExecute(
    `
    SELECT
      a.answer_id AS answerId,
      a.question_id AS questionId,
      a.content,
      a.created_at AS createdAt,

      q.title AS questionTitle,
      q.question_hash AS questionHash,

      CONCAT(
        u.first_name,
        ' ',
        u.last_name
      ) AS author,

      COUNT(
        CASE
          WHEN v.vote_value = 1 THEN 1
        END
      ) AS upvotes

    FROM answers a

    INNER JOIN users u
      ON u.user_id = a.user_id

    INNER JOIN questions q
      ON q.question_id = a.question_id
      AND q.is_deleted = 0

    LEFT JOIN answer_votes v
      ON v.answer_id = a.answer_id

    GROUP BY
      a.answer_id,
      a.question_id,
      a.content,
      a.created_at,
      q.title,
      q.question_hash,
      u.first_name,
      u.last_name

    ORDER BY
      upvotes DESC,
      a.answer_id ASC

    LIMIT 10
    `,
    []
  );

  return rows;

};


/* ==========================================
   3. BOTTOM 10 LEAST-VOTED ANSWERS
========================================== */

export const getLeastVotedAnswersService = async () => {

  const rows = await safeExecute(
    `
    SELECT
      a.answer_id AS answerId,
      a.question_id AS questionId,
      a.content,
      a.created_at AS createdAt,

      q.title AS questionTitle,
      q.question_hash AS questionHash,

      CONCAT(
        u.first_name,
        ' ',
        u.last_name
      ) AS author,

      COUNT(
        CASE
          WHEN v.vote_value = 1 THEN 1
        END
      ) AS upvotes

    FROM answers a

    INNER JOIN users u
      ON u.user_id = a.user_id

    INNER JOIN questions q
      ON q.question_id = a.question_id
      AND q.is_deleted = 0

    LEFT JOIN answer_votes v
      ON v.answer_id = a.answer_id

    GROUP BY
      a.answer_id,
      a.question_id,
      a.content,
      a.created_at,
      q.title,
      q.question_hash,
      u.first_name,
      u.last_name

    ORDER BY
      upvotes ASC,
      a.answer_id ASC

    LIMIT 10
    `,
    []
  );

  return rows;

};


/* ==========================================
   4. USER ANALYTICS
========================================== */

export const getUserAnalyticsService = async () => {

  const rows = await safeExecute(
    `
    SELECT
      role,
      COUNT(*) AS total

    FROM users

    GROUP BY role

    ORDER BY role
    `,
    []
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
      SUM(answerCount) AS answers,
      SUM(commentCount) AS comments

    FROM (

      SELECT
        created_at,
        1 AS questionCount,
        0 AS answerCount,
        0 AS commentCount

      FROM questions

      WHERE is_deleted = 0

      UNION ALL

      SELECT
        created_at,
        0 AS questionCount,
        1 AS answerCount,
        0 AS commentCount

      FROM answers a

      WHERE EXISTS (
        SELECT 1
        FROM questions q

        WHERE q.question_id = a.question_id
          AND q.is_deleted = 0
      )

      UNION ALL

      SELECT
        created_at,
        0 AS questionCount,
        0 AS answerCount,
        1 AS commentCount

      FROM answer_comments c

      WHERE EXISTS (

        SELECT 1
        FROM answers a

        JOIN questions q
          ON q.question_id = a.question_id

        WHERE a.answer_id = c.answer_id
          AND q.is_deleted = 0

      )

    ) AS activity

    WHERE created_at >= DATE_SUB(
      CURDATE(),
      INTERVAL 12 MONTH
    )

    GROUP BY month

    ORDER BY month ASC
    `,
    []
  );

  return rows;

};


/* ==========================================
   6. COMMENT ANALYTICS
   TOP 10 MOST COMMENTED QUESTIONS
========================================== */

export const getCommentAnalyticsService = async () => {

  const rows = await safeExecute(
    `
    SELECT
      q.question_id AS questionId,
      q.question_hash AS questionHash,
      q.title AS questionTitle,

      COUNT(c.comment_id) AS totalComments

    FROM questions q

    INNER JOIN answers a
      ON a.question_id = q.question_id

    INNER JOIN answer_comments c
      ON c.answer_id = a.answer_id

    WHERE q.is_deleted = 0

    GROUP BY
      q.question_id,
      q.question_hash,
      q.title

    ORDER BY
      totalComments DESC,
      q.question_id ASC

    LIMIT 10
    `,
    []
  );

  return rows;

};