/**
 * Report Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { authorizeRoles } from "../../../middleware/authorization.js";
import { getReportOverviewController, getTopAnswersController, getUnansweredQuestionsController, getUserAnalyticsController, getActivityAnalyticsController, getTopBookmarkedQuestionsController, } from "../controller/report.controller.js";
const router = express.Router();
router.use(authenticateUser, authorizeRoles("admin"));
router.get("/overview", getReportOverviewController);
router.get("/top-answered-questions", getTopAnswersController);
router.get("/unanswered-questions", getUnansweredQuestionsController);
router.get("/users", getUserAnalyticsController);
router.get("/activity", getActivityAnalyticsController);
router.get("/top-bookmarked-questions", getTopBookmarkedQuestionsController);
export default router;
