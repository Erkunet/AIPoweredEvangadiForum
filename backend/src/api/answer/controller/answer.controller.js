
import { StatusCodes } from "http-status-codes";
import { createAnswerService } from "../service/answer.service.js";

export const createAnswerController = async (req, res, next) => {
  try {
    const { questionId, content } = req.body;
    const userId = req.user.id;

    const result = await createAnswerService({
      questionId,
      content,
      userId,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Answer posted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
