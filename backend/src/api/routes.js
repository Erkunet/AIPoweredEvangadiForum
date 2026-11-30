import express from "express";
import authRoutes from "./auth/routes/auth.routes.js";
<<<<<<< HEAD
import questionRoutes from "./questions/routes/question.routes.js";
import answerRoutes from "./answers/routes/answer.routes.js";

=======
import questionRoutes from "./question/routes/question.routes.js";
import answerRoutes from "./Answer/routes/answer.routes.js";
>>>>>>> origin/main
export const mainRouter = express.Router();

// Authentication routes
mainRouter.use("/auth", authRoutes);
<<<<<<< HEAD

// Questions routes (T-09, T-10, T-11)
mainRouter.use("/questions", questionRoutes);

// Answers routes (T-12)
mainRouter.use("/answers", answerRoutes);
=======
mainRouter.use("/questions", questionRoutes);
mainRouter.use("/answers",answerRoutes);
>>>>>>> origin/main
