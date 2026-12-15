/**
 * Question Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { generateQuestionDraftCoachController, createQuestionController, getQuestionsController, searchQuestionsSemanticController, getSimilarQuestionsController, getSingleQuestionController, assessAnswerAgainstQuestionController, updateQuestionController, deleteQuestionController, } from "../controller/question.controller.js";
import { generateQuestionDraftCoachValidation, createQuestionValidation, getQuestionsValidation, searchQuestionsSemanticValidation, getSimilarQuestionsValidation, getSingleQuestionValidation, assessAnswerAgainstQuestionValidation, updateQuestionValidation, } from "../validation/question.validation.js";
const router = express.Router();
router.post('/', authenticateUser, createQuestionValidation, createQuestionController);
router.post("/draft-coach", authenticateUser, generateQuestionDraftCoachValidation, generateQuestionDraftCoachController);
router.get("/search", authenticateUser, searchQuestionsSemanticValidation, searchQuestionsSemanticController);
router.get("/:questionHash/similar", authenticateUser, getSimilarQuestionsValidation, getSimilarQuestionsController);
router.get("/", authenticateUser, getQuestionsValidation, getQuestionsController);
router.post("/:questionHash/answer-fit", authenticateUser, assessAnswerAgainstQuestionValidation, assessAnswerAgainstQuestionController);
router.get("/:questionHash", authenticateUser, getSingleQuestionValidation, getSingleQuestionController);
router.put("/:questionHash", authenticateUser, updateQuestionValidation, updateQuestionController);
router.delete("/:questionHash", authenticateUser, deleteQuestionController);
export default router;
