import { StatusCodes } from "http-status-codes";
import { generateQuestionDraftCoachService } from "../service/geminiText.service.js";
import {
  createQuestionService,
  getMyQuestionsService,
  searchQuestionsSemanticService,
} from "../service/question.service.js";


import {
  generateQuestionDraftCoachService,
  assessAnswerAgainstQuestionService,
} from "../service/geminiText.service.js";
import { createQuestionWithVectorService } from "../service/question.service.js";
import { getQuestionsService } from "../service/question.service.js";
import { searchQuestionsSemanticService } from "../service/question.service.js";
import { getSimilarQuestionsService } from "../service/question.service.js";
import { getSingleQuestionService } from "../service/question.service.js";
//T-09 creat question

export const createQuestionController = async (req, res, next) => {
  try {
    // Extract title and content from the request body
    const { title, content } = req.body;

    // Get the logged-in user's ID
    const userId = req.user.id;

    // Call the service to create the question
    const question = await createQuestionWithVectorService({
      title,
      content,
      userId,
    });

    // Send the successful response
    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Question posted successfully.",
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

// T-10: Get Questions Controller
export const getQuestionsController = async (req, res, next) => {
  try {
    const { search, mine } = req.query;
    const userId = req.user.id;

    const result = await getQuestionsService({
      search,
      mine: mine === "true",
      userId,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Questions fetched successfully.",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

// ====================================================
// T-11: SEMANTIC SEARCH QUESTIONS CONTROLLER
// ====================================================
export const searchQuestionsSemanticController = async (req, res, next) => {
  try {
    const { query, k, threshold } = req.query;

    const result = await searchQuestionsSemanticService({
      query,
      k: k !== undefined ? Number(k) : undefined,
      threshold: threshold !== undefined ? Number(threshold) : undefined,
    });

    return res.status(200).json({
      success: true,
      message: "Semantic search completed successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};


// T-17 question draft controller 

export const generateQuestionDraftCoachController = async (req, res, next) => {
  try {
    // 1. Extract title and content from the request
    const { title, content } = req.body;

    // 2. Call the Gemini service
    const result = await generateQuestionDraftCoachService({
      title,
      content,
    });

    // 3. Return the response
    res.status(StatusCodes.OK).json({
      success: true,
      message: "Draft suggestions generated",
      data: {
        tips: [result.feedback, ...result.suggestions],
      },
    });
  } catch (error) {
    next(error);
  }
};

// T-11: Semantic Search Questions Controller
export const searchQuestionsSemanticController = async (req, res, next) => {
  try {
    const { query, k, threshold } = req.query;

    const result = await searchQuestionsSemanticService({
      query,
      k: k === undefined ? 5 : Number(k),
      threshold:
        threshold === undefined
          ? Number(process.env.RECOMMEND_THRESHOLD || 0.75)
          : Number(threshold),
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Semantic search completed successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

// T-11: Find Similar Questions Controller
export const getSimilarQuestionsController = async (req, res, next) => {
  try {
    const { questionHash } = req.params;
    const { k, threshold } = req.query;

    const result = await getSimilarQuestionsService({
      questionHash,
      k: k === undefined ? 5 : Number(k),
      threshold:
        threshold === undefined
          ? Number(process.env.RECOMMEND_THRESHOLD || 0.75)
          : Number(threshold),
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Similar questions fetched successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

// T-10: get single Question Controller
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
  } catch (error) {
    next(error);
  }
};

//T-18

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
  } catch (error) {
    next(error);
  }
};
