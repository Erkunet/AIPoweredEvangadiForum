import { randomBytes } from "crypto";
import { GoogleGenAI } from "@google/genai";
import { safeExecute } from "../../../../db/config.js";
import { NotFoundError } from "../../../utils/errors/index.js";
import {
  findSimilarQuestionsByText,
  getVectorConfig,
  normalizeQuestionText,
} from "./vector.service.js";

// ====================================================
// 1. CREATE QUESTION WITH VECTOR SERVICE (From main)
// ====================================================
export const createQuestionWithVectorService = async ({
  title,
  content,
  userId,
}) => {
  // 1. Generate a unique 16-character question hash
  const questionHash = randomBytes(8).toString("hex");

  // 2. Insert the question into the database
  const questionResult = await safeExecute(
    `INSERT INTO questions
      (question_hash, user_id, title, content)
     VALUES (?, ?, ?, ?)`,
    [questionHash, userId, title, content],
  );

  const questionId = questionResult.insertId;

  // 3. Prepare embedding variables
  let embedding = [];
  let status = "ready";

  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key is not configured.");
    }

    const gemini = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const model = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";

    const response = await gemini.models.embedContent({
      model,
      contents: title,
      config: {
        taskType: "RETRIEVAL_DOCUMENT",
      },
    });

    embedding = response.embeddings?.[0]?.values;

    if (!embedding || embedding.length === 0) {
      throw new Error("Gemini returned an empty embedding.");
    }
  } catch (error) {
    console.error("Question Embedding Error:", error);
    embedding = [];
    status = "failed";
  }

  // 4. Save the embedding and its status
  await safeExecute(
    `INSERT INTO question_vectors
      (question_id, source_text, embedding, status)
     VALUES (?, ?, ?, ?)`,
    [questionId, title, JSON.stringify(embedding), status],
  );

  // 5. Return the created question information
  return {
    id: questionId,
    questionHash,
    title,
    content,
    userId,
  };
};

// ====================================================
// 2. GET QUESTIONS SERVICE (From main - T-10)
// ====================================================
export const getQuestionsService = async ({ search, mine, userId }) => {
  let sql = `
    SELECT
      q.question_id AS id,
      q.question_hash AS questionHash,
      q.title,
      q.content,
      q.created_at AS createdAt,
      q.updated_at AS updatedAt,
      u.user_id AS authorId,
      u.first_name AS firstName,
      u.last_name AS lastName,
      COUNT(a.answer_id) AS answerCount
    FROM questions q
    INNER JOIN users u
      ON q.user_id = u.user_id
    LEFT JOIN answers a
      ON q.question_id = a.question_id
  `;

  const conditions = [];
  const params = [];

  if (search) {
    conditions.push("(q.title LIKE ? OR q.content LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  if (mine) {
    conditions.push("q.user_id = ?");
    params.push(userId);
  }

  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(" AND ")}`;
  }

  sql += `
    GROUP BY
      q.question_id,
      q.question_hash,
      q.title,
      q.content,
      q.created_at,
      q.updated_at,
      u.user_id,
      u.first_name,
      u.last_name
    ORDER BY q.created_at DESC
    LIMIT 100
  `;

  const rows = await safeExecute(sql, params);

  const data = rows.map((row) => ({
    id: row.id,
    questionHash: row.questionHash,
    title: row.title,
    content: row.content,
    answerCount: Number(row.answerCount),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: {
      id: row.authorId,
      firstName: row.firstName,
      lastName: row.lastName,
    },
  }));

  return {
    data,
    meta: {
      limit: 100,
      total: data.length,
      sortBy: "newest",
      sortOrder: "desc",
    },
  };
};

// ====================================================
// 3. T-11: SEMANTIC SEARCH QUESTIONS SERVICE
// ====================================================
export const searchQuestionsSemanticService = async ({
  query,
  k,
  threshold,
}) => {
  const trimmedQuery = typeof query === "string" ? query.trim() : "";
  if (trimmedQuery.length < 5) {
    const error = new Error("Search query must be at least 5 characters long.");
    error.statusCode = 400;
    throw error;
  }

  const vectorConfig = getVectorConfig();

  const normalizedK =
    k !== undefined && Number(k) >= 1
      ? Math.min(Math.floor(Number(k)), 20)
      : (vectorConfig.defaultLimit ?? 5);

  const searchThreshold =
    threshold !== undefined && !Number.isNaN(Number(threshold))
      ? Number(threshold)
      : (vectorConfig.threshold ?? 0.75);

  const sourceText = normalizeQuestionText(trimmedQuery);
  const rankedMatches = await findSimilarQuestionsByText(sourceText, {
    limit: normalizedK,
    threshold: searchThreshold,
  });

  if (!rankedMatches || rankedMatches.length === 0) {
    return {
      data: [],
      meta: {
        total: 0,
        k: normalizedK,
        threshold: searchThreshold,
        query: trimmedQuery,
        questionHash: null,
      },
    };
  }

  const questionIds = rankedMatches.map((item) => item.question_id);
  const placeholders = questionIds.map(() => "?").join(", ");

  const sql = `
    SELECT
      q.question_id AS id,
      q.question_hash AS questionHash,
      q.user_id AS userId,
      q.title,
      q.content,
      q.created_at AS createdAt,
      q.updated_at AS updatedAt,
      u.first_name AS firstName,
      u.last_name AS lastName,
      COUNT(DISTINCT a.answer_id) AS answerCount
    FROM questions q
    JOIN users u ON u.user_id = q.user_id
    LEFT JOIN answers a ON a.question_id = q.question_id
    WHERE q.question_id IN (${placeholders})
    GROUP BY q.question_id, u.user_id
  `;

  const rows = await safeExecute(sql, questionIds);

  const questionMap = new Map(
    rows.map((row) => [
      Number(row.id),
      {
        id: row.id,
        questionHash: row.questionHash,
        title: row.title,
        content: row.content,
        answerCount: Number(row.answerCount),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        author: {
          id: row.userId,
          firstName: row.firstName,
          lastName: row.lastName,
        },
      },
    ]),
  );

  const data = rankedMatches
    .map((match) => {
      const question = questionMap.get(Number(match.question_id));
      if (!question) return null;

      return {
        ...question,
        score: Number(match.score.toFixed(6)),
      };
    })
    .filter(Boolean);

  return {
    data,
    meta: {
      total: data.length,
      k: normalizedK,
      threshold: searchThreshold,
      query: trimmedQuery,
      questionHash: null,
    },
  };
};

