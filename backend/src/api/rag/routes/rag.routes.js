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

// T-22: Upload and process a PDF document //   KALEB
router.post(
  "/documents",
  authenticateUser,
  createDocumentMulterErrorHandler,
  createDocumentController,
);

// T-24: List all documents belonging to the logged-in user // NIGUSU
router.get("/documents", authenticateUser, listDocumentsController);

// Get document metadata    // BIRHAN
router.get(
  "/documents/:documentId",
  authenticateUser,
  documentIdParamValidation,
  getDocumentMetaController,
);

// Stream the PDF file and provide a preview  //HABIBA
router.get(
  "/documents/:documentId/file",
  authenticateUser,
  documentIdParamValidation,
  getDocumentFileController,
);

// T-23: Search inside a PDF document  //BERHANU
router.get(
  "/documents/:documentId/search",
  authenticateUser,
  searchInDocumentValidation,
  searchInDocumentController,
);

// AI query grounded in the PDF document    // ERKU
router.post(
  "/documents/:documentId/query",
  authenticateUser,
  queryDocumentValidation,
  queryDocumentController,
);

// Delete a RAG document    //YOHANNES
router.delete(
  "/documents/:documentId",
  authenticateUser,
  documentIdParamValidation,
  deleteDocumentController,
);
export default router;
