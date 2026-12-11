import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import {
  createAnswerController,
  updateAnswerController,
  deleteAnswerController,
} from "../controller/answer.controller.js";
import {
  createAnswerValidation,
  updateAnswerValidation,
  deleteAnswerValidation,
} from "../validation/answer.validation.js";

const router = express.Router();
  // T-12 CREAT ANSWER  //BIRHAN
router.post(
  "/",
  authenticateUser,
  createAnswerValidation,
  createAnswerController,
);

// UPDATE (EDIT) ANSWER - only the author can edit-KALEB
router.put(
  "/:answerId",
  authenticateUser,
  updateAnswerValidation,
  updateAnswerController,
);

// DELETE ANSWER - only the author can delete-KALEB
router.delete(
  "/:answerId",
  authenticateUser,
  deleteAnswerValidation,
  deleteAnswerController,
);

export default router;
