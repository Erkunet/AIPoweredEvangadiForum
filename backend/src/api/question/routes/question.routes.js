import express from 'express';
import {
  authenticateUser,
} from '../../../middleware/authentication.js';

import { createQuestionController, generateQuestionDraftCoachController, getMyQuestionsController } from "../controller/question.controller.js"
import {
  generateQuestionDraftCoachValidation,
  createQuestionValidation,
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

router.get(
  "/",
  authenticateUser,
  getMyQuestionsController
);
//ai draft T-17
router.post(
  "/draft-coach",
  authenticateUser,
  generateQuestionDraftCoachValidation,
  generateQuestionDraftCoachController,
);
