import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import {
  generateQuestionDraftCoachController,
  createQuestionController,
  getQuestionsController,
  getMyQuestionsController,
  searchQuestionsSemanticController,
  getSimilarQuestionsController,
  getSingleQuestionController,
  assessAnswerAgainstQuestionController,
} from "../controller/question.controller.js";

import {
  generateQuestionDraftCoachValidation,
  createQuestionValidation,
  searchQuestionsSemanticValidation,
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

// question route: // 2. Get my questions
router.get("/mine", authenticateUser, getMyQuestionsController);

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
