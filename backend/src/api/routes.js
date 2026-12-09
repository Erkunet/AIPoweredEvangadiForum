import express from "express";
import authRoutes from "./auth/routes/auth.routes.js";
import questionRoutes from "./question/routes/question.routes.js";
import answerRoutes from "./Answer/routes/answer.routes.js";
// RAG routes (T-24)
import ragRoutes from "./rag/routes/rag.routes.js";

import userRoutes
  from './users/routes/user.routes.js';

import roleRoutes
  from './roles/routes/role.routes.js';

import reportRoutes
  from './reports/routes/report.routes.js';

import profileRoutes
  from './profile/routes/profile.routes.js';

import notificationRoutes
  from './notification/routes/notification.routes.js';
  

export const mainRouter = express.Router();

// Authentication routes
mainRouter.use("/auth", authRoutes);
mainRouter.use("/questions", questionRoutes);
mainRouter.use("/answers", answerRoutes);
// RAG routes (T-24)
mainRouter.use("/rag", ragRoutes);

/* ==========================================
   USER MANAGEMENT
========================================== */

mainRouter.use('/users', userRoutes);

/* ==========================================
   ROLE MANAGEMENT
========================================== */

mainRouter.use('/roles', roleRoutes);

/* ==========================================
   REPORTS AND STATISTICS
========================================== */

mainRouter.use('/reports', reportRoutes);

/* ==========================================
   PROFILE SETTINGS
========================================== */

mainRouter.use('/profile', profileRoutes);

/* ==========================================
   NEW - NOTIFICATION MANAGEMENT
========================================== */

mainRouter.use('/notifications', notificationRoutes);