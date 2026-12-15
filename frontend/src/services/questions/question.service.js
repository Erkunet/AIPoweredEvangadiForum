/**
 * Question Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { apiClient as api } from "../core/api.client";
/**
 * Generate Question Draft Coach for this module's workflow.
 */
export const generateQuestionDraftCoach = async ({ title, content }) => {
    const response = await api.post("/api/questions/draft-coach", {
        title,
        content,
    });
    return response.data;
};
/**
 * Create Question for this module's workflow.
 */
export const createQuestion = async ({ title, content }) => {
    const response = await api.post("/api/questions", {
        title,
        content,
    });
    return response.data;
};
/**
 * Get Questions for this module's workflow.
 */
export const getQuestions = async ({ search, mine, page = 1, limit = 10, ...params } = {}) => {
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
 * Search Questions Semantic for this module's workflow.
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
 * Get Single Question for this module's workflow.
 */
export const getSingleQuestion = async (questionHash) => {
    const response = await api.get(`/api/questions/${questionHash}`);
    return response.data;
};
/**
 * Assess Answer Fit for this module's workflow.
 */
export const assessAnswerFit = async (questionHash, answerText) => {
    const response = await api.post(`/api/questions/${questionHash}/answer-fit`, {
        answerText,
    });
    return response.data;
};
/**
 * Get Similar Questions for this module's workflow.
 */
export const getSimilarQuestions = async (questionHash, params = {}) => {
    const response = await api.get(`/api/questions/${questionHash}/similar`, {
        params,
    });
    return response.data;
};
/**
 * Update Question for this module's workflow.
 */
export const updateQuestion = async (questionHash, { title, content }) => {
    const response = await api.put(`/api/questions/${questionHash}`, {
        title,
        content,
    });
    return response.data;
};
/**
 * Delete Question for this module's workflow.
 */
export const deleteQuestion = async (questionHash) => {
    const response = await api.delete(`/api/questions/${questionHash}`);
    return response.data;
};
