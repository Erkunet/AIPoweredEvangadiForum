import {
  getReportOverviewService,
  getTopAnswersService,
  getLeastVotedAnswersService,
  getUserAnalyticsService,
  getActivityAnalyticsService,
  getCommentAnalyticsService,
} from "../service/report.service.js";

/* ======================================
   REUSABLE CONTROLLER WRAPPER
====================================== */

const sendReport = (service) => {
  return async (req, res, next) => {
    try {
      const data = await service();

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  };
};

/* ======================================
   REPORT CONTROLLERS
====================================== */

// 1. Dashboard overview
export const getReportOverviewController = sendReport(getReportOverviewService);

// 2. Top 10 most answered questions
export const getTopAnswersController = sendReport(getTopAnswersService);

// 3. Unanswered questions with pagination
export const getLeastVotedAnswersController = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;

    const data = await getLeastVotedAnswersService(page);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Monthly user registrations
export const getUserAnalyticsController = sendReport(getUserAnalyticsService);

// 5. Monthly forum activity
export const getActivityAnalyticsController = sendReport(
  getActivityAnalyticsService,
);

// 6. Top 10 most bookmarked questions
export const getCommentAnalyticsController = sendReport(
  getCommentAnalyticsService,
);
