import path from "path";
import fs from "fs";
import { PDFParse } from "pdf-parse";
import { GoogleGenAI } from "@google/genai";
import { safeExecute } from "../../../../db/config.js";
import { NotFoundError, BadRequestError } from "../../../utils/errors/index.js";

// Gemini configuration
const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const EMBEDDING_MODEL =
  process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";

// Split extracted PDF text into overlapping chunks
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

// Generate an embedding for one document chunk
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

// T-22: Upload and process a PDF document   // KALEB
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
    // 1. Create document record with processing status
    const documentResult = await safeExecute(
      `INSERT INTO documents
       (user_id, title, mime_type, storage_path, byte_size, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, title, file.mimetype, storagePath, file.size, "processing"],
    );

    documentId = documentResult.insertId;

    // 2. Read and extract text from the PDF
    const parser = new PDFParse({
      data: fs.readFileSync(file.path),
    });

    let extractedText;

    try {
      const pdfResult = await parser.getText();
      extractedText = pdfResult.text;
    } finally {
      await parser.destroy();
    }

    if (!extractedText || !extractedText.trim()) {
      throw new Error("No readable text was found in the PDF.");
    }

    // 3. Split extracted text into chunks
    const chunks = splitTextIntoChunks(extractedText);

    if (chunks.length === 0) {
      throw new Error("Could not create text chunks from the PDF.");
    }

    // 4. Generate embeddings and save chunks
    for (let i = 0; i < chunks.length; i++) {
      const chunkText = chunks[i];

      const chunkResult = await safeExecute(
        `INSERT INTO document_chunks
         (document_id, chunk_index, content)
         VALUES (?, ?, ?)`,
        [documentId, i, chunkText],
      );

      const embedding = await generateChunkEmbedding(chunkText);

      await safeExecute(
        `INSERT INTO document_chunk_vectors
         (chunk_id, source_text, embedding, status)
         VALUES (?, ?, ?, ?)`,
        [chunkResult.insertId, chunkText, JSON.stringify(embedding), "ready"],
      );
    }

    // 5. Mark the document as ready
    await safeExecute(
      `UPDATE documents
       SET status = ?, error_message = NULL
       WHERE document_id = ?`,
      ["ready", documentId],
    );

    // 6. Return document information
    const [document] = await safeExecute(
      `SELECT document_id, title, mime_type, byte_size,
              status, error_message, created_at, updated_at,
              user_id, storage_path
       FROM documents
       WHERE document_id = ?`,
      [documentId],
    );

    return document;
  } catch (error) {
    // Remove partially created chunks if processing fails
    if (documentId) {
      try {
        await safeExecute("DELETE FROM document_chunks WHERE document_id = ?", [
          documentId,
        ]);

        await safeExecute(
          `UPDATE documents
           SET status = ?, error_message = ?
           WHERE document_id = ?`,
          ["failed", error.message, documentId],
        );
      } catch (updateError) {
        console.error("Failed to update document failure status:", updateError);
      }
    }

    throw error;
  }
};

// Calculate cosine similarity between two embeddings FUNCTION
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


// T-23: Search inside one uploaded PDF document  //BIRHANU
export const searchInDocumentService = async ({
  documentId,
  userId,
  searchQuery,
  k = 5,
}) => {
  // 1. Check whether the document belongs to this user
  const documents = await safeExecute(
    `SELECT document_id, status
     FROM documents
     WHERE document_id = ? AND user_id = ?`,
    [documentId, userId],
  );

  if (documents.length === 0) {
    throw new NotFoundError("Document not found.");
  }

  // 2. Check whether document processing is complete
  if (documents[0].status !== "ready") {
    throw new BadRequestError("Document is not ready for searching.");
  }

  // 3. Generate embedding for the search query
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

  // 4. Get all chunk embeddings for this document
  const chunkVectors = await safeExecute(
    `SELECT
       dc.chunk_id,
       dc.chunk_index,
       dc.content,
       dcv.embedding
     FROM document_chunks dc
     INNER JOIN document_chunk_vectors dcv
       ON dc.chunk_id = dcv.chunk_id
     WHERE dc.document_id = ?
       AND dcv.status = 'ready'`,
    [documentId],
  );

  console.log("Number of document chunks:", chunkVectors.length);

  // 5. Calculate similarity scores
  const threshold = Number(process.env.RAG_SEARCH_THRESHOLD || 0.75);

  console.log("Current threshold:", threshold);

  const rankedResults = chunkVectors.map((chunk) => {
    const storedEmbedding =
      typeof chunk.embedding === "string"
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

  console.log(
    "Similarity scores:",
    rankedResults.map((chunk) => chunk.score),
  );

  // 6. Filter, sort, and return the top results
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

///T-23
// AI query grounded in one uploaded PDF document   //ERKU
export const queryDocumentService = async ({ documentId, userId, query }) => {
  // 1. Check whether the document belongs to this user
  const documents = await safeExecute(
    `SELECT document_id, status
     FROM documents
     WHERE document_id = ? AND user_id = ?`,
    [documentId, userId],
  );

  if (documents.length === 0) {
    throw new NotFoundError("Document not found.");
  }

  // 2. Check whether document processing is complete
  if (documents[0].status !== "ready") {
    throw new BadRequestError("Document is not ready for querying.");
  }

  // 3. Generate an embedding for the user's question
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

  // 4. Get all available chunk embeddings for this document
  const chunkVectors = await safeExecute(
    `SELECT
       dc.chunk_id,
       dc.chunk_index,
       dc.content,
       dcv.embedding
     FROM document_chunks dc
     INNER JOIN document_chunk_vectors dcv
       ON dc.chunk_id = dcv.chunk_id
     WHERE dc.document_id = ?
       AND dcv.status = 'ready'`,
    [documentId],
  );

  // 5. Calculate similarity scores
  const threshold = Number(process.env.RAG_SEARCH_THRESHOLD || 0.75);

  const rankedResults = chunkVectors.map((chunk) => {
    const storedEmbedding =
      typeof chunk.embedding === "string"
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

  // 6. Select the five most relevant chunks
  const relevantChunks = rankedResults
    .filter((chunk) => chunk.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  // 7. Return a clear answer if no relevant chunks are found
  if (relevantChunks.length === 0) {
    return {
      answer:
        "The document does not provide enough relevant information to answer this question.",
      citations: [],
      chunksUsed: [],
    };
  }

  // 8. Prepare the document context for Gemini
  const context = relevantChunks
    .map(
      (chunk, index) =>
        `[Source ${index + 1}, Chunk ID: ${chunk.chunkId}, Chunk Index: ${chunk.chunkIndex}]\n${chunk.content}`,
    )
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

  // 9. Ask Gemini to generate an answer
  const response = await gemini.models.generateContent({
    model: process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash-lite",
    contents: prompt,
  });

  const answer = response.text;

  if (!answer) {
    throw new Error("Failed to generate an answer from the document.");
  }

  // 10. Return the answer and source information
  return {
    answer,
    citations: relevantChunks.map((chunk, index) => ({
      ref: index + 1,
      chunkIndex: chunk.chunkIndex,
    })),
    chunksUsed: relevantChunks.map((chunk) => chunk.chunkId),
  };
};


// T-24: Get metadata of one uploaded PDF document     //BIRHAN
export const getDocumentMetaService = async ({ documentId, userId }) => {
  // 1. Find the document belonging to this user
  const documents = await safeExecute(
    `SELECT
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
     WHERE document_id = ? AND user_id = ?`,
    [documentId, userId],
  );

  // 2. Return 404 if the document does not exist
  if (documents.length === 0) {
    throw new NotFoundError("Document not found.");
  }

  // 3. Return document metadata
  return documents[0];
};


//T-24 Check document ownership and return its metadata  //HABIBA
export const assertOwnedDocument = async ({ documentId, userId }) => {
  const documents = await safeExecute(
    `SELECT *
     FROM documents
     WHERE document_id = ? AND user_id = ?`,
    [documentId, userId],
  );

  if (documents.length === 0) {
    throw new NotFoundError("Document not found.");
  }

  return documents[0];
};

// T-24: List all RAG documents uploaded by the authenticated user   //NIGUSU
export const listDocumentsForUserService = async ({ userId }) => {
  const documents = await safeExecute(
    `SELECT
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
     ORDER BY created_at DESC`,
    [userId],
  );

  return documents;
};


//T-24: Delete one RAG document and its associated chunks and vectors   //YOHANNES
export const deleteDocumentService = async ({ documentId, userId }) => {
  // 1. Verify that the document belongs to this user
  const document = await assertOwnedDocument({
    documentId,
    userId,
  });

  // 2. Get the absolute path of the PDF
  const filePath = path.resolve(process.cwd(), document.storage_path);

  // 3. Delete the PDF file
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    // Ignore the error if the file is already missing
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  // 4. Delete the document record from the database
  // Related chunks and vectors are deleted automatically by CASCADE
  await safeExecute(
    `DELETE FROM documents
     WHERE document_id = ? AND user_id = ?`,
    [documentId, userId],
  );

  return { id: documentId };
};
