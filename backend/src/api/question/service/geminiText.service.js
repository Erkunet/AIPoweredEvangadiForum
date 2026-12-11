import { GoogleGenAI } from "@google/genai";
import { safeExecute } from "../../../../db/config.js";
import { NotFoundError } from "../../../utils/errors/index.js";
import { ServiceUnavailableError } from "../../../utils/errors/index.js";

//AI QUESTION DRAFT COACH SERVICE  //HABIBA
export const generateQuestionDraftCoachService = async ({ title, content }) => {
  try {
    // Check whether the Gemini API key exists
    if (!process.env.GEMINI_API_KEY) {
      throw new ServiceUnavailableError("Gemini API key is not configured.");
    }

    // Initialize Gemini
    const gemini = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    // Select the model from the environment file
    const model = process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash-lite";

    // Prepare the prompt
    const prompt = `
You are an experienced programming forum question coach.

Your job is to review a user's draft question before they publish it.

Evaluate the draft based on:
1. Clarity: Is the problem explained clearly?
2. Formatting: Is the question organized and easy to read?
3. Completeness: Does it include enough information?
4. Technical details: Does it include relevant code snippets,
   error messages, expected results, and actual results when needed?

Question title:
${title || "No title provided"}

Question content:
${content}

Provide constructive and beginner-friendly feedback.

Return ONLY valid JSON in this exact structure:
{
  "feedback": "A short overall evaluation of the draft",
  "suggestions": [
    "First specific suggestion",
    "Second specific suggestion",
    "Third specific suggestion"
  ]
}

Do not invent missing information.
Do not rewrite the entire question.
Give practical suggestions that help the user improve their draft.
`;

    // Send the prompt to Gemini
    const response = await gemini.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    // Get Gemini's generated text
    const generatedText = response.text;

    if (!generatedText) {
      throw new Error("Gemini returned an empty response.");
    }

    // Convert the JSON response into a JavaScript object
    const result = JSON.parse(generatedText);

    // Validate the returned structure
    if (
      typeof result.feedback !== "string" ||
      !Array.isArray(result.suggestions)
    ) {
      throw new Error("Gemini returned an invalid response format.");
    }

    return {
      feedback: result.feedback,
      suggestions: result.suggestions.filter(
        (suggestion) => typeof suggestion === "string",
      ),
    };
  } catch (error) {
    if (error instanceof ServiceUnavailableError) {
      throw error;
    }
    console.error("Gemini Draft Coach Error:", error);

    throw new ServiceUnavailableError(
      "Unable to generate draft suggestions right now. Please try again later.",
    );
  }
};

//AI ANSWER FIT EVALUATION SERVICE  //KALEB

export const assessAnswerAgainstQuestionService = async ({
  questionHash,
  answerText,
}) => {
  try {
    // 1. Check whether the Gemini API key exists
    if (!process.env.GEMINI_API_KEY) {
      throw new ServiceUnavailableError("Gemini API key is not configured.");
    }

    // 2. Fetch the original question from the database
    const questionRows = await safeExecute(
      `SELECT title, content
       FROM questions
       WHERE question_hash = ?
       LIMIT 1`,
      [questionHash],
    );

    // 3. Check whether the question exists
    if (questionRows.length === 0) {
      throw new NotFoundError("Question not found.");
    }

    const question = questionRows[0];

    // 4. Initialize Gemini
    const gemini = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const model = process.env.GEMINI_TEXT_MODEL || "gemini-3.5-flash-lite";

    // 5. Prepare the prompt
    const prompt = `
You are an experienced programming forum answer evaluator.

Your task is to evaluate how well a draft answer addresses the original question.

Original question title:
${question.title}

Original question content:
${question.content}

Draft answer:
${answerText}

Evaluate the answer based on:
1. Relevance to the original question.
2. Whether it addresses the main problem.
3. Whether the explanation is useful and clear.

Choose exactly one evaluation level:
- strong: The answer directly and adequately addresses the question.
- partial: The answer addresses some parts but misses important details.
- weak: The answer does not adequately address the question.

Return ONLY valid JSON in this exact structure:
{
  "level": "strong",
  "note": "A short explanation of the evaluation."
}

The level must be exactly "strong", "partial", or "weak".
The note must be a string.
Do not invent information.
Do not evaluate the answer based on information that is not provided.
`;

    // 6. Send the prompt to Gemini
    const response = await gemini.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    // 7. Get Gemini's response
    const generatedText = response.text;

    if (!generatedText) {
      throw new Error("Gemini returned an empty response.");
    }

    // 8. Parse the JSON response
    const result = JSON.parse(generatedText);

    // 9. Validate the response structure
    const validLevels = ["strong", "partial", "weak"];

    if (
      !validLevels.includes(result.level) ||
      typeof result.note !== "string"
    ) {
      throw new Error("Gemini returned an invalid response format.");
    }

    // 10. Return the evaluation
    return {
      level: result.level,
      note: result.note,
    };
  } catch (error) {
    if (
      error instanceof ServiceUnavailableError ||
      error instanceof NotFoundError
    ) {
      throw error;
    }

    console.error("Gemini Answer Fit Error:", error);

    throw new ServiceUnavailableError(
      "Unable to evaluate the answer right now. Please try again later.",
    );
  }
};
