/**
 * Report Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { getReportOverviewService, getTopAnswersService, getUnansweredQuestionsService, getUserAnalyticsService, getActivityAnalyticsService, getTopBookmarkedQuestionsService, } from "../service/report.service.js";
/**
 * Send Report for this module's workflow.
 */
const sendReport = (service) => async (req, res, next) => {
    try {
        const data = await service();
        return res.status(200).json({ success: true, data });
    }
    catch (error) {
        return next(error);
    }
};
export const getReportOverviewController = sendReport(getReportOverviewService);
export const getTopAnswersController = sendReport(getTopAnswersService);
export const getUserAnalyticsController = sendReport(getUserAnalyticsService);
export const getActivityAnalyticsController = sendReport(getActivityAnalyticsService);
export const getTopBookmarkedQuestionsController = sendReport(getTopBookmarkedQuestionsService);
/**
 * Get Unanswered Questions Controller for this module's workflow.
 */
export const getUnansweredQuestionsController = async (req, res, next) => {
    try {
        const rawPage = req.query.page ?? "1";
        const page = Number(rawPage);
        if (!Number.isSafeInteger(page) || page < 1) {
            return res.status(400).json({
                success: false,
                message: "Page must be a positive integer.",
            });
        }
        const data = await getUnansweredQuestionsService(page);
        return res.status(200).json({ success: true, data });
    }
    catch (error) {
        return next(error);
    }
};
