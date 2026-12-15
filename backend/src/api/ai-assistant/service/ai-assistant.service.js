/**
 * Ai Assistant Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { GoogleGenerativeAI } from "@google/generative-ai";
import { safeExecute } from "../../../../db/config.js";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
/**
 * Generate Query Embedding for this module's workflow.
 */
const generateQueryEmbedding = async (text) => {
    try {
        const model = genAI.getGenerativeModel({
            model: process.env.GEMINI_EMBEDDING_MODEL || "text-embedding-004",
        });
        const result = await model.embedContent({
            content: { parts: [{ text }] },
            taskType: "RETRIEVAL_QUERY",
        });
        return result.embedding.values;
    }
    catch (error) {
        console.error("Query Embedding generation failed:", error);
        throw new Error("Failed to process question semantics.");
    }
};
/**
 * Calculate Cosine Similarity for this module's workflow.
 */
const calculateCosineSimilarity = (vecA, vecB) => {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    if (normA === 0 || normB === 0)
        return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};
/**
 * Delay for this module's workflow.
 */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/**
 * Send Message With Retry for this module's workflow.
 */
const sendMessageWithRetry = async (chat, question, maxRetries = 2) => {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await chat.sendMessage(question);
        }
        catch (error) {
            const status = error.status || error.statusCode;
            const retryable = [429, 500, 502, 503, 504].includes(status);
            if (!retryable || attempt === maxRetries) {
                throw error;
            }
            const waitTime = 1000 * 2 ** attempt;
            console.warn(`Gemini temporarily unavailable. Retry ${attempt + 1} in ${waitTime}ms.`);
            await delay(waitTime);
        }
    }
};
/**
 * Get Relevant Context for this module's workflow.
 */
const getRelevantContext = async (userId, question, limit = 3) => {
    if (!userId)
        return "";
    const queryEmbedding = await generateQueryEmbedding(question);
    const query = `
    SELECT dcv.chunk_id, dcv.source_text, dcv.embedding 
    FROM document_chunk_vectors dcv
    JOIN document_chunks dc ON dcv.chunk_id = dc.chunk_id
    JOIN documents d ON dc.document_id = d.document_id
    WHERE d.user_id = ? AND dcv.status = 'ready'
  `;
    const chunks = await safeExecute(query, [userId]);
    if (!chunks || chunks.length === 0)
        return "";
    const scoredChunks = chunks.map((chunk) => {
        const dbVector = typeof chunk.embedding === "string"
            ? JSON.parse(chunk.embedding)
            : chunk.embedding;
        const score = calculateCosineSimilarity(queryEmbedding, dbVector);
        return { ...chunk, score };
    });
    scoredChunks.sort((a, b) => b.score - a.score);
    const topChunks = scoredChunks.slice(0, limit);
    return topChunks
        .map((chunk, index) => `--- Document Extract ${index + 1} ---\n${chunk.source_text}`)
        .join("\n\n");
};
/**
 * Generate Assistant Response Service for this module's workflow.
 */
export const generateAssistantResponseService = async (userId, question, history) => {
    try {
        const contextText = await getRelevantContext(userId, question, 3);
        const historyItems = (Array.isArray(history) ? history : [])
            .filter((msg) => msg && ["user", "ai", "model"].includes(msg.role) && typeof msg.content === "string")
            .slice(-20);
        const formattedHistory = [];
        for (const message of historyItems) {
            const role = message.role === "ai" || message.role === "model" ? "model" : "user";
            if (formattedHistory.length === 0 && role !== "user")
                continue;
            if (formattedHistory.at(-1)?.role === role)
                continue;
            formattedHistory.push({ role, parts: [{ text: message.content.slice(0, 4000) }] });
        }
        const systemInstructionText = `You are the Evangadi AI Forum Assistant, a highly skilled and polite programming expert. 
    Format your answers using Markdown for readability. Do not hallucinate code.
    
    Below is extracted context from the user's private knowledge base (PDF library). 
    If the context contains the answer to the user's question, prioritize using it and synthesize the information clearly. 
    If the context is irrelevant to the user's question, rely on your general programming knowledge but note that the internal library did not contain the specific answer.
    
    KNOWLEDGE BASE CONTEXT:
    ${contextText ? contextText : "No relevant documents found for this query."}`;
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is not configured.");
        }
        const model = genAI.getGenerativeModel({
            model: process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash",
            systemInstruction: systemInstructionText,
        });
        const chat = model.startChat({
            history: formattedHistory,
        });
        const result = await sendMessageWithRetry(chat, question);
        const responseText = result.response.text();
        if (userId) {
            await safeExecute("INSERT INTO ai_assistant_logs (user_id, prompt, response) VALUES (?, ?, ?)", [userId, question, responseText]);
        }
        return responseText;
    }
    catch (error) {
        console.error("AI Assistant Service Error:", error);
        throw new Error("The AI Assistant is currently unavailable. Please try again later.");
    }
};
