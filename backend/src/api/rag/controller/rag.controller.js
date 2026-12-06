import path from "path";
import {
  createDocumentFromUploadService,
  searchInDocumentService,
  queryDocumentService,
  getDocumentMetaService,
  assertOwnedDocument,
  listDocumentsForUserService,
  deleteDocumentService,
} from "../service/rag.service.js";

// T-22: Upload PDF document
export const createDocumentController = async (req, res) => {
  const result = await createDocumentFromUploadService({
    file: req.file,
    userId: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: "Document uploaded and processed successfully.",
    data: result,
  });
};

// T-23: Search inside uploaded PDF

export const searchInDocumentController = async (req, res) => {
  const result = await searchInDocumentService({
    documentId: Number(req.params.documentId),
    userId: req.user.id,
    searchQuery: req.query.query,
    k: Number(req.query.k) || 5,
  });

  res.status(200).json({
    success: true,
    message: "Ranked chunk excerpts",
    data: result,
  });
};

// T-23
// AI query grounded in an uploaded PDF document



// T-24: Get RAG document metadata
export const getDocumentMetaController = async (req, res) => {
  const result = await getDocumentMetaService({
    documentId: Number(req.params.documentId),
    userId: req.user.id,
  });

  res.status(200).json({
    success: true,
    message: "Document fetched successfully.",
    data: result,
  });
};

// T-24: Stream an uploaded PDF document


// T-24: List all documents uploaded by the authenticated user


// T-24: Delete one RAG document and its associated chunks and vectors
