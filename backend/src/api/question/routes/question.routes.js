import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";

import {
  createQuestionController,
  generateQuestionDraftCoachController,
  getMyQuestionsController,
  assessAnswerAgainstQuestionController,
} from "../controller/question.controller.js";
import {
  generateQuestionDraftCoachValidation,
  createQuestionValidation,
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


// T-10: Get Questions
router.get(
  "/",
  authenticateUser,
  getQuestionsValidation,
  getQuestionsController
);

//T-10 get single question
router.get(
  "/:questionHash",
  authenticateUser,
  getSingleQuestionValidation,
  getSingleQuestionController,
);


//ai draft T-17
router.post(
  "/draft-coach",
  authenticateUser,
  generateQuestionDraftCoachValidation,
  generateQuestionDraftCoachController,
);

//T-18
router.post(
  "/:questionHash/answer-fit",
  authenticateUser,
  assessAnswerAgainstQuestionValidation,
  assessAnswerAgainstQuestionController,
);
