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
  updateQuestionController, //new
  deleteQuestionController, // NEW
} from "../controller/question.controller.js";

import {
  generateQuestionDraftCoachValidation,
  createQuestionValidation,
  getQuestionsValidation,
  searchQuestionsSemanticValidation,
  getSimilarQuestionsValidation,
  getSingleQuestionValidation,
  assessAnswerAgainstQuestionValidation,
  updateQuestionValidation,
} from "../validation/question.validation.js";

const router = express.Router();

// T-09: Create Question & Auto-Embed  //ERKU
router.post(
  '/',
  authenticateUser,
  createQuestionValidation,
  createQuestionController
);

// T-17 AI QUESTION DRAFT COACH  //HABIBA
router.post(
  "/draft-coach",
  authenticateUser,
  generateQuestionDraftCoachValidation,
  generateQuestionDraftCoachController,
);

// T-11: Semantic Search Questions  //NIGUSU
router.get(
  "/search",
  authenticateUser,
  searchQuestionsSemanticValidation,
  searchQuestionsSemanticController
);

// T-11: Find Similar Questions  //NIGUSU 
router.get(
  "/:questionHash/similar",
  authenticateUser,
  getSimilarQuestionsValidation,
  getSimilarQuestionsController
);
// T-10: Get(LIST QUESTIONS  //YOHANNES
router.get(
  "/",
  authenticateUser,
  getQuestionsValidation,
  getQuestionsController
);
//T-18 AI ANSWER FIT EVALUATION  //KALEB
router.post(
  "/:questionHash/answer-fit",
  authenticateUser,
  assessAnswerAgainstQuestionValidation,
  assessAnswerAgainstQuestionController,
);
//T-10 get single question //BERHANU
router.get(
  "/:questionHash",
  authenticateUser,
  getSingleQuestionValidation,
  getSingleQuestionController,
);

// T-25: Update Question  //ADDITIONAL FEATURE
router.put(
  "/:questionHash",
  authenticateUser,
  updateQuestionValidation,
  updateQuestionController,
);

// T-26: Delete Question    //ADDITIONAL FEATURE
router.delete(
  "/:questionHash",
  authenticateUser,
  deleteQuestionController,
);

export default router;
























