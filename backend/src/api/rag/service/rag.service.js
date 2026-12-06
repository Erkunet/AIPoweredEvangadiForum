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

// T-22: Upload and process a PDF document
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

// Calculate cosine similarity between two embeddings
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



// T-23: Search inside one uploaded PDF document




///T-23
// AI query grounded in one uploaded PDF document



// T-24: Get metadata of one uploaded PDF document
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




//T-24 Check document ownership and return its metadata




// T-24: List all RAG documents uploaded by the authenticated user





//T-24: Delete one RAG document and its associated chunks and vectors

