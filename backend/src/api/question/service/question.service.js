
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


export const getMyQuestionsService = async (userId) => {
  const sql = `
    SELECT
      q.question_id AS questionId,
      q.question_hash AS questionHash,
      q.user_id AS userId,
      q.title,
      q.content,
      q.created_at AS createdAt,
      q.updated_at AS updatedAt,

      (
        SELECT COUNT(*)
        FROM answers a
        WHERE a.question_id = q.question_id
          AND a.is_deleted = 0
          AND a.moderation_status = 'visible'
      ) AS answerCount

    FROM questions q

    WHERE q.user_id = ?

    ORDER BY
      q.created_at DESC,
      q.question_id DESC
  `;

  const questions = await safeExecute(sql, [userId]);

  return questions;
};