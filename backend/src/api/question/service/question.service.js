import { randomBytes } from "crypto";
import { GoogleGenAI } from "@google/genai";
import { safeExecute } from "../../../../db/config.js";
import { NotFoundError, ForbiddenError } from "../../../utils/errors/index.js";

//T-09-Create questions-ERKU KIFLE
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

  // Get the ID of the newly inserted question
  const questionId = questionResult.insertId;

  // 3. Prepare embedding variables
  let embedding = [];
  let status = "ready";

  try {
    // Check whether the Gemini API key exists
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key is not configured.");
    }

    // Initialize Gemini
    const gemini = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    // Select the embedding model
    const model = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-2";

    // Generate an embedding using the question title
    const response = await gemini.models.embedContent({
      model,
      contents: title,
      config: {
        taskType: "RETRIEVAL_DOCUMENT",
      },
    });

    // Extract the numerical vector
    embedding = response.embeddings?.[0]?.values;

    if (!embedding || embedding.length === 0) {
      throw new Error("Gemini returned an empty embedding.");
    }
  } catch (error) {
    console.error("Question Embedding Error:", error);

    // Keep the question even if embedding generation fails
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

// T-10: Get Questions Service  //YOHANNES
export const getQuestionsService = async ({
  search,
  mine,
  userId,
  page = 1,
  limit = 10,
}) => {
  // Pagination settings
  const requestedPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number.parseInt(limit, 10) || 10),
  );

  // Build the existing search and ownership filters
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

  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

  // Count all matching questions in the database
  const countRows = await safeExecute(
    `SELECT COUNT(*) AS total
     FROM questions q
     ${whereClause}`,
    params,
  );

  const total = Number(countRows[0]?.total || 0);
  const totalPages = Math.ceil(total / pageSize);

  // Keep the requested page within the available range
  const currentPage = Math.min(
    requestedPage,
    Math.max(totalPages, 1),
  );

  const offset = (currentPage - 1) * pageSize;

  // Fetch only the questions for the current page
  const sql = `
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
    ${whereClause}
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
    ORDER BY q.created_at DESC, q.question_id DESC
    LIMIT ? OFFSET ?
  `;

  const rows = await safeExecute(
    sql,
    [...params, pageSize, offset],
  );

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
      limit: pageSize,
      total,
      totalPages,
      currentPage,
      sortBy: "newest",
      sortOrder: "desc",
    },
  };
};

// T-11: Calculate Cosine Similarity  FUNCTION
const calculateCosineSimilarity = (vectorA, vectorB) => {
  if (!Array.isArray(vectorA) || !Array.isArray(vectorB)) {
    return 0;
  }

  if (vectorA.length !== vectorB.length || vectorA.length === 0) {
    return 0;
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    magnitudeA += vectorA[i] ** 2;
    magnitudeB += vectorB[i] ** 2;
  }

  const denominator = Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);

  if (denominator === 0) {
    return 0;
  }

  return dotProduct / denominator;
};

// T-11: Semantic Search Questions Service  //NIGUSU
export const searchQuestionsSemanticService = async ({
  query,
  k = 5,
  threshold = Number(process.env.RECOMMEND_THRESHOLD || 0.5),
}) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  // 1. Generate embedding for the search query
  const gemini = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const model = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-2";

  const response = await gemini.models.embedContent({
    model,
    contents: query,
    config: {
      taskType: "RETRIEVAL_QUERY",
    },
  });

  const queryEmbedding = response.embeddings?.[0]?.values;

  if (!queryEmbedding || queryEmbedding.length === 0) {
    throw new Error("Gemini returned an empty query embedding.");
  }

  // 2. Fetch all active question embeddings
  const vectorRows = await safeExecute(
    `SELECT question_id, embedding
     FROM question_vectors
     WHERE status = 'ready'`,
    [],
  );

  // 3. Calculate cosine similarity
  const scoredQuestions = vectorRows.map((row) => {
    const questionEmbedding =
      typeof row.embedding === "string"
        ? JSON.parse(row.embedding)
        : row.embedding;

    const score = calculateCosineSimilarity(queryEmbedding, questionEmbedding);

    return {
      questionId: row.question_id,
      score,
    };
  });

  // 4. Filter by threshold, sort by score, and take top K
  const bestMatches = scoredQuestions
    .filter((item) => item.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);

  // 5. Return empty results if there are no matches
  if (bestMatches.length === 0) {
    return {
      data: [],
      meta: {
        total: 0,
        k,
        threshold,
        query,
        questionHash: null,
      },
    };
  }

  // 6. Fetch question details and answer counts
  const questionIds = bestMatches.map((item) => item.questionId);

  const placeholders = questionIds.map(() => "?").join(", ");

  const questionRows = await safeExecute(
    `SELECT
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
     WHERE q.question_id IN (${placeholders})
     GROUP BY
        q.question_id,
        q.question_hash,
        q.title,
        q.content,
        q.created_at,
        q.updated_at,
        u.user_id,
        u.first_name,
        u.last_name`,
    questionIds,
  );

  // 7. Attach similarity scores and preserve ranking order
  const questionMap = new Map(questionRows.map((row) => [row.id, row]));

  const data = bestMatches
    .map((match) => {
      const row = questionMap.get(match.questionId);

      if (!row) {
        return null;
      }

      return {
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
        score: Number(match.score.toFixed(6)),
      };
    })
    .filter(Boolean);

  return {
    data,
    meta: {
      total: data.length,
      k,
      threshold,
      query,
      questionHash: null,
    },
  };
};

// T-11: Find Similar Questions Service   //NIGUSU
export const getSimilarQuestionsService = async ({
  questionHash,
  k = 5,
  threshold = Number(process.env.RECOMMEND_THRESHOLD || 0.5),
}) => {
  // 1. Find the source question and its ready embedding
  const sourceRows = await safeExecute(
    `SELECT
        q.question_id AS questionId,
        q.question_hash AS questionHash,
        qv.embedding
     FROM questions q
     INNER JOIN question_vectors qv
        ON q.question_id = qv.question_id
     WHERE q.question_hash = ?
       AND qv.status = 'ready'
     LIMIT 1`,
    [questionHash],
  );

  if (sourceRows.length === 0) {
    throw new NotFoundError(
      "Question not found or its embedding is not ready.",
    );
  }

  const sourceQuestion = sourceRows[0];

  const sourceEmbedding =
    typeof sourceQuestion.embedding === "string"
      ? JSON.parse(sourceQuestion.embedding)
      : sourceQuestion.embedding;

  // 2. Fetch all other ready question embeddings
  const vectorRows = await safeExecute(
    `SELECT question_id, embedding
     FROM question_vectors
     WHERE status = 'ready'
       AND question_id != ?`,
    [sourceQuestion.questionId],
  );

  // 3. Calculate cosine similarity
  const scoredQuestions = vectorRows.map((row) => {
    const questionEmbedding =
      typeof row.embedding === "string"
        ? JSON.parse(row.embedding)
        : row.embedding;

    const score = calculateCosineSimilarity(sourceEmbedding, questionEmbedding);

    return {
      questionId: row.question_id,
      score,
    };
  });

  // 4. Filter, sort, and take the top K results
  const bestMatches = scoredQuestions
    .filter((item) => item.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);

  // 5. Return empty results if no similar questions are found
  if (bestMatches.length === 0) {
    return {
      data: [],
      meta: {
        total: 0,
        k,
        threshold,
        query: null,
        questionHash: sourceQuestion.questionHash,
      },
    };
  }

  // 6. Fetch question details, author information, and answer counts
  const questionIds = bestMatches.map((item) => item.questionId);
  const placeholders = questionIds.map(() => "?").join(", ");

  const questionRows = await safeExecute(
    `SELECT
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
     WHERE q.question_id IN (${placeholders})
     GROUP BY
        q.question_id,
        q.question_hash,
        q.title,
        q.content,
        q.created_at,
        q.updated_at,
        u.user_id,
        u.first_name,
        u.last_name`,
    questionIds,
  );

  // 7. Preserve similarity ranking in the final response
  const questionMap = new Map(questionRows.map((row) => [row.id, row]));

  const data = bestMatches
    .map((match) => {
      const row = questionMap.get(match.questionId);

      if (!row) {
        return null;
      }

      return {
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
        score: Number(match.score.toFixed(6)),
      };
    })
    .filter(Boolean);

  return {
    data,
    meta: {
      total: data.length,
      k,
      threshold,
      query: null,
      questionHash: sourceQuestion.questionHash,
    },
  };
};

//T-10 get single question service  //BERHANU
export const getSingleQuestionService = async (questionHash) => {
  // 1. Fetch the question and its author
  const questionRows = await safeExecute(
    `SELECT
        q.question_id AS id,
        q.question_hash AS questionHash,
        q.title,
        q.content,
        q.created_at AS createdAt,
        q.updated_at AS updatedAt,
        u.user_id AS authorId,
        u.first_name AS firstName,
        u.last_name AS lastName,
        (
          SELECT COUNT(*)
          FROM answers a
          WHERE a.question_id = q.question_id
        ) AS answerCount
     FROM questions q
     INNER JOIN users u
        ON q.user_id = u.user_id
     WHERE q.question_hash = ?
     LIMIT 1`,
    [questionHash],
  );
  
  // 2. Check whether the question exists
  if (questionRows.length === 0) {
    throw new NotFoundError("Question not found.");
  }

  const row = questionRows[0];

  // 3. Fetch all answers belonging to this question
  const answerRows = await safeExecute(
    `SELECT
        a.answer_id AS id,
        a.content,
        a.created_at AS createdAt,
        a.updated_at AS updatedAt,
        u.user_id AS authorId,
        u.first_name AS firstName,
        u.last_name AS lastName
     FROM answers a
     INNER JOIN users u
        ON a.user_id = u.user_id
     WHERE a.question_id = ?
     ORDER BY a.created_at ASC
     LIMIT 100`,
    [row.id],
  );

  // 4. Organize the question details
  const question = {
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
  };

  // 5. Organize the answers
  const answers = answerRows.map((answer) => ({
    id: answer.id,
    content: answer.content,
    createdAt: answer.createdAt,
    updatedAt: answer.updatedAt,
    author: {
      id: answer.authorId,
      firstName: answer.firstName,
      lastName: answer.lastName,
    },
  }));

  // 6. Return the result
  return {
    question,
    answers,
    answersMeta: {
      limit: 100,
      total: question.answerCount,
    },
  };
};

// T-25: Update Question Service   // ADDITIONAL FEATURE
export const updateQuestionService = async ({
  questionHash,
  title,
  content,
  userId,
}) => {
  // 1. Find the question
  const questionRows = await safeExecute(
    `SELECT question_id, user_id, title
     FROM questions
     WHERE question_hash = ?
     LIMIT 1`,
    [questionHash],
  );

  // 2. Check whether the question exists
  if (questionRows.length === 0) {
    throw new NotFoundError("Question not found.");
  }

  const question = questionRows[0];

  // 3. Check whether the logged-in user owns the question
  if (Number(question.user_id) !== Number(userId)) {
    throw new ForbiddenError("You are not allowed to edit this question.");
  }

  // 4. Update the question in MySQL
  await safeExecute(
    `UPDATE questions
     SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP
     WHERE question_id = ?`,
    [title, content, question.question_id],
  );

  // 5. Update the embedding only if the title changed
  if (question.title !== title) {
    let embedding = [];
    let status = "ready";

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("Gemini API key is not configured.");
      }

      const gemini = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
      });

      const model = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-02";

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
      console.error("Question Update Embedding Error:", error);
      embedding = [];
      status = "failed";
    }

    // 6. Update the existing question vector
    const vectorResult = await safeExecute(
      `UPDATE question_vectors
       SET source_text = ?, embedding = ?, status = ?
       WHERE question_id = ?`,
      [title, JSON.stringify(embedding), status, question.question_id],
    );

    // Create a vector record if one does not exist
    if (vectorResult.affectedRows === 0) {
      await safeExecute(
        `INSERT INTO question_vectors
         (question_id, source_text, embedding, status)
         VALUES (?, ?, ?, ?)`,
        [question.question_id, title, JSON.stringify(embedding), status],
      );
    }
  }

  // 7. Return updated question information
  return {
    id: question.question_id,
    questionHash,
    title,
    content,
    userId,
  };
};

// T-26: Delete Question Service    // ADDITIONAL FEATURE
export const deleteQuestionService = async ({ questionHash, userId, role }) => {
  const questionRows = await safeExecute(
    `SELECT question_id, user_id
     FROM questions
     WHERE question_hash = ?
     LIMIT 1`,
    [questionHash],
  );

  if (questionRows.length === 0) {
    throw new NotFoundError("Question not found.");
  }

  const question = questionRows[0];

  // Admin can delete any question.
  // user can delete only their own question.
  if (role !== "admin" && Number(question.user_id) !== Number(userId)) {
    throw new ForbiddenError("You are not allowed to delete this question.");
  }

  await safeExecute(
    `DELETE FROM questions
     WHERE question_id = ?`,
    [question.question_id],
  );

  return {
    id: question.question_id,
    questionHash,
    message: "Question deleted successfully.",
  };
};