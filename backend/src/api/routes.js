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

// Authentication routes
mainRouter.use("/auth", authRoutes);
mainRouter.use("/questions", questionRoutes);
mainRouter.use("/answers", answerRoutes);
mainRouter.use("/rag", ragRoutes);
mainRouter.use("/bookmarks", bookmarkRoutes);

/* ==========================================
PROFILE SETTINGS
========================================== */

mainRouter.use("/profile", profileRoutes);

// NEW: Notification routes
mainRouter.use("/notifications", notificationRoutes);

mainRouter.use("/reports", reportRoutes);

/** AI Assistant — floating chat widget that answers user questions. */
mainRouter.use("/ai-assistant", aiAssistantRoutes);

