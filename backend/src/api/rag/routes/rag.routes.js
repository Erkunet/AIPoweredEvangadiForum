import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { createDocumentMulterErrorHandler } from "../config/rag.upload.config.js";
import {
  createDocumentController,
  searchInDocumentController,
  queryDocumentController,
  getDocumentMetaController,
  getDocumentFileController,
  listDocumentsController,
  deleteDocumentController,
} from "../controller/rag.controller.js";
import {
  searchInDocumentValidation,
  queryDocumentValidation,
  documentIdParamValidation,
} from "../validation/rag.validation.js";

const router = express.Router();

// T-22: Upload and process a PDF document
router.post(
  "/documents",
  authenticateUser,
  createDocumentMulterErrorHandler,
  createDocumentController,
);

// T-24: List all documents belonging to the logged-in user
router.get("/documents", authenticateUser, listDocumentsController);

// Get document metadata
router.get(
  "/documents/:documentId",
  authenticateUser,
  documentIdParamValidation,
  getDocumentMetaController,
);

// Stream the PDF file
router.get(
  "/documents/:documentId/file",
  authenticateUser,
  documentIdParamValidation,
  getDocumentFileController,
);

// T-23: Search inside a PDF document
router.get(
  "/documents/:documentId/search",
  authenticateUser,
  searchInDocumentValidation,
  searchInDocumentController,
);

// AI query grounded in the PDF document
router.post(
  "/documents/:documentId/query",
  authenticateUser,
  queryDocumentValidation,
  queryDocumentController,
);

// Delete a RAG document
router.delete(
  "/documents/:documentId",
  authenticateUser,
  documentIdParamValidation,
  deleteDocumentController,
);
export default router;




