/**
 * Answer Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { safeExecute } from "../../../../db/config.js";
import { BadRequestError, ForbiddenError, NotFoundError, } from "../../../utils/errors/index.js";
import { createNotificationService } from "../../notification/service/notification.service.js";
/**
 * Create Answer Service for this module's workflow.
 */
export const createAnswerService = async ({ questionId, content, userId }) => {
    const questionRows = await safeExecute(`SELECT question_id, user_id, question_hash
     FROM questions
     WHERE question_id = ?
     LIMIT 1`, [questionId]);
    if (questionRows.length === 0) {
        throw new NotFoundError("Question not found.");
    }
    const question = questionRows[0];
    if (Number(question.user_id) === Number(userId)) {
        throw new BadRequestError("You cannot answer your own question.");
    }
    const insertResult = await safeExecute(`INSERT INTO answers (question_id, user_id, content)
     VALUES (?, ?, ?)`, [questionId, userId, content]);
    const answerRows = await safeExecute(`SELECT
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
     LIMIT 1`, [insertResult.insertId]);
    const row = answerRows[0];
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
    }
    catch (error) {
        console.error("Failed to create notification:", error.message);
    }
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
/**
 * Update Answer Service for this module's workflow.
 */
export const updateAnswerService = async ({ answerId, content, userId }) => {
    const answerRows = await safeExecute(`SELECT answer_id, user_id
     FROM answers
     WHERE answer_id = ?
     LIMIT 1`, [answerId]);
    if (answerRows.length === 0) {
        throw new NotFoundError("Answer not found.");
    }
    const answer = answerRows[0];
    if (Number(answer.user_id) !== Number(userId)) {
        throw new ForbiddenError("You are not allowed to edit this answer.");
    }
    const updateResult = await safeExecute(`UPDATE answers
     SET content = ?
     WHERE answer_id = ? AND user_id = ?`, [content, answer.answer_id, userId]);
    if (updateResult.affectedRows === 0) {
        throw new NotFoundError("Answer not found.");
    }
    const updatedRows = await safeExecute(`SELECT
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
     LIMIT 1`, [answer.answer_id]);
    if (updatedRows.length === 0) {
        throw new NotFoundError("Answer not found.");
    }
    const row = updatedRows[0];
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
/**
 * Delete Answer Service for this module's workflow.
 */
export const deleteAnswerService = async ({ answerId, userId }) => {
    const answerRows = await safeExecute(`SELECT answer_id, question_id, user_id
     FROM answers
     WHERE answer_id = ?
     LIMIT 1`, [answerId]);
    if (answerRows.length === 0) {
        throw new NotFoundError("Answer not found.");
    }
    const answer = answerRows[0];
    if (Number(answer.user_id) !== Number(userId)) {
        throw new ForbiddenError("You are not allowed to delete this answer.");
    }
    const deleteResult = await safeExecute(`DELETE FROM answers
     WHERE answer_id = ? AND user_id = ?`, [answer.answer_id, userId]);
    if (deleteResult.affectedRows === 0) {
        throw new NotFoundError("Answer not found.");
    }
    return {
        id: answer.answer_id,
        questionId: answer.question_id,
    };
};
