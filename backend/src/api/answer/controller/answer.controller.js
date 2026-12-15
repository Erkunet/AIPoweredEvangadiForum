/**
 * Answer Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { StatusCodes } from "http-status-codes";
import { createAnswerService, updateAnswerService, deleteAnswerService, } from "../service/answer.service.js";
/**
 * Create Answer Controller for this module's workflow.
 */
export const createAnswerController = async (req, res, next) => {
    try {
        const { questionId, content } = req.body;
        const userId = req.user.id;
        const result = await createAnswerService({
            questionId,
            content,
            userId,
        });
        res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Answer posted successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Update Answer Controller for this module's workflow.
 */
export const updateAnswerController = async (req, res, next) => {
    try {
        const { answerId } = req.params;
        const { content } = req.body;
        const userId = req.user.id;
        const result = await updateAnswerService({
            answerId: Number(answerId),
            content,
            userId,
        });
        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Answer updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Delete Answer Controller for this module's workflow.
 */
export const deleteAnswerController = async (req, res, next) => {
    try {
        const { answerId } = req.params;
        const userId = req.user.id;
        const result = await deleteAnswerService({
            answerId: Number(answerId),
            userId,
        });
        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Answer deleted successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
