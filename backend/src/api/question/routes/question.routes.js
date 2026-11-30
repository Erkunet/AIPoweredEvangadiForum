import express from 'express';
import {
  authenticateUser,
} from '../../../middleware/authentication.js';

import { createQuestionController, generateQuestionDraftCoachController,
 getMyQuestionsController,
searchQuestionsSemanticController,
 } from "../controller/question.controller.js"
import {

  generateQuestionDraftCoachValidation,
  createQuestionValidation,
  searchQuestionsSemanticValidation,
} from "../validation/question.validation.js";
const router = express.Router();

router.post(
  "/",
  authenticateUser,
  createQuestionValidation,
  createQuestionController,
);

// T-11: Semantic search questions
router.get(
  "/search",
  authenticateUser,
  searchQuestionsSemanticValidation,
  searchQuestionsSemanticController,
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


export default router;
