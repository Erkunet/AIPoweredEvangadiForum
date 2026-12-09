
import express from "express";

import {
  authenticateUser,
} from "../../../middleware/authentication.js";

import {
  authorizeRoles,
} from "../../../middleware/authorization.js";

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
   REPORT ENDPOINTS
====================================== */

// Dashboard statistics
router.get(
  "/overview",
  getReportOverviewController
);

// Top 10 most-voted answers
router.get(
  "/top-answers",
  getTopAnswersController
);

// Bottom 10 least-voted answers
router.get(
  "/least-voted-answers",
  getLeastVotedAnswersController
);

// User role distribution
router.get(
  "/users",
  getUserAnalyticsController
);

// Monthly forum activity
router.get(
  "/activity",
  getActivityAnalyticsController
);

// Most commented questions
router.get(
  "/comments",
  getCommentAnalyticsController
);

export default router;
