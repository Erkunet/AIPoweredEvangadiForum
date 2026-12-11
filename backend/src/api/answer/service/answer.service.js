
import { safeExecute } from "../../../../db/config.js";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../../../utils/errors/index.js";
import { createNotificationService } from "../../notification/service/notification.service.js";

//BIRHAN
export const createAnswerService = async ({ questionId, content, userId }) => {
  // 1. Check whether the question exists and get its owner
  const questionRows = await safeExecute(
    `SELECT question_id, user_id, question_hash
     FROM questions
     WHERE question_id = ?
     LIMIT 1`,
    [questionId],
  );

  // 2. If the question does not exist, return 404
  if (questionRows.length === 0) {
    throw new NotFoundError("Question not found.");
  }

  const question = questionRows[0];

  // 3. Prevent users from answering their own questions
  if (Number(question.user_id) === Number(userId)) {
    throw new BadRequestError("You cannot answer your own question.");
  }

  // 4. Insert the new answer
  const insertResult = await safeExecute(
    `INSERT INTO answers (question_id, user_id, content)
     VALUES (?, ?, ?)`,
    [questionId, userId, content],
  );

  // 5. Get the newly created answer with author information
  const answerRows = await safeExecute(
    `SELECT
        a.answer_id AS id,
        a.question_id AS questionId,
        a.content,
        a.created_at AS createdAt,
        a.updated_at AS updatedAt,
        u.user_id AS authorId,
        u.first_name AS firstName,
        u.last_name AS lastName
     FROM answers a
     INNER JOIN users u
        ON a.user_id = u.user_id
     WHERE a.answer_id = ?
     LIMIT 1`,
    [insertResult.insertId],
  );

  const row = answerRows[0];

  // 6. Create notification for the question owner
  try {
    await createNotificationService({
      userId: question.user_id,
      actorId: userId,
      type: "new_answer",
      title: "New Answer",
      message: `${row.firstName} ${row.lastName} answered your question.`,
      questionHash: question.question_hash,
      answerId: insertResult.insertId,
    });
  } catch (error) {
    console.error("Failed to create notification:", error.message);
  }

  // 7. Return the formatted answer
  return {
    id: row.id,
    questionId: row.questionId,
    content: row.content,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: {
      id: row.authorId,
      firstName: row.firstName,
      lastName: row.lastName,
    },
  };
};

// Update (edit) an answer. Only the author of the answer may edit it.-KALEB
export const updateAnswerService = async ({ answerId, content, userId }) => {
  // 1. Find the answer
  const answerRows = await safeExecute(
    `SELECT answer_id, user_id
     FROM answers
     WHERE answer_id = ?
     LIMIT 1`,
    [answerId],
  );

  // 2. If the answer does not exist, return 404
  if (answerRows.length === 0) {
    throw new NotFoundError("Answer not found.");
  }

  const answer = answerRows[0];

  // 3. Only the author can edit their own answer
  if (Number(answer.user_id) !== Number(userId)) {
    throw new ForbiddenError("You are not allowed to edit this answer.");
  }

  // 4. Update the content (the ownership check is repeated in the WHERE
  //    clause as a second line of defence). MySQL refreshes `updated_at`
  //    automatically when the content actually changes.
  const updateResult = await safeExecute(
    `UPDATE answers
     SET content = ?
     WHERE answer_id = ? AND user_id = ?`,
    [content, answer.answer_id, userId],
  );

  // The answer may have been deleted between the SELECT and the UPDATE
  if (updateResult.affectedRows === 0) {
    throw new NotFoundError("Answer not found.");
  }

  // 5. Get the updated answer with author information
  const updatedRows = await safeExecute(
    `SELECT
        a.answer_id AS id,
        a.question_id AS questionId,
        a.content,
        a.created_at AS createdAt,
        a.updated_at AS updatedAt,
        u.user_id AS authorId,
        u.first_name AS firstName,
        u.last_name AS lastName
     FROM answers a
     INNER JOIN users u
        ON a.user_id = u.user_id
     WHERE a.answer_id = ?
     LIMIT 1`,
    [answer.answer_id],
  );

  if (updatedRows.length === 0) {
    throw new NotFoundError("Answer not found.");
  }

  const row = updatedRows[0];

  // 6. Return the formatted answer (same shape as createAnswerService)
  return {
    id: row.id,
    questionId: row.questionId,
    content: row.content,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: {
      id: row.authorId,
      firstName: row.firstName,
      lastName: row.lastName,
    },
  };
};

// Delete an answer. Only the author of the answer may delete it.-KALEB
export const deleteAnswerService = async ({ answerId, userId }) => {
  // 1. Find the answer
  const answerRows = await safeExecute(
    `SELECT answer_id, question_id, user_id
     FROM answers
     WHERE answer_id = ?
     LIMIT 1`,
    [answerId],
  );

  // 2. If the answer does not exist, return 404
  if (answerRows.length === 0) {
    throw new NotFoundError("Answer not found.");
  }

  const answer = answerRows[0];

  // 3. Only the author can delete their own answer
  if (Number(answer.user_id) !== Number(userId)) {
    throw new ForbiddenError("You are not allowed to delete this answer.");
  }

  // 4. Delete the answer (ownership repeated in the WHERE clause).
  //    Notifications that point to this answer keep existing: their
  //    answer_id is set to NULL by the ON DELETE SET NULL foreign key.
  const deleteResult = await safeExecute(
    `DELETE FROM answers
     WHERE answer_id = ? AND user_id = ?`,
    [answer.answer_id, userId],
  );

  if (deleteResult.affectedRows === 0) {
    throw new NotFoundError("Answer not found.");
  }

  // 5. Return deletion information
  return {
    id: answer.answer_id,
    questionId: answer.question_id,
  };
};