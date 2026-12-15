/**
 * Answer Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { createAnswerController, updateAnswerController, deleteAnswerController, } from "../controller/answer.controller.js";
import { createAnswerValidation, updateAnswerValidation, deleteAnswerValidation, } from "../validation/answer.validation.js";
const router = express.Router();
router.post("/", authenticateUser, createAnswerValidation, createAnswerController);
router.put("/:answerId", authenticateUser, updateAnswerValidation, updateAnswerController);
router.delete("/:answerId", authenticateUser, deleteAnswerValidation, deleteAnswerController);
export default router;
