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

export const createQuestionController = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    const question = await createQuestionService({
      userId: req.user.id,
      title,
      content,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Question posted successfully.",
      question,
    });
  } catch (error) {
    next(error);
  }
};

export async function getQuestionByHash(questionHash) {
  const [questionRows] = await pool.query(
    `SELECT
       q.question_id,
       q.question_hash,
       q.user_id,
       q.title,
       q.content,
       q.created_at,
       q.updated_at,
       u.first_name,
       u.last_name
     FROM questions q
     JOIN users u ON q.user_id = u.user_id
     WHERE q.question_hash = ?
     LIMIT 1`,
    [questionHash],
  );

  const question = questionRows[0];
  if (!question) {
    throw new NotFoundError("Question not found.");
  }

  const [answers] = await pool.query(
    `SELECT
       a.answer_id,
       a.question_id,
       a.user_id,
       a.content,
       a.created_at,
       a.updated_at,
       u.first_name,
       u.last_name
     FROM answers a
     JOIN users u ON a.user_id = u.user_id
     WHERE a.question_id = ?
     ORDER BY a.created_at ASC`,
    [question.question_id],
  );

  return {
    ...question,
    answers,
  };
}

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
