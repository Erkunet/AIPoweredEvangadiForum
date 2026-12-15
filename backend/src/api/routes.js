/**
 * Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import authRoutes from "./auth/routes/auth.routes.js";
import questionRoutes from "./question/routes/question.routes.js";
import answerRoutes from "./Answer/routes/answer.routes.js";
import ragRoutes from "./rag/routes/rag.routes.js";
import bookmarkRoutes from "./bookmark/routes/bookmark.routes.js";
import profileRoutes from "./profile/routes/profile.routes.js";
import aiAssistantRoutes from "./ai-assistant/routes/ai-assistant.routes.js";
import reportRoutes from "./reports/routes/report.routes.js";
import notificationRoutes from "./notification/routes/notification.routes.js";
export const mainRouter = express.Router();
mainRouter.use("/auth", authRoutes);
mainRouter.use("/questions", questionRoutes);
mainRouter.use("/answers", answerRoutes);
mainRouter.use("/rag", ragRoutes);
mainRouter.use("/bookmarks", bookmarkRoutes);
mainRouter.use("/profile", profileRoutes);
mainRouter.use("/notifications", notificationRoutes);
mainRouter.use("/reports", reportRoutes);
mainRouter.use("/ai-assistant", aiAssistantRoutes);
