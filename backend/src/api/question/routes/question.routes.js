import express from "express";

import { authenticateUser } from "../../../middleware/authentication.js";

import {
  generateQuestionDraftCoachController,
  createQuestionController,
  getQuestionsController,
  searchQuestionsSemanticController,
  getSimilarQuestionsController,
  getSingleQuestionController,
  assessAnswerAgainstQuestionController,
} from "../controller/question.controller.js";

import {
  generateQuestionDraftCoachValidation,
  createQuestionValidation,
  getQuestionsValidation,
  searchQuestionsSemanticValidation,
  getSimilarQuestionsValidation,
  getSingleQuestionValidation,
  assessAnswerAgainstQuestionValidation,
} from "../validation/question.validation.js";

const router = express.Router();

// T-09: Create Question & Auto-Embed
router.post(
  "/",
  authenticateUser,
  createQuestionValidation,
  createQuestionController,
);
//T-17 Question draft coach
router.post(
  "/draft-coach",
  authenticateUser,
  generateQuestionDraftCoachValidation,
  generateQuestionDraftCoachController,
);

// T-11: Semantic Search Questions
router.get(
  "/search",
  authenticateUser,
  searchQuestionsSemanticValidation,
  searchQuestionsSemanticController,
);

// T-11: Find Similar Questions
router.get(
  "/:questionHash/similar",
  authenticateUser,
  getSimilarQuestionsValidation,
  getSimilarQuestionsController,
);
// T-10: Get Questions
router.get(
  "/",
  authenticateUser,
  getQuestionsValidation,
  getQuestionsController,
);
//T-18
router.post(
  "/:questionHash/answer-fit",
  authenticateUser,
  assessAnswerAgainstQuestionValidation,
  assessAnswerAgainstQuestionController,
);
//T-10 get single question
router.get(
  "/:questionHash",
  authenticateUser,
  getSingleQuestionValidation,
  getSingleQuestionController,
);
export default router;
