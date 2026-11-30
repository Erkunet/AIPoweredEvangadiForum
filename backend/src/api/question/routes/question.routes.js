import express from "express";

import { authenticateUser } from "../../../middleware/authentication.js";

import { createQuestionController, 
       getMyQuestionsController ,
       getAllQuestionsController
       getQuestionDetailsController,
       getDashboardStatsController,
       updateQuestionController,
       getQuestionHistoryController
       } from "../controller/question.controller.js";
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
