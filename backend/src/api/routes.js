import express from "express";
import authRoutes from "./auth/routes/auth.routes.js";
import questionRoutes from "./question/routes/question.routes.js";
import answerRoutes from "./Answer/routes/answer.routes.js";
// RAG routes (T-24)
import ragRoutes from "./rag/routes/rag.routes.js";

export const mainRouter = express.Router();

// Authentication routes
mainRouter.use("/auth", authRoutes);
mainRouter.use("/questions", questionRoutes);
mainRouter.use("/answers", answerRoutes);
// RAG routes (T-24)
mainRouter.use("/rag", ragRoutes);
