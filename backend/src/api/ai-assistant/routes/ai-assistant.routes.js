/**
 * Ai Assistant Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import { getAssistantAnswer } from "../controller/ai-assistant.controller.js";
import { assistantAnswerValidation } from "../validations/ai-assistant.validation.js";
import { authenticateUser } from "../../../middleware/authentication.js";
import { validationErrorHandler } from "../../../middleware/validation-handler.js";
const router = express.Router();
router.post("/answer", authenticateUser, assistantAnswerValidation, validationErrorHandler, getAssistantAnswer);
export default router;
