
import { randomBytes } from 'node:crypto';
import { safeExecute } from '../../../../db/config.js';
import { safeExecute } from '../../../../db/config.js';

export const createQuestionService = async ({
  userId,
  title,
  content,
}) => {
  const questionHash = randomBytes(8).toString('hex');

  const sql = `
    INSERT INTO questions
      (question_hash, user_id, title, content)
    VALUES (?, ?, ?, ?)
  `;

  const result = await safeExecute(sql, [
    questionHash,
    userId,
    title,
    content,
  ]);

  return {
    questionId: result.insertId,
    questionHash,
    userId,
    title,
    content,
  };
};


// T-10: Get Questions Service
export const getQuestionsService = async ({ search, mine, userId }) => {
  let sql = `
    SELECT
      q.question_id AS id,
      q.question_hash AS questionHash,
      q.title,
      q.content,
      q.created_at AS createdAt,
      q.updated_at AS updatedAt,
      u.user_id AS authorId,
      u.first_name AS firstName,
      u.last_name AS lastName,
      COUNT(a.answer_id) AS answerCount
    FROM questions q
    INNER JOIN users u
      ON q.user_id = u.user_id
    LEFT JOIN answers a
      ON q.question_id = a.question_id
  `;

  const conditions = [];
  const params = [];

  // Search by question title or content
  if (search) {
    conditions.push("(q.title LIKE ? OR q.content LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  // Filter questions belonging to the logged-in user
  if (mine) {
    conditions.push("q.user_id = ?");
    params.push(userId);
  }

  // Combine filters using AND
  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(" AND ")}`;
  }

  sql += `
    GROUP BY
      q.question_id,
      q.question_hash,
      q.title,
      q.content,
      q.created_at,
      q.updated_at,
      u.user_id,
      u.first_name,
      u.last_name
    ORDER BY q.created_at DESC
    LIMIT 100
  `;

  const rows = await safeExecute(sql, params);

  const data = rows.map((row) => ({
    id: row.id,
    questionHash: row.questionHash,
    title: row.title,
    content: row.content,
    answerCount: Number(row.answerCount),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: {
      id: row.authorId,
      firstName: row.firstName,
      lastName: row.lastName,
    },
  }));

  return {
    data,
    meta: {
      limit: 100,
      total: data.length,
      sortBy: "newest",
      sortOrder: "desc",
    },
  };
};


//T-10 get single question service
export const getSingleQuestionService = async (questionHash) => {
  // 1. Fetch the question and its author
  const questionRows = await safeExecute(
    `SELECT
        q.question_id AS id,
        q.question_hash AS questionHash,
        q.title,
        q.content,
        q.created_at AS createdAt,
        q.updated_at AS updatedAt,
        u.user_id AS authorId,
        u.first_name AS firstName,
        u.last_name AS lastName,
        (
          SELECT COUNT(*)
          FROM answers a
          WHERE a.question_id = q.question_id
        ) AS answerCount
     FROM questions q
     INNER JOIN users u
        ON q.user_id = u.user_id
     WHERE q.question_hash = ?
     LIMIT 1`,
    [questionHash],
  );

  // 2. Check whether the question exists
  if (questionRows.length === 0) {
    throw new NotFoundError("Question not found.");
  }

  const row = questionRows[0];

  // 3. Fetch all answers belonging to this question
  const answerRows = await safeExecute(
    `SELECT
        a.answer_id AS id,
        a.content,
        a.created_at AS createdAt,
        a.updated_at AS updatedAt,
        u.user_id AS authorId,
        u.first_name AS firstName,
        u.last_name AS lastName
     FROM answers a
     INNER JOIN users u
        ON a.user_id = u.user_id
     WHERE a.question_id = ?
     ORDER BY a.created_at ASC
     LIMIT 100`,
    [row.id],
  );

  // 4. Organize the question details
  const question = {
    id: row.id,
    questionHash: row.questionHash,
    title: row.title,
    content: row.content,
    answerCount: Number(row.answerCount),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: {
      id: row.authorId,
      firstName: row.firstName,
      lastName: row.lastName,
    },
  };

  // 5. Organize the answers
  const answers = answerRows.map((answer) => ({
    id: answer.id,
    content: answer.content,
    createdAt: answer.createdAt,
    updatedAt: answer.updatedAt,
    author: {
      id: answer.authorId,
      firstName: answer.firstName,
      lastName: answer.lastName,
    },
  }));

  // 6. Return the result
  return {
    question,
    answers,
    answersMeta: {
      limit: 100,
      total: question.answerCount,
    },
  };
};
