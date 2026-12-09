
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

export const getReportOverviewController =
  sendReport(getReportOverviewService);

export const getTopAnswersController =
  sendReport(getTopAnswersService);

export const getLeastVotedAnswersController =
  sendReport(getLeastVotedAnswersService);

export const getUserAnalyticsController =
  sendReport(getUserAnalyticsService);

export const getActivityAnalyticsController =
  sendReport(getActivityAnalyticsService);

export const getCommentAnalyticsController =
  sendReport(getCommentAnalyticsService);
