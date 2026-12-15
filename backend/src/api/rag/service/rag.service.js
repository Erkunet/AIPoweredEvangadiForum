/**
 * Rag Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import path from "path";
import fs from "fs";
import { PDFParse } from "pdf-parse";
import { GoogleGenAI } from "@google/genai";
import { safeExecute } from "../../../../db/config.js";
import { NotFoundError, BadRequestError } from "../../../utils/errors/index.js";
const gemini = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});
const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";
/**
 * Split Text Into Chunks for this module's workflow.
 */
const splitTextIntoChunks = (text, chunkSize = 1000, overlap = 150) => {
    const chunks = [];
    const cleanText = text.replace(/\s+/g, " ").trim();
    const step = chunkSize - overlap;
    for (let start = 0; start < cleanText.length; start += step) {
        const chunk = cleanText.slice(start, start + chunkSize).trim();
        if (chunk) {
            chunks.push(chunk);
        }
    }
    return chunks;
};
/**
 * Generate Chunk Embedding for this module's workflow.
 */
const generateChunkEmbedding = async (chunkText) => {
    const response = await gemini.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: chunkText,
        config: {
            taskType: "RETRIEVAL_DOCUMENT",
        },
    });
    const embedding = response.embeddings?.[0]?.values;
    if (!embedding) {
        throw new Error("Failed to generate document chunk embedding.");
    }
    return embedding;
};
/**
 * Create Document From Upload Service for this module's workflow.
 */
export const createDocumentFromUploadService = async ({ file, userId }) => {
    if (!file) {
        throw new Error("Please upload a PDF file.");
    }
    let documentId;
    const storagePath = path
        .relative(process.cwd(), file.path)
        .replace(/\\/g, "/");
    const title = path.parse(file.originalname).name;
    try {
        const documentResult = await safeExecute(`INSERT INTO documents
       (user_id, title, mime_type, storage_path, byte_size, status)
       VALUES (?, ?, ?, ?, ?, ?)`, [userId, title, file.mimetype, storagePath, file.size, "processing"]);
        documentId = documentResult.insertId;
        const parser = new PDFParse({
            data: fs.readFileSync(file.path),
        });
        let extractedText;
        try {
            const pdfResult = await parser.getText();
            extractedText = pdfResult.text;
        }
        finally {
            await parser.destroy();
        }
        if (!extractedText || !extractedText.trim()) {
            throw new Error("No readable text was found in the PDF.");
        }
        const chunks = splitTextIntoChunks(extractedText);
        if (chunks.length === 0) {
            throw new Error("Could not create text chunks from the PDF.");
        }
        for (let i = 0; i < chunks.length; i++) {
            const chunkText = chunks[i];
            const chunkResult = await safeExecute(`INSERT INTO document_chunks
         (document_id, chunk_index, content)
         VALUES (?, ?, ?)`, [documentId, i, chunkText]);
            const embedding = await generateChunkEmbedding(chunkText);
            await safeExecute(`INSERT INTO document_chunk_vectors
         (chunk_id, source_text, embedding, status)
         VALUES (?, ?, ?, ?)`, [chunkResult.insertId, chunkText, JSON.stringify(embedding), "ready"]);
        }
        await safeExecute(`UPDATE documents
       SET status = ?, error_message = NULL
       WHERE document_id = ?`, ["ready", documentId]);
        const [document] = await safeExecute(`SELECT document_id, title, mime_type, byte_size,
              status, error_message, created_at, updated_at,
              user_id, storage_path
       FROM documents
       WHERE document_id = ?`, [documentId]);
        return document;
    }
    catch (error) {
        if (documentId) {
            try {
                await safeExecute("DELETE FROM document_chunks WHERE document_id = ?", [
                    documentId,
                ]);
                await safeExecute(`UPDATE documents
           SET status = ?, error_message = ?
           WHERE document_id = ?`, ["failed", error.message, documentId]);
            }
            catch (updateError) {
                console.error("Failed to update document failure status:", updateError);
            }
        }
        throw error;
    }
};
/**
 * Calculate Cosine Similarity for this module's workflow.
 */
const calculateCosineSimilarity = (vectorA, vectorB) => {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        magnitudeA += vectorA[i] * vectorA[i];
        magnitudeB += vectorB[i] * vectorB[i];
    }
    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }
    return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
};
/**
 * Search In Document Service for this module's workflow.
 */
export const searchInDocumentService = async ({ documentId, userId, searchQuery, k = 5, }) => {
    const documents = await safeExecute(`SELECT document_id, status
     FROM documents
     WHERE document_id = ? AND user_id = ?`, [documentId, userId]);
    if (documents.length === 0) {
        throw new NotFoundError("Document not found.");
    }
    if (documents[0].status !== "ready") {
        throw new BadRequestError("Document is not ready for searching.");
    }
    const embeddingResponse = await gemini.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: searchQuery,
        config: {
            taskType: "RETRIEVAL_QUERY",
        },
    });
    const queryEmbedding = embeddingResponse.embeddings?.[0]?.values;
    if (!queryEmbedding) {
        throw new Error("Failed to generate search query embedding.");
    }
    const chunkVectors = await safeExecute(`SELECT
       dc.chunk_id,
       dc.chunk_index,
       dc.content,
       dcv.embedding
     FROM document_chunks dc
     INNER JOIN document_chunk_vectors dcv
       ON dc.chunk_id = dcv.chunk_id
     WHERE dc.document_id = ?
       AND dcv.status = 'ready'`, [documentId]);
    console.log("Number of document chunks:", chunkVectors.length);
    const threshold = Number(process.env.RAG_SEARCH_THRESHOLD || 0.5);
    console.log("Current threshold:", threshold);
    const rankedResults = chunkVectors.map((chunk) => {
        const storedEmbedding = typeof chunk.embedding === "string"
            ? JSON.parse(chunk.embedding)
            : chunk.embedding;
        const score = calculateCosineSimilarity(queryEmbedding, storedEmbedding);
        return {
            chunkId: chunk.chunk_id,
            chunkIndex: chunk.chunk_index,
            score: Number(score.toFixed(4)),
            content: chunk.content,
        };
    });
    console.log("Similarity scores:", rankedResults.map((chunk) => chunk.score));
    const results = rankedResults
        .filter((chunk) => chunk.score >= threshold)
        .sort((a, b) => b.score - a.score)
        .slice(0, k)
        .map((chunk) => ({
        chunkId: chunk.chunkId,
        chunkIndex: chunk.chunkIndex,
        score: chunk.score,
        excerpt: chunk.content.slice(0, 300),
    }));
    return {
        query: searchQuery,
        results,
    };
};
/**
 * Query Document Service for this module's workflow.
 */
export const queryDocumentService = async ({ documentId, userId, query }) => {
    const documents = await safeExecute(`SELECT document_id, status
     FROM documents
     WHERE document_id = ? AND user_id = ?`, [documentId, userId]);
    if (documents.length === 0) {
        throw new NotFoundError("Document not found.");
    }
    if (documents[0].status !== "ready") {
        throw new BadRequestError("Document is not ready for querying.");
    }
    const embeddingResponse = await gemini.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: query,
        config: {
            taskType: "RETRIEVAL_QUERY",
        },
    });
    const queryEmbedding = embeddingResponse.embeddings?.[0]?.values;
    if (!queryEmbedding) {
        throw new Error("Failed to generate query embedding.");
    }
    const chunkVectors = await safeExecute(`SELECT
       dc.chunk_id,
       dc.chunk_index,
       dc.content,
       dcv.embedding
     FROM document_chunks dc
     INNER JOIN document_chunk_vectors dcv
       ON dc.chunk_id = dcv.chunk_id
     WHERE dc.document_id = ?
       AND dcv.status = 'ready'`, [documentId]);
    const threshold = Number(process.env.RAG_SEARCH_THRESHOLD || 0.75);
    const rankedResults = chunkVectors.map((chunk) => {
        const storedEmbedding = typeof chunk.embedding === "string"
            ? JSON.parse(chunk.embedding)
            : chunk.embedding;
        const score = calculateCosineSimilarity(queryEmbedding, storedEmbedding);
        return {
            chunkId: chunk.chunk_id,
            chunkIndex: chunk.chunk_index,
            content: chunk.content,
            score,
        };
    });
    const relevantChunks = rankedResults
        .filter((chunk) => chunk.score >= threshold)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
    if (relevantChunks.length === 0) {
        return {
            answer: "The document does not provide enough relevant information to answer this question.",
            citations: [],
            chunksUsed: [],
        };
    }
    const context = relevantChunks
        .map((chunk, index) => `[Source ${index + 1}, Chunk ID: ${chunk.chunkId}, Chunk Index: ${chunk.chunkIndex}]\n${chunk.content}`)
        .join("\n\n");
    const prompt = `
You are an assistant that answers questions using uploaded PDF documents.

Answer the user's question using ONLY the document context provided below.

Rules:
1. Do not use outside knowledge.
2. Do not invent facts or information.
3. If the context does not contain enough information, clearly say so.
4. Give a clear and direct answer.
5. Do not create your own citations.

User question:
${query}

Document context:
${context}
`;
    const response = await gemini.models.generateContent({
        model: process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash-lite",
        contents: prompt,
    });
    const answer = response.text;
    if (!answer) {
        throw new Error("Failed to generate an answer from the document.");
    }
    return {
        answer,
        citations: relevantChunks.map((chunk, index) => ({
            ref: index + 1,
            chunkIndex: chunk.chunkIndex,
        })),
        chunksUsed: relevantChunks.map((chunk) => chunk.chunkId),
    };
};
/**
 * Get Document Meta Service for this module's workflow.
 */
export const getDocumentMetaService = async ({ documentId, userId }) => {
    const documents = await safeExecute(`SELECT
       document_id,
       title,
       mime_type,
       byte_size,
       status,
       error_message,
       created_at,
       updated_at,
       user_id,
       storage_path
     FROM documents
     WHERE document_id = ? AND user_id = ?`, [documentId, userId]);
    if (documents.length === 0) {
        throw new NotFoundError("Document not found.");
    }
    return documents[0];
};
/**
 * Assert Owned Document for this module's workflow.
 */
export const assertOwnedDocument = async ({ documentId, userId }) => {
    const documents = await safeExecute(`SELECT *
     FROM documents
     WHERE document_id = ? AND user_id = ?`, [documentId, userId]);
    if (documents.length === 0) {
        throw new NotFoundError("Document not found.");
    }
    return documents[0];
};
/**
 * List Documents For User Service for this module's workflow.
 */
export const listDocumentsForUserService = async ({ userId }) => {
    const documents = await safeExecute(`SELECT
       document_id,
       title,
       mime_type,
       byte_size,
       status,
       error_message,
       created_at,
       updated_at
     FROM documents
     WHERE user_id = ?
     ORDER BY created_at DESC`, [userId]);
    return documents;
};
/**
 * Delete Document Service for this module's workflow.
 */
export const deleteDocumentService = async ({ documentId, userId }) => {
    const document = await assertOwnedDocument({
        documentId,
        userId,
    });
    const filePath = path.resolve(process.cwd(), document.storage_path);
    try {
        await fs.promises.unlink(filePath);
    }
    catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
    }
    await safeExecute(`DELETE FROM documents
     WHERE document_id = ? AND user_id = ?`, [documentId, userId]);
    return { id: documentId };
};
