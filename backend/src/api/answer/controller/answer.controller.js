
import { StatusCodes } from "http-status-codes";
import {
  createAnswerService,
  updateAnswerService,
  deleteAnswerService,
} from "../service/answer.service.js";


//BIRHAN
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

// Update (edit) answer controller-KALEB
export const updateAnswerController = async (req, res, next) => {
  try {
    // 1. Get the answer id from the URL and the new content from the body
    const { answerId } = req.params;
    const { content } = req.body;

    // 2. Get the logged-in user's ID
    const userId = req.user.id;

    // 3. Call the update answer service
    const result = await updateAnswerService({
      answerId: Number(answerId),
      content,
      userId,
    });

    // 4. Send the successful response-KALEB
    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Answer updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Delete answer controller
export const deleteAnswerController = async (req, res, next) => {
  try {
    // 1. Get the answer id from the URL
    const { answerId } = req.params;

    // 2. Get the logged-in user's ID
    const userId = req.user.id;

    // 3. Call the delete answer service
    const result = await deleteAnswerService({
      answerId: Number(answerId),
      userId,
    });

    // 4. Send the successful response
    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Answer deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};