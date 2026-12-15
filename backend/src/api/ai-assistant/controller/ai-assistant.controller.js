/**
 * Ai Assistant Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { generateAssistantResponseService } from "../service/ai-assistant.service.js";
import { BadRequestError } from "../../../utils/errors/index.js";
/**
 * Get Assistant Answer for this module's workflow.
 */
export const getAssistantAnswer = async (req, res, next) => {
    try {
        const { question, history = [] } = req.body;
        const userId = req.user?.id || req.user?.user_id;
        if (!userId) {
            throw new BadRequestError("A valid authenticated user is required.");
        }
        const answer = await generateAssistantResponseService(userId, question, history);
        res.status(200).json({
            success: true,
            data: {
                answer: answer,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
