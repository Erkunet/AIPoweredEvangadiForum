/**
 * Vector Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { GoogleGenAI } from '@google/genai';
import { ServiceUnavailableError } from '../../../utils/errors/index.js';
import { safeExecute } from '../../../../db/config.js';
import { buildEmbeddingRequest } from '../../../utils/embeddingRequest.js';
const GEMINI_EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const RECOMMEND_THRESHOLD = Number(process.env.RECOMMEND_THRESHOLD) || 0.75;
const RECOMMEND_K = Number(process.env.RECOMMEND_K) || 5;
const EMBEDDING_DIMENSIONS = 768;
const MAX_K = 20;
if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY environment variable is required!');
}
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
/**
 * Normalize White Space for this module's workflow.
 */
function normalizeWhiteSpace(value) {
    return value.replace(/\s+/g, ' ').trim();
}
/**
 * Normalize Question Text for this module's workflow.
 */
export function normalizeQuestionText({ title }) {
    return normalizeWhiteSpace(`${title || ''}`.normalize('NFKC').toLowerCase());
}
/**
 * Generate Question Embedding for this module's workflow.
 */
export async function generateQuestionEmbedding(sourceText, options = {}) {
    const { taskType = 'RETRIEVAL_DOCUMENT' } = options;
    try {
        const result = await ai.models.embedContent(buildEmbeddingRequest({
            model: GEMINI_EMBEDDING_MODEL,
            text: sourceText,
            taskType,
            dimensions: EMBEDDING_DIMENSIONS,
        }));
        const values = result?.embeddings?.[0]?.values;
        if (!Array.isArray(values) || values.length === 0) {
            throw new Error('Gemini embedding response does not contain values.');
        }
        return { embedding: values };
    }
    catch (error) {
        console.error('Error generating embedding:', error);
        throw error;
    }
}
/**
 * Validate Embedding for this module's workflow.
 */
function validateEmbedding(embedding) {
    if (!Array.isArray(embedding)) {
        throw new Error('Embedding must be an array');
    }
    if (embedding.length === 0) {
        throw new Error('Embedding cannot be empty');
    }
    if (!embedding.every(elem => typeof elem === 'number' && !isNaN(elem))) {
        throw new Error('Embedding must contain only valid numbers');
    }
}
/**
 * Parse Embedding for this module's workflow.
 */
function parseEmbedding(raw) {
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
}
/**
 * Store Question Vector for this module's workflow.
 */
export async function storeQuestionVector({ questionId, sourceText, embedding = [], status = 'ready', }) {
    if (status === 'ready') {
        validateEmbedding(embedding);
    }
    const embeddingJson = JSON.stringify(embedding);
    const sql = `
    INSERT INTO question_vectors (question_id, source_text, embedding, status)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      source_text = VALUES(source_text),
      embedding   = VALUES(embedding),
      status      = VALUES(status),
      updated_at  = CURRENT_TIMESTAMP
  `;
    await safeExecute(sql, [questionId, sourceText, embeddingJson, status]);
}
/**
 * Retrieve Ready Embeddings for this module's workflow.
 */
async function retrieveReadyEmbeddings() {
    const sql = 'SELECT question_id, embedding FROM question_vectors WHERE status = ?';
    const rows = await safeExecute(sql, ['ready']);
    const embeddings = [];
    for (const row of rows) {
        try {
            embeddings.push({
                questionId: row.question_id,
                embedding: parseEmbedding(row.embedding),
            });
        }
        catch (parseError) {
            console.warn(`Skipping question ${row.question_id}: failed to parse embedding JSON`, parseError);
        }
    }
    return embeddings;
}
/**
 * Calculate Cosine Similarity for this module's workflow.
 */
export function calculateCosineSimilarity(vectorA, vectorB) {
    if (vectorA.length !== vectorB.length) {
        throw new Error(`Vectors must have same length. Got ${vectorA.length} and ${vectorB.length}`);
    }
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        magnitudeA += vectorA[i] * vectorA[i];
        magnitudeB += vectorB[i] * vectorB[i];
    }
    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);
    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }
    return dotProduct / (magnitudeA * magnitudeB);
}
/**
 * Get Vector Config for this module's workflow.
 */
export function getVectorConfig() {
    return {
        recommendThreshold: RECOMMEND_THRESHOLD,
        recommendK: RECOMMEND_K,
    };
}
/**
 * Normalize K for this module's workflow.
 */
const normalizeK = k => (k > 0 ? Math.min(k, MAX_K) : RECOMMEND_K);
/**
 * Normalize Threshold for this module's workflow.
 */
const normalizeThreshold = threshold => typeof threshold === 'number' && threshold >= 0 && threshold <= 1
    ? threshold
    : RECOMMEND_THRESHOLD;
/**
 * Rank By Similarity for this module's workflow.
 */
function rankBySimilarity(referenceEmbedding, storedEmbeddings, { threshold, k, excludeQuestionId }) {
    const similarities = [];
    for (const stored of storedEmbeddings) {
        if (excludeQuestionId !== undefined &&
            String(stored.questionId) === String(excludeQuestionId)) {
            continue;
        }
        try {
            const score = calculateCosineSimilarity(referenceEmbedding, stored.embedding);
            if (score >= threshold) {
                similarities.push({ questionId: stored.questionId, score });
            }
        }
        catch (error) {
            console.warn(`Failed to calculate similarity for question ${stored.questionId}:`, error.message);
        }
    }
    similarities.sort((a, b) => b.score - a.score);
    return similarities.slice(0, k);
}
/**
 * Attach Question Details for this module's workflow.
 */
async function attachQuestionDetails(topResults) {
    if (topResults.length === 0)
        return [];
    const questionIds = topResults.map(r => r.questionId);
    const placeholders = questionIds.map(() => '?').join(',');
    const sql = `
    SELECT
      q.question_id   AS questionId,
      q.question_hash AS questionHash,
      q.title,
      q.content,
      q.created_at    AS createdAt,
      q.updated_at    AS updatedAt,
      u.user_id       AS userId,
      u.first_name    AS firstName,
      u.last_name     AS lastName,
      COUNT(DISTINCT a.answer_id) AS answerCount
    FROM questions q
    JOIN users u ON u.user_id = q.user_id
    LEFT JOIN answers a ON a.question_id = q.question_id
    WHERE q.question_id IN (${placeholders})
    GROUP BY q.question_id, u.user_id
  `;
    const rows = await safeExecute(sql, questionIds);
    const questionMap = {};
    rows.forEach(row => {
        questionMap[String(row.questionId)] = {
            id: row.questionId,
            questionHash: row.questionHash,
            title: row.title,
            content: row.content,
            answerCount: row.answerCount,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            author: {
                id: row.userId,
                firstName: row.firstName,
                lastName: row.lastName,
            },
        };
    });
    return topResults
        .filter(result => questionMap[String(result.questionId)])
        .map(result => ({
        score: Number(result.score.toFixed(6)),
        ...questionMap[String(result.questionId)],
    }));
}
/**
 * Find Similar Question By Text for this module's workflow.
 */
export async function findSimilarQuestionByText({ sourceText, threshold, k, }) {
    const normalizedK = normalizeK(k);
    const normalizedThreshold = normalizeThreshold(threshold);
    let embeddingResult;
    try {
        embeddingResult = await generateQuestionEmbedding(sourceText, {
            taskType: 'RETRIEVAL_QUERY',
        });
    }
    catch (error) {
        throw new ServiceUnavailableError('Failed to generate embedding for search query. Please try again later.');
    }
    const storedEmbeddings = await retrieveReadyEmbeddings();
    const topResults = rankBySimilarity(embeddingResult.embedding, storedEmbeddings, { threshold: normalizedThreshold, k: normalizedK });
    const similarQuestions = await attachQuestionDetails(topResults);
    return { ...embeddingResult, similarQuestions };
}
/**
 * Find Similar Question By Question Id for this module's workflow.
 */
export async function findSimilarQuestionByQuestionId({ questionId, threshold, k, }) {
    const normalizedK = normalizeK(k);
    const normalizedThreshold = normalizeThreshold(threshold);
    const rows = await safeExecute('SELECT embedding, status FROM question_vectors WHERE question_id = ?', [questionId]);
    if (rows.length === 0 || rows[0].status !== 'ready') {
        return [];
    }
    let sourceEmbedding;
    try {
        sourceEmbedding = parseEmbedding(rows[0].embedding);
        validateEmbedding(sourceEmbedding);
    }
    catch (error) {
        console.warn(`Source question ${questionId} has an invalid embedding.`);
        return [];
    }
    const storedEmbeddings = await retrieveReadyEmbeddings();
    const topResults = rankBySimilarity(sourceEmbedding, storedEmbeddings, {
        threshold: normalizedThreshold,
        k: normalizedK,
        excludeQuestionId: questionId,
    });
    return attachQuestionDetails(topResults);
}
