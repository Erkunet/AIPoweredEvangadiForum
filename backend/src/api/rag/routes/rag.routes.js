
import express from "express";

import { authenticateUser } from '../../../middleware/authentication.js';
import { createDocumentMulterErrorHandler as handlePdfUpload } from "../config/rag.upload.config.js";
import { validateDocumentIdParam } from "../validations/rag.validation.js";
import {
  documentIdParamValidation,
  searchDocumentValidation,
  queryDocumentValidation,
} from "../validation/rag.validation.js";

import {
  createDocumentController,
  listDocumentsController,
  getDocumentMetaController,
  getDocumentMetadataController,
  getDocumentFileController,
  deleteDocumentController,
  searchInDocumentController,
  queryDocumentController,
} from "../controller/rag.controller.js";
const router=express.Router();
router.use(authenticateUser);

// List all documents belonging to the logged-in user
router.get("/documents", listDocumentsController);

// GET /api/rag/documents/:documentId
router.get(
  "/documents/:documentId",
  validateDocumentIdParam,
  getDocumentMetadataController,
);

export default router;
