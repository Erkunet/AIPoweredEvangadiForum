import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { createAnswerController } from "../controller/answer.controller.js";
import { createAnswerValidation } from "../validation/answer.validation.js";

const router = express.Router();
  // T-12 CREAT ANSWER  //BIRHAN
router.post(
  "/",
  authenticateUser,
  createAnswerValidation,
  createAnswerController,
);

export default router;

