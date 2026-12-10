
import { safeExecute } from "../../../../db/config.js";
import { BadRequestError, NotFoundError } from "../../../utils/errors/index.js";
import { createNotificationService } from "../../notification/service/notification.service.js";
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
