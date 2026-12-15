/**
 * Question Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { StatusCodes } from "http-status-codes";
import { generateQuestionDraftCoachService, assessAnswerAgainstQuestionService, } from "../service/geminiText.service.js";
import { createQuestionWithVectorService } from "../service/question.service.js";
import { getQuestionsService } from "../service/question.service.js";
import { searchQuestionsSemanticService } from "../service/question.service.js";
import { getSimilarQuestionsService } from "../service/question.service.js";
import { getSingleQuestionService } from "../service/question.service.js";
import { updateQuestionService } from "../service/question.service.js";
import { deleteQuestionService } from "../service/question.service.js";
/**
 * Create Question Controller for this module's workflow.
 */
export const createQuestionController = async (req, res, next) => {
    try {
        const { title, content } = req.body;
        const userId = req.user.id;
        const question = await createQuestionWithVectorService({
            title,
            content,
            userId,
        });
        res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Question posted successfully.",
            data: question,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Get Questions Controller for this module's workflow.
 */
export const getQuestionsController = async (req, res, next) => {
    try {
        const { search, mine, page = 1, limit = 10, } = req.query;
        const userId = req.user.id;
        const result = await getQuestionsService({
            search,
            mine: mine === "true",
            userId,
            page: Number(page),
            limit: Number(limit),
        });
        res.status(StatusCodes.OK).json({
            success: true,
            message: "Questions fetched successfully.",
            data: result.data,
            meta: result.meta,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Generate Question Draft Coach Controller for this module's workflow.
 */
export const generateQuestionDraftCoachController = async (req, res, next) => {
    try {
        const { title, content } = req.body;
        const result = await generateQuestionDraftCoachService({
            title,
            content,
        });
        res.status(StatusCodes.OK).json({
            success: true,
            message: "Draft suggestions generated",
            data: {
                tips: [result.feedback, ...result.suggestions],
            },
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Search Questions Semantic Controller for this module's workflow.
 */
export const searchQuestionsSemanticController = async (req, res, next) => {
    try {
        const { query, k, threshold } = req.query;
        const result = await searchQuestionsSemanticService({
            query,
            k: k === undefined ? 5 : Number(k),
            threshold: threshold === undefined
                ? Number(process.env.RECOMMEND_THRESHOLD || 0.75)
                : Number(threshold),
        });
        res.status(StatusCodes.OK).json({
            success: true,
            message: "Semantic search completed successfully",
            data: result.data,
            meta: result.meta,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Get Similar Questions Controller for this module's workflow.
 */
export const getSimilarQuestionsController = async (req, res, next) => {
    try {
        const { questionHash } = req.params;
        const { k, threshold } = req.query;
        const result = await getSimilarQuestionsService({
            questionHash,
            k: k === undefined ? 5 : Number(k),
            threshold: threshold === undefined
                ? Number(process.env.RECOMMEND_THRESHOLD || 0.75)
                : Number(threshold),
        });
        res.status(StatusCodes.OK).json({
            success: true,
            message: "Similar questions fetched successfully",
            data: result.data,
            meta: result.meta,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Get Single Question Controller for this module's workflow.
 */
export const getSingleQuestionController = async (req, res, next) => {
    try {
        const { questionHash } = req.params;
        const result = await getSingleQuestionService(questionHash);
        res.status(StatusCodes.OK).json({
            success: true,
            message: "Question fetched successfully",
            question: result.question,
            answers: result.answers,
            answersMeta: result.answersMeta,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Assess Answer Against Question Controller for this module's workflow.
 */
export const assessAnswerAgainstQuestionController = async (req, res, next) => {
    try {
        const { questionHash } = req.params;
        const { answerText } = req.body;
        const result = await assessAnswerAgainstQuestionService({
            questionHash,
            answerText,
        });
        res.status(StatusCodes.OK).json({
            success: true,
            message: "Answer fit assessed",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Update Question Controller for this module's workflow.
 */
export const updateQuestionController = async (req, res, next) => {
    try {
        const { questionHash } = req.params;
        const { title, content } = req.body;
        const userId = req.user.id;
        const result = await updateQuestionService({
            questionHash,
            title,
            content,
            userId,
        });
        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Question updated successfully.",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
/**
 * Delete Question Controller for this module's workflow.
 */
export const deleteQuestionController = async (req, res, next) => {
    try {
        const { questionHash } = req.params;
        const userId = req.user.id;
        const role = req.user.role;
        const result = await deleteQuestionService({
            questionHash,
            userId,
            role,
        });
        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Question deleted successfully.",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
