import { StatusCodes } from "http-status-codes";
import {
  generateQuestionDraftCoachService,
  assessAnswerAgainstQuestionService,
} from "../service/geminiText.service.js";
import { createQuestionWithVectorService } from "../service/question.service.js";
import { getQuestionsService } from "../service/question.service.js";
import { searchQuestionsSemanticService } from "../service/question.service.js";
import { getSimilarQuestionsService } from "../service/question.service.js";
import { getSingleQuestionService } from "../service/question.service.js";
import { updateQuestionService } from "../service/question.service.js";
import { deleteQuestionService } from "../service/question.service.js";
//T-09 creat question // ERKU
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

// T-10: LIST Questions Controller  // YOHANNES
export const getQuestionsController = async (req, res, next) => {
  try {
    const { search, mine, page = 1,
      limit = 10, } = req.query;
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
  } catch (error) {
    next(error);
  }
};                 

// T-17 AI DRAFT CONTROLLER  //HABIBA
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

// T-11: Semantic Search Questions Controller  // NIGUSU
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

// T-11: Find Similar Questions Controller  //NIGUSU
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

// T-10: get single Question Controller  //BERHANU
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

//T-18 AI ANSWER FIT  EVALUATION  // KALEB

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

// T-25: Update Question Controller   //ADDITIONAL FEATURES BY ERKU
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
  } catch (error) {
    next(error);
  }
};

// T-26: Delete Question Controller   //ADDITIONAL FEATURES BY ERKU
export const deleteQuestionController = async (req, res, next) => {
  try {
    // 1. Get question hash from URL parameters
    const { questionHash } = req.params;

    // 2. Get logged-in user's ID
    const userId = req.user.id;
    const role = req.user.role;
    // 3. Call delete question service
    const result = await deleteQuestionService({
      questionHash,
      userId,
      role,
    });

    // 4. Send successful response
    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Question deleted successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
