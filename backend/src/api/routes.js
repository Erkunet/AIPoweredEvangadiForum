import express from "express";
import authRoutes from "./auth/routes/auth.routes.js";
import questionRoutes from "./question/routes/question.routes.js";
import answerRoutes from "./Answer/routes/answer.routes.js";
import ragRoutes from "./rag/routes/rag.routes.js";
import bookmarkRoutes from "./bookmark/routes/bookmark.routes.js";
import profileRoutes from "./profile/routes/profile.routes.js";
import reportRoutes from "./reports/routes/report.routes.js";

// NEW: Notification routes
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

// new Admin Reporting and Analytics
mainRouter.use("/reports", reportRoutes);