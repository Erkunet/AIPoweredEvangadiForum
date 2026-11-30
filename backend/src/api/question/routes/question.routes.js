import express from "express";

import { authenticateUser } from "../../../middleware/authentication.js";

import { createQuestionController } from "../controller/createQuestion.controller.js";

import { getMyQuestionsController } from "../controller/getMyQuestions.controller.js";

import { getAllQuestionsController } from "../controller/getAllQuestions.controller.js";

import { getQuestionDetailsController } from "../controller/getQuestionDetails.controller.js";

import { getDashboardStatsController } from "../controller/getDashboardStats.controller.js";

import { updateQuestionController } from "../controller/updateQuestion.controller.js";

import { getQuestionHistoryController } from "../controller/getQuestionHistory.controller.js";

import {
  createQuestionValidation,
  updateQuestionValidation,
} from "../validations/question.validation.js";
const router = express.Router();

router.post(
  "/",
  authenticateUser,
  createQuestionValidation,
  createQuestionController,
);

// question route: // 2. Get my questions
router.get("/mine", authenticateUser, getMyQuestionsController);

router.get(
  "/",
  authenticateUser,
  getQuestionsValidation,
  getQuestionsController,
);

export default router;
