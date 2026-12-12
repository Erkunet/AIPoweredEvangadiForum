import express from "express";

import { authenticateUser } from "../../../middleware/authentication.js";
import { authorizeRoles } from "../../../middleware/authorization.js";

import {
  getReportOverviewController,
  getTopAnswersController,
  getLeastVotedAnswersController,
  getUserAnalyticsController,
  getActivityAnalyticsController,
  getCommentAnalyticsController,
} from "../controller/report.controller.js";

const router = express.Router();

/* ======================================
   ADMIN AUTHORIZATION
====================================== */

router.use(authenticateUser);
router.use(authorizeRoles("admin"));

/* ======================================
   ADMIN REPORT ENDPOINTS
====================================== */

// 1. Dashboard overview
router.get("/overview", getReportOverviewController);

// 2. Top 10 most answered questions
router.get("/top-answered-questions", getTopAnswersController);

// 3. Top 10 unanswered questions
router.get("/unanswered-questions", getLeastVotedAnswersController);

// 4. Monthly user registrations
router.get("/users", getUserAnalyticsController);

// 5. Monthly forum activity
router.get("/activity", getActivityAnalyticsController);

// 6. Top 10 most bookmarked questions
router.get("/top-bookmarked-questions", getCommentAnalyticsController);

export default router;
