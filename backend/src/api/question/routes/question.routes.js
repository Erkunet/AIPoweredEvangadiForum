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

router.post(
  "/",
  authenticateUser,
  createQuestionValidation,
  createQuestionController,
);

// question route: // 2. Get my questions
router.get("/mine", authenticateUser, getMyQuestionsController);

router.get("/", authenticateUser, getMyQuestionsController);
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
