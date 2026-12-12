import { apiClient as api } from "../core/api.client";

/**
 * Request AI Draft Coach feedback on a question draft before posting.
 * Endpoint: POST /api/questions/draft-coach
 */
export const generateQuestionDraftCoach = async ({ title, content }) => {
  const response = await api.post("/api/questions/draft-coach", {
    title,
    content,
  });
  return response.data;
};

/**
 * Publish a new question to the forum.
 * Endpoint: POST /api/questions
 */
export const createQuestion = async ({ title, content }) => {
  const response = await api.post("/api/questions", {
    title,
    content,
  });
  return response.data;
};

/**
 * Fetch questions list with backend pagination.
 * Endpoint: GET /api/questions
 * Supports search, mine, page, and limit.
 */
export const getQuestions = async ({
  search,
  mine,
  page = 1,
  limit = 10,
  ...params
} = {}) => {
  const queryParams = {
    page,
    limit,
    ...params,
  };

  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  if (trimmedSearch) {
    queryParams.search = trimmedSearch;
  }

  if (mine !== undefined) {
    queryParams.mine = mine;
  }

  const response = await api.get("/api/questions", {
    params: queryParams,
  });

  return response.data;
};

/**
 * Semantic search (`GET /api/questions/search?query=...`)
 */
export const searchQuestionsSemantic = async (query, options = {}) => {
  const trimmed = String(query || "").trim();

  const response = await api.get("/api/questions/search", {
    params: {
      query: trimmed,
      ...options,
    },
  });

  return response.data;
};

/**
 * Fetch one question with its answers.
 * Endpoint: GET /api/questions/:questionHash
 */
export const getSingleQuestion = async (questionHash) => {
  const response = await api.get(`/api/questions/${questionHash}`);
  return response.data;
};

/**
 * Evaluate how well an answer fits a question using AI.
 * Endpoint: POST /api/questions/:questionHash/answer-fit
 */
export const assessAnswerFit = async (questionHash, answerText) => {
  const response = await api.post(`/api/questions/${questionHash}/answer-fit`, {
    answerText,
  });

  return response.data;
};

/**
 * Fetch semantically similar questions for a given question hash.
 * Endpoint: GET /api/questions/:questionHash/similar
 */
export const getSimilarQuestions = async (questionHash, params = {}) => {
  const response = await api.get(`/api/questions/${questionHash}/similar`, {
    params,
  });

  return response.data;
};

/**
 * T-25: Update Question Service //ERKU
 * Endpoint: PUT /api/questions/:questionHash
 */
export const updateQuestion = async (questionHash, { title, content }) => {
  const response = await api.put(`/api/questions/${questionHash}`, {
    title,
    content,
  });

  return response.data;
};

/**
 * T-26: Delete an existing question.
 * Endpoint: DELETE /api/questions/:questionHash
 */
export const deleteQuestion = async (questionHash) => {
  const response = await api.delete(`/api/questions/${questionHash}`);

  return response.data;
};
